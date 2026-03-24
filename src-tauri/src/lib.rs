mod commands;
mod export;
mod project;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            commands::create_project,
            commands::load_project,
            commands::list_projects,
            commands::import_audio,
            commands::remove_audio,
            commands::add_placement,
            commands::update_placement,
            commands::remove_placement,
            commands::get_audio_data,
            commands::export_pdf,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
