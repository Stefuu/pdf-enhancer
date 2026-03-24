use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct Project {
    pub id: String,
    pub name: String,
    pub pdf_path: String,
    pub created_at: String,
    pub updated_at: String,
    pub audio_files: Vec<AudioFile>,
    pub placements: Vec<AudioPlacement>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct AudioFile {
    pub id: String,
    pub original_name: String,
    pub stored_filename: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct AudioPlacement {
    pub id: String,
    pub audio_file_id: String,
    pub page_index: usize,
    pub x: f64,
    pub y: f64,
    pub label: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ProjectSummary {
    pub id: String,
    pub name: String,
    pub pdf_path: String,
}

pub fn projects_dir(app_handle: &tauri::AppHandle) -> Result<PathBuf, String> {
    let data_dir = app_handle
        .path()
        .app_data_dir()
        .map_err(|e| format!("Could not resolve app data directory: {}", e))?;
    let dir = data_dir.join("projects");
    if !dir.exists() {
        fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    }
    Ok(dir)
}

pub fn project_dir(app_handle: &tauri::AppHandle, project_id: &str) -> Result<PathBuf, String> {
    Ok(projects_dir(app_handle)?.join(project_id))
}

pub fn load_project_from_disk(
    app_handle: &tauri::AppHandle,
    project_id: &str,
) -> Result<Project, String> {
    let path = project_dir(app_handle, project_id)?.join("project.json");
    let data = fs::read_to_string(&path).map_err(|e| format!("Failed to read project: {}", e))?;
    serde_json::from_str(&data).map_err(|e| format!("Failed to parse project: {}", e))
}

pub fn save_project(app_handle: &tauri::AppHandle, project: &Project) -> Result<(), String> {
    let dir = project_dir(app_handle, &project.id)?;
    if !dir.exists() {
        fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    }
    let audio_dir = dir.join("audio");
    if !audio_dir.exists() {
        fs::create_dir_all(&audio_dir).map_err(|e| e.to_string())?;
    }
    let path = dir.join("project.json");
    let data = serde_json::to_string_pretty(project).map_err(|e| e.to_string())?;
    fs::write(&path, data).map_err(|e| format!("Failed to write project: {}", e))
}

pub fn now_iso() -> String {
    let duration = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default();
    format!("{}", duration.as_secs())
}
