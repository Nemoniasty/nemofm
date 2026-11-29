use std::borrow::Cow;
use std::env;
use std::fs::{self, DirEntry};
use std::io;
use std::path::{Path, PathBuf};
use serde::Serialize;

#[derive(Serialize)]
struct FileEntry {
    name: String,
    is_dir: bool,
}

#[tauri::command]
fn get_files_in_dir(dir: String) -> Vec<FileEntry> {
    let target_dir = Path::new(&dir);

    if !target_dir.is_dir() {
        return vec![];
    }

    let mut files_in_dir: Vec<FileEntry> = vec![];

    let _ = visit_dir(target_dir, &mut |entry| {
        let file_name = entry.file_name().to_string_lossy().into_owned();
//TODO size in B, time and date of creattion, last modified, owner (root/user/etc.)
        files_in_dir.push(FileEntry {
            name: file_name,
            is_dir: entry.path().is_dir(),
        });
    });

    return files_in_dir
}

#[tauri::command]
fn is_dir(dir: String) -> bool{
    let target_dir = Path::new(&dir);
    return target_dir.is_dir();
}

use tauri::Manager;

#[tauri::command]
fn get_home_dir(app: tauri::AppHandle) -> Result<String, String> {
    app.path()
        .home_dir()
        .map(|p| p.to_string_lossy().into_owned())
        .map_err(|e| e.to_string())
}


fn visit_dir(dir: &Path, cb: &mut dyn FnMut(&DirEntry)) -> io::Result<()> {
    let resolved_dir: Cow<Path> = match dir.to_str() {
        Some("~") => Cow::Owned(PathBuf::from(env::var("HOME").unwrap_or_default())),
        Some(s) if s.starts_with("~/") => {
            Cow::Owned(PathBuf::from(env::var("HOME").unwrap_or_default()).join(&s[2..]))
        }
        _ => Cow::Borrowed(dir),
    };
    if resolved_dir.is_dir() {
        for entry in fs::read_dir(resolved_dir)? {
            let entry = entry?;
            let _path = entry.path();
            let _name = entry.file_name();

            cb(&entry);
        }
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let debug_rust=false;
    // let target_dir = Path::new("/");
    // if !dir.is_dir() return;

    // let mut files_in_dir: Vec<String> = vec![];
    // let _ = visit_dir(target_dir, &mut|entry| {
    //     let mut file_name:String = entry.file_name().to_string_lossy().into_owned();
    //     if entry.path().is_dir() {
    //         file_name=file_name+"/"
    //     }
    //     files_in_dir.push(file_name.clone());
    //     println!("  [entry]: {:?}", file_name);
    // });
    if !debug_rust
    {
        tauri::Builder::default()
            .plugin(tauri_plugin_opener::init())
            .plugin(tauri_plugin_fs::init())
            .invoke_handler(tauri::generate_handler![
                get_files_in_dir, 
                is_dir, 
                get_home_dir
            ])
            .run(tauri::generate_context!())
            .expect("error while running tauri application");
    }
}
