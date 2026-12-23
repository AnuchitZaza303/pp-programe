use std::process::Command;

fn run_git(args: &[&str]) -> Option<String> {
    let output = Command::new("git").args(args).output().ok()?;
    if !output.status.success() {
        return None;
    }
    let text = String::from_utf8(output.stdout).ok()?.trim().to_string();
    if text.is_empty() {
        None
    } else {
        Some(text)
    }
}

fn main() {
    // อ่านรหัส commit จาก Git เพื่อฝังเป็นเลขเวอร์ชันของแอป
    let full_sha = std::env::var("APP_COMMIT_SHA")
        .ok()
        .filter(|s| !s.trim().is_empty())
        .or_else(|| run_git(&["rev-parse", "HEAD"]))
        .unwrap_or_else(|| "unknown".to_string());

    let short_sha = std::env::var("APP_COMMIT_SHORT")
        .ok()
        .filter(|s| !s.trim().is_empty())
        .or_else(|| run_git(&["rev-parse", "--short=7", "HEAD"]))
        .unwrap_or_else(|| {
            if full_sha.len() >= 7 {
                full_sha[..7].to_string()
            } else {
                full_sha.clone()
            }
        });

    let commit_msg = run_git(&["log", "-1", "--pretty=%s"])
        .unwrap_or_default()
        .replace('\n', " ")
        .replace('\r', "");

    println!("cargo:rustc-env=APP_COMMIT_SHA={full_sha}");
    println!("cargo:rustc-env=APP_COMMIT_SHORT={short_sha}");
    println!("cargo:rustc-env=APP_COMMIT_MSG={commit_msg}");

    // บังคับให้ re-run เมื่อมีการ commit หรือเปลี่ยน branch ใหม่
    println!("cargo:rerun-if-changed=../.git/HEAD");
    if let Some(head_ref) = run_git(&["symbolic-ref", "-q", "HEAD"]) {
        println!("cargo:rerun-if-changed=../.git/{head_ref}");
    }

    let attrs = tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&[
            "window_action",
            "confirm_close_response",
            "show_modal_window",
            "set_zoom",
            "get_app_version",
            "get_pending_update",
            "dismiss_update_modal",
            "open_update_modal",
            "check_update",
            "start_update_download",
            "retry_connection",
            "open_downloaded_file",
            "reveal_downloaded_file",
        ]),
    );
    tauri_build::try_build(attrs).expect("failed to run tauri-build");
}
