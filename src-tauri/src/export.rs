use crate::project::{AudioPlacement, Project};
use lopdf::{dictionary, Document, Object, ObjectId, Stream};
use std::collections::BTreeMap;
use std::fs;
use std::path::Path;

pub fn export_pdf_with_audio(
    project: &Project,
    audio_dir: &Path,
    output_path: &str,
) -> Result<(), String> {
    let mut doc =
        Document::load(&project.pdf_path).map_err(|e| format!("Failed to load PDF: {}", e))?;

    // PDF 1.7 for full multimedia support
    if doc.version < "1.7".to_string() {
        doc.version = "1.7".to_string();
    }

    let pages: BTreeMap<u32, ObjectId> = doc.get_pages();

    for placement in &project.placements {
        let audio_file = project
            .audio_files
            .iter()
            .find(|a| a.id == placement.audio_file_id)
            .ok_or_else(|| format!("Audio file {} not found", placement.audio_file_id))?;

        let audio_path = audio_dir.join(&audio_file.stored_filename);
        let audio_bytes =
            fs::read(&audio_path).map_err(|e| format!("Failed to read audio file: {}", e))?;

        let page_num = (placement.page_index + 1) as u32;
        let page_id = pages
            .get(&page_num)
            .ok_or_else(|| format!("Page {} not found", page_num))?;

        let media_box = get_page_media_box(&doc, *page_id)?;

        add_audio_annotation(
            &mut doc,
            *page_id,
            placement,
            &audio_file.original_name,
            &audio_bytes,
            &media_box,
        )?;
    }

    doc.save(output_path)
        .map_err(|e| format!("Failed to save PDF: {}", e))?;

    Ok(())
}

fn get_page_media_box(doc: &Document, page_id: ObjectId) -> Result<[f32; 4], String> {
    let mut current_id = page_id;
    loop {
        let page = doc
            .get_object(current_id)
            .and_then(|o| o.as_dict())
            .map_err(|e| format!("Failed to get page dict: {}", e))?;

        if let Ok(media_box) = page.get(b"MediaBox") {
            let media_box = doc
                .dereference(media_box)
                .map_err(|e| format!("Failed to dereference MediaBox: {}", e))?
                .1;
            if let Object::Array(ref arr) = media_box {
                if arr.len() == 4 {
                    let vals: Result<Vec<f32>, _> = arr
                        .iter()
                        .map(|v| match v {
                            Object::Integer(i) => Ok(*i as f32),
                            Object::Real(f) => Ok(*f),
                            _ => Err("Invalid MediaBox value".to_string()),
                        })
                        .collect();
                    let vals = vals?;
                    return Ok([vals[0], vals[1], vals[2], vals[3]]);
                }
            }
        }

        if let Ok(parent_ref) = page.get(b"Parent") {
            if let Object::Reference(parent_id) = parent_ref {
                current_id = *parent_id;
            } else {
                break;
            }
        } else {
            break;
        }
    }

    Ok([0.0, 0.0, 612.0, 792.0])
}

