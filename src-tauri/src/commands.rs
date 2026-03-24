use crate::export;
use crate::project::*;
use std::fs;
use std::path::Path;
use uuid::Uuid;

#[tauri::command]
pub fn create_project(app_handle: tauri::AppHandle, pdf_path: String) -> Result<Project, String> {
    let pdf_name = Path::new(&pdf_path)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("Untitled")
        .to_string();

    let project = Project {
        id: Uuid::new_v4().to_string(),
        name: pdf_name,
        pdf_path,
        created_at: now_iso(),
        updated_at: now_iso(),
        audio_files: vec![],
        placements: vec![],
    };

    save_project(&app_handle, &project)?;
    Ok(project)
}

#[tauri::command]
pub fn load_project(app_handle: tauri::AppHandle, project_id: String) -> Result<Project, String> {
    load_project_from_disk(&app_handle, &project_id)
}

#[tauri::command]
pub fn list_projects(app_handle: tauri::AppHandle) -> Result<Vec<ProjectSummary>, String> {
    let dir = projects_dir(&app_handle)?;
    let mut summaries = vec![];

    if let Ok(entries) = fs::read_dir(&dir) {
        for entry in entries.flatten() {
            if entry.path().is_dir() {
                let project_file = entry.path().join("project.json");
                if project_file.exists() {
                    if let Ok(data) = fs::read_to_string(&project_file) {
                        if let Ok(project) = serde_json::from_str::<Project>(&data) {
                            summaries.push(ProjectSummary {
                                id: project.id,
                                name: project.name,
                                pdf_path: project.pdf_path,
                            });
                        }
                    }
                }
            }
        }
    }

    Ok(summaries)
}

#[tauri::command]
pub fn import_audio(
    app_handle: tauri::AppHandle,
    project_id: String,
    audio_path: String,
) -> Result<AudioFile, String> {
    let mut project = load_project_from_disk(&app_handle, &project_id)?;

    let original_name = Path::new(&audio_path)
        .file_name()
        .and_then(|s| s.to_str())
        .unwrap_or("audio.mp3")
        .to_string();

    let ext = Path::new(&audio_path)
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("mp3");

    let id = Uuid::new_v4().to_string();
    let stored_filename = format!("{}.{}", id, ext);

    let dest = project_dir(&app_handle, &project_id)?
        .join("audio")
        .join(&stored_filename);
    fs::copy(&audio_path, &dest).map_err(|e| format!("Failed to copy audio: {}", e))?;

    let audio_file = AudioFile {
        id,
        original_name,
        stored_filename,
    };

    project.audio_files.push(audio_file.clone());
    project.updated_at = now_iso();
    save_project(&app_handle, &project)?;

    Ok(audio_file)
}

#[tauri::command]
pub fn remove_audio(
    app_handle: tauri::AppHandle,
    project_id: String,
    audio_file_id: String,
) -> Result<Project, String> {
    let mut project = load_project_from_disk(&app_handle, &project_id)?;

    if let Some(audio) = project.audio_files.iter().find(|a| a.id == audio_file_id) {
        let path = project_dir(&app_handle, &project_id)?
            .join("audio")
            .join(&audio.stored_filename);
        let _ = fs::remove_file(path);
    }

    project.audio_files.retain(|a| a.id != audio_file_id);
    project
        .placements
        .retain(|p| p.audio_file_id != audio_file_id);
    project.updated_at = now_iso();
    save_project(&app_handle, &project)?;

    Ok(project)
}

#[tauri::command]
pub fn add_placement(
    app_handle: tauri::AppHandle,
    project_id: String,
    audio_file_id: String,
    page_index: usize,
    x: f64,
    y: f64,
    label: Option<String>,
) -> Result<Project, String> {
    let mut project = load_project_from_disk(&app_handle, &project_id)?;

    let placement = AudioPlacement {
        id: Uuid::new_v4().to_string(),
        audio_file_id,
        page_index,
        x,
        y,
        label,
    };

    project.placements.push(placement);
    project.updated_at = now_iso();
    save_project(&app_handle, &project)?;

    Ok(project)
}

#[tauri::command]
pub fn update_placement(
    app_handle: tauri::AppHandle,
    project_id: String,
    placement_id: String,
    x: f64,
    y: f64,
) -> Result<Project, String> {
    let mut project = load_project_from_disk(&app_handle, &project_id)?;

    if let Some(p) = project.placements.iter_mut().find(|p| p.id == placement_id) {
        p.x = x;
        p.y = y;
    } else {
        return Err("Placement not found".to_string());
    }

    project.updated_at = now_iso();
    save_project(&app_handle, &project)?;

    Ok(project)
}

#[tauri::command]
pub fn remove_placement(
    app_handle: tauri::AppHandle,
    project_id: String,
    placement_id: String,
) -> Result<Project, String> {
    let mut project = load_project_from_disk(&app_handle, &project_id)?;

    project.placements.retain(|p| p.id != placement_id);
    project.updated_at = now_iso();
    save_project(&app_handle, &project)?;

    Ok(project)
}

#[tauri::command]
pub fn get_audio_data(
    app_handle: tauri::AppHandle,
    project_id: String,
    audio_file_id: String,
) -> Result<Vec<u8>, String> {
    let project = load_project_from_disk(&app_handle, &project_id)?;

    let audio = project
        .audio_files
        .iter()
        .find(|a| a.id == audio_file_id)
        .ok_or("Audio file not found")?;

    let path = project_dir(&app_handle, &project_id)?
        .join("audio")
        .join(&audio.stored_filename);
    fs::read(&path).map_err(|e| format!("Failed to read audio: {}", e))
}

#[tauri::command]
pub fn export_pdf(
    app_handle: tauri::AppHandle,
    project_id: String,
    output_path: String,
) -> Result<(), String> {
    let project = load_project_from_disk(&app_handle, &project_id)?;
    let audio_dir = project_dir(&app_handle, &project_id)?.join("audio");

    export::export_pdf_with_audio(&project, &audio_dir, &output_path)
}
