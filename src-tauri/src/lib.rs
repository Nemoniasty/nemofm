use std::borrow::Cow;
use std::env;
use std::fs::{self, DirEntry};
use std::io;
use std::path::{Path, PathBuf};

#[tauri::command]
fn get_files_from_dir(dir:String) -> Vec<String>{
    let target_dir = Path::new(&dir);
    if !target_dir.is_dir() {return vec![]};

    let mut files_in_dir: Vec<String> = vec![];
    let _ = visit_dir(target_dir, &mut|entry| {
        let mut file_name:String = entry.file_name().to_string_lossy().into_owned();
        if entry.path().is_dir() {
            file_name=file_name+"/"
        }
        files_in_dir.push(file_name.clone());
        println!("  [entry]: {:?}", file_name);
    });
    return files_in_dir;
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
    let target_dir = Path::new("~");
    // if !dir.is_dir() return;

    let mut files_in_dir: Vec<String> = vec![];
    let _ = visit_dir(target_dir, &mut|entry| {
        let mut file_name:String = entry.file_name().to_string_lossy().into_owned();
        if entry.path().is_dir() {
            file_name=file_name+"/"
        }
        files_in_dir.push(file_name.clone());
        println!("  [entry]: {:?}", file_name);
    });
    if !debug_rust
    {
        tauri::Builder::default()
            .plugin(tauri_plugin_opener::init())
            .invoke_handler(tauri::generate_handler![get_files_from_dir])
            .run(tauri::generate_context!())
            .expect("error while running tauri application");
    }
}