fn add_audio_annotation(
    doc: &mut Document,
    page_id: ObjectId,
    placement: &AudioPlacement,
    audio_name: &str,
    audio_bytes: &[u8],
    media_box: &[f32; 4],
) -> Result<(), String> {
    let icon_size: f32 = 32.0;
    let page_width = media_box[2] - media_box[0];
    let page_height = media_box[3] - media_box[1];

    let pdf_x = media_box[0] + (placement.x as f32) * page_width;
    let pdf_y = media_box[1] + (1.0 - placement.y as f32) * page_height - icon_size;

    // 1. Embedded file stream (raw MP3 bytes)
    let stream_dict = dictionary! {
        "Type" => "EmbeddedFile",
        "Subtype" => Object::Name(b"audio#2Fmpeg".to_vec()),
        "Length" => Object::Integer(audio_bytes.len() as i64)
    };
    let stream_id = doc.add_object(Stream::new(stream_dict, audio_bytes.to_vec()));

    // 2. File specification
    let filespec_id = doc.add_object(dictionary! {
        "Type" => "Filespec",
        "F" => Object::string_literal(audio_name),
        "UF" => Object::string_literal(audio_name),
        "EF" => dictionary! {
            "F" => Object::Reference(stream_id)
        }
    });

    // 3. Media clip data with temp file extraction
    let clip_id = doc.add_object(dictionary! {
        "Type" => "MediaClip",
        "S" => "MCD",
        "N" => Object::string_literal(audio_name),
        "CT" => Object::string_literal("audio/mpeg"),
        "D" => Object::Reference(filespec_id),
        "P" => dictionary! {
            "TF" => Object::string_literal("TEMPALWAYS")
        }
    });

    // 4. Media rendition - keep it minimal, no player restrictions
    let rendition_id = doc.add_object(dictionary! {
        "Type" => "Rendition",
        "S" => "MR",
        "N" => Object::string_literal(audio_name),
        "C" => Object::Reference(clip_id)
    });

    // 5. Appearance stream (play button icon)
    let appearance_id = create_speaker_icon(doc, icon_size);

    // 6. Reserve annotation object ID
    let annot_id = doc.new_object_id();

    // 7. Rendition action (OP 0 = play, stop if already playing)
    let rendition_action_id = doc.add_object(dictionary! {
        "Type" => "Action",
        "S" => "Rendition",
        "R" => Object::Reference(rendition_id),
        "OP" => Object::Integer(0),
        "AN" => Object::Reference(annot_id)
    });

    // 8. JavaScript fallback action that uses app.media API
    // This is more permissive than the Rendition action approach
    let annot_name = format!("Audio_{}", &placement.id[..8.min(placement.id.len())]);
    let js_code = format!(
        "var annot = this.getAnnot(event.target.page, '{}');\
         if (annot) {{\
           try {{\
             app.media.openPlayer({{rendition: annot.getRendition(), annot: annot}});\
           }} catch(e) {{\
             app.alert('Enable multimedia: Edit > Preferences > Multimedia Trust (Legacy) > Allow');\
           }}\
         }}",
        annot_name
    );
    let js_action_id = doc.add_object(dictionary! {
        "Type" => "Action",
        "S" => "JavaScript",
        "JS" => Object::string_literal(js_code)
    });

    // 9. Screen annotation with both actions (Rendition primary, JS as additional)
    let annot_dict = dictionary! {
        "Type" => "Annot",
        "Subtype" => "Screen",
        "Rect" => vec![
            Object::Real(pdf_x),
            Object::Real(pdf_y),
            Object::Real(pdf_x + icon_size),
            Object::Real(pdf_y + icon_size)
        ],
        "P" => Object::Reference(page_id),
        "T" => Object::string_literal(annot_name.as_str()),
        "A" => Object::Reference(rendition_action_id),
        "AA" => dictionary! {
            "D" => Object::Reference(js_action_id)
        },
        "AP" => dictionary! {
            "N" => Object::Reference(appearance_id)
        },
        "F" => Object::Integer(4)
    };
    doc.objects.insert(annot_id, Object::Dictionary(annot_dict));

    // 10. Add annotation to page's /Annots array
    add_annot_to_page(doc, page_id, annot_id)?;

    Ok(())
}

fn create_speaker_icon(doc: &mut Document, size: f32) -> ObjectId {
    let s = size;
    let cx = s / 2.0;
    let cy = s / 2.0;
    let radius = s * 0.45;
    let k = radius * 0.5523;

    let top = cy + radius;
    let bot = cy - radius;
    let lft = cx - radius;
    let rgt = cx + radius;

    let px1 = cx - s * 0.15;
    let py1 = cy + s * 0.2;
    let px2 = cx - s * 0.15;
    let py2 = cy - s * 0.2;
    let px3 = cx + s * 0.22;
    let py3 = cy;

    let ops = format!(
        "q\n\
         0.23 0.51 0.96 rg\n\
         {} {} m {} {} {} {} {} {} c\n\
         {} {} {} {} {} {} c\n\
         {} {} {} {} {} {} c\n\
         {} {} {} {} {} {} c\n\
         h f\n\
         1 1 1 rg\n\
         {} {} m {} {} l {} {} l h f\n\
         Q",
        cx, top, cx + k, top, rgt, cy + k, rgt, cy,
        rgt, cy - k, cx + k, bot, cx, bot,
        cx - k, bot, lft, cy - k, lft, cy,
        lft, cy + k, cx - k, top, cx, top,
        px1, py1, px3, py3, px2, py2,
    );

    let form_dict = dictionary! {
        "Type" => "XObject",
        "Subtype" => "Form",
        "BBox" => vec![
            Object::Integer(0),
            Object::Integer(0),
            Object::Real(size),
            Object::Real(size)
        ],
        "Resources" => dictionary! {}
    };

    doc.add_object(Stream::new(form_dict, ops.into_bytes()))
}

fn add_annot_to_page(
    doc: &mut Document,
    page_id: ObjectId,
    annot_id: ObjectId,
) -> Result<(), String> {
    let page = doc
        .get_object_mut(page_id)
        .map_err(|e| format!("Failed to get page: {}", e))?;

    if let Object::Dictionary(ref mut dict) = page {
        match dict.get_mut(b"Annots") {
            Ok(Object::Array(ref mut annots)) => {
                annots.push(Object::Reference(annot_id));
            }
            _ => {
                dict.set("Annots", Object::Array(vec![Object::Reference(annot_id)]));
            }
        }
    }

    Ok(())
}
