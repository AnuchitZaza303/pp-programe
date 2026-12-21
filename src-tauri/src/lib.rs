mod updater;

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Duration;
use tauri::{
    webview::WebviewBuilder, AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, State,
    WebviewUrl, WebviewWindowBuilder, WindowBuilder, WindowEvent,
};
use updater::{AppVersionInfo, UpdateCheckResult, UpdateInfo};

const APP_URL: &str = "https://excellent.anuchit303.com/";
const USER_AGENT: &str = "PairployHRMS-DesktopApp/1.0";
const TITLEBAR_HEIGHT: f64 = 38.0;
const INJECTED_JS: &str = include_str!("injected.js");

struct AppState {
    is_quitting: AtomicBool,
    pending_update: Mutex<Option<UpdateInfo>>,
    last_prompted_commit: Mutex<Option<String>>,
}

const UPDATE_CHECK_INTERVAL: Duration = Duration::from_secs(120);

fn spawn_update_checker(app: AppHandle) {
    tauri::async_runtime::spawn(async move {
        loop {
            let update_res = updater::check_for_updates().await;
            if update_res.update_available {
                if let Some(latest) = update_res.latest {
                    let commit_key = latest.commit.trim().to_ascii_lowercase();
                    let should_popup = {
                        let state = app.state::<AppState>();
                        if let Ok(mut pending) = state.pending_update.lock() {
                            *pending = Some(latest.clone());
                        }
                        if let Ok(mut last) = state.last_prompted_commit.lock() {
                            if last.as_deref() != Some(commit_key.as_str()) {
                                *last = Some(commit_key);
                                true
                            } else {
                                false
                            }
                        } else {
                            false
                        }
                    };

                    let _ = app.emit("update-available", &latest);
                    if should_popup {
                        show_confirm_update(&app);
                    }
                }
            }

            tokio::time::sleep(UPDATE_CHECK_INTERVAL).await;
        }
    });
}

async fn check_online() -> bool {
    let client = match reqwest::Client::builder()
        .timeout(Duration::from_secs(5))
        .user_agent(USER_AGENT)
        .build()
    {
        Ok(c) => c,
        Err(_) => return false,
    };

    match client.get(APP_URL).send().await {
        Ok(resp) => resp.status().as_u16() < 500,
        Err(_) => false,
    }
}

fn update_child_bounds(window: &tauri::Window) {
    let scale = window.scale_factor().unwrap_or(1.0);
    if let Ok(phys) = window.inner_size() {
        let logical = phys.to_logical::<f64>(scale);
        let w = logical.width.max(1.0);
        let h = logical.height.max(TITLEBAR_HEIGHT);

        if let Some(titlebar) = window.get_webview("titlebar") {
            let _ = titlebar.set_position(LogicalPosition::new(0.0, 0.0));
            let _ = titlebar.set_size(LogicalSize::new(w, TITLEBAR_HEIGHT));
        }
        if let Some(content) = window.get_webview("content") {
            let _ = content.set_position(LogicalPosition::new(0.0, TITLEBAR_HEIGHT));
            let _ = content.set_size(LogicalSize::new(w, (h - TITLEBAR_HEIGHT).max(0.0)));
        }
    }

    if let Ok(is_max) = window.is_maximized() {
        let _ = window.emit("window-maximized-state", is_max);
    }
}

fn show_confirm_quit(app: &AppHandle) {
    if let Some(existing) = app.get_webview_window("confirm-quit") {
        let _ = existing.center();
        let _ = existing.show();
        let _ = existing.set_focus();
        return;
    }

    // สร้างหน้าต่างนอก IPC / WM_CLOSE callback เพื่อป้องกัน WebView2 deadlock (หน้าต่างขาวค้าง)
    let app_clone = app.clone();
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(Duration::from_millis(16)).await;
        let main_handle = app_clone.clone();
        let _ = app_clone.run_on_main_thread(move || {
            if let Some(existing) = main_handle.get_webview_window("confirm-quit") {
                let _ = existing.center();
                let _ = existing.show();
                let _ = existing.set_focus();
                return;
            }

            let builder = WebviewWindowBuilder::new(
                &main_handle,
                "confirm-quit",
                WebviewUrl::App("confirm-quit.html".into()),
            )
            .title("ยืนยันการปิดแอปพลิเคชัน")
            .inner_size(480.0, 340.0)
            .resizable(false)
            .decorations(false)
            .transparent(true)
            .shadow(false)
            .always_on_top(true)
            .center()
            .visible(false);

            #[cfg(target_os = "windows")]
            let builder = builder.no_redirection_bitmap(true);

            let _ = builder.build();
        });
    });
}

fn show_confirm_update(app: &AppHandle) {
    if let Some(existing) = app.get_webview_window("confirm-update") {
        let _ = existing.center();
        let _ = existing.show();
        let _ = existing.set_focus();
        return;
    }

    let app_clone = app.clone();
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(Duration::from_millis(16)).await;
        let main_handle = app_clone.clone();
        let _ = app_clone.run_on_main_thread(move || {
            if let Some(existing) = main_handle.get_webview_window("confirm-update") {
                let _ = existing.center();
                let _ = existing.show();
                let _ = existing.set_focus();
                return;
            }

            let builder = WebviewWindowBuilder::new(
                &main_handle,
                "confirm-update",
                WebviewUrl::App("confirm-update.html".into()),
            )
            .title("พบอัปเดตใหม่ — PairployHRMS")
            .inner_size(490.0, 440.0)
            .resizable(false)
            .decorations(false)
            .transparent(true)
            .shadow(false)
            .always_on_top(true)
            .center()
            .visible(false);

            #[cfg(target_os = "windows")]
            let builder = builder.no_redirection_bitmap(true);

            let _ = builder.build();
        });
    });
}

#[tauri::command]
fn show_modal_window(app: AppHandle, label: String) {
    if let Some(win) = app.get_webview_window(&label) {
        let _ = win.center();
        let _ = win.show();
        let _ = win.set_focus();
    }
}

#[tauri::command]
fn window_action(app: AppHandle, action: String) {
    if let Some(win) = app.get_window("main") {
        match action.as_str() {
            "minimize" => {
                let _ = win.minimize();
            }
            "maximize" => {
                if win.is_maximized().unwrap_or(false) {
                    let _ = win.unmaximize();
                } else {
                    let _ = win.maximize();
                }
                let _ = win.emit("window-maximized-state", win.is_maximized().unwrap_or(false));
            }
            "close" => {
                show_confirm_quit(&app);
            }
            _ => {}
        }
    }
}

#[tauri::command]
fn confirm_close_response(app: AppHandle, state: State<'_, AppState>, confirm: bool) {
    if let Some(modal) = app.get_webview_window("confirm-quit") {
        if confirm {
            let _ = modal.close();
        } else {
            let _ = modal.hide();
        }
    }
    if confirm {
        state.is_quitting.store(true, Ordering::SeqCst);
        app.exit(0);
    }
}

#[tauri::command]
fn set_zoom(app: AppHandle, factor: f64) {
    let clamped = factor.clamp(0.25, 3.0);
    if let Some(content) = app.get_webview("content") {
        let _ = content.set_zoom(clamped);
    }
}

#[tauri::command]
fn get_app_version() -> AppVersionInfo {
    updater::get_version_info()
}

#[tauri::command]
fn get_pending_update(state: State<'_, AppState>) -> Option<UpdateInfo> {
    state.pending_update.lock().ok().and_then(|g| g.clone())
}

#[tauri::command]
fn dismiss_update_modal(app: AppHandle) {
    if let Some(modal) = app.get_webview_window("confirm-update") {
        let _ = modal.hide();
    }
}

#[tauri::command]
fn open_update_modal(app: AppHandle) {
    show_confirm_update(&app);
}

#[tauri::command]
async fn check_update(app: AppHandle, state: State<'_, AppState>, open_if_found: Option<bool>) -> Result<UpdateCheckResult, String> {
    let result = updater::check_for_updates().await;
    if result.update_available {
        if let Some(ref latest) = result.latest {
            if let Ok(mut guard) = state.pending_update.lock() {
                *guard = Some(latest.clone());
            }
            let _ = app.emit("update-available", latest);
            if open_if_found.unwrap_or(false) {
                show_confirm_update(&app);
            }
        }
    }
    Ok(result)
}

#[tauri::command]
async fn start_update_download(app: AppHandle, state: State<'_, AppState>) -> Result<(), String> {
    let info = state
        .pending_update
        .lock()
        .ok()
        .and_then(|g| g.clone())
        .ok_or_else(|| "ไม่พบข้อมูลเวอร์ชันใหม่".to_string())?;

    updater::download_and_launch_installer(&app, &info).await?;

    state.is_quitting.store(true, Ordering::SeqCst);
    app.exit(0);
    Ok(())
}

#[tauri::command]
async fn retry_connection(app: AppHandle) -> Result<bool, String> {
    if check_online().await {
        if let Some(content) = app.get_webview("content") {
            let url: url::Url = APP_URL.parse().map_err(|e: url::ParseError| e.to_string())?;
            let _ = content.navigate(url);
        }
        Ok(true)
    } else {
        Ok(false)
    }
}

fn build_main_window(app: &AppHandle, is_online: bool) -> tauri::Result<()> {
    let initial_w = 1280.0;
    let initial_h = 800.0;

    let main_win = WindowBuilder::new(app, "main")
        .title("PairployHRMS")
        .inner_size(initial_w, initial_h)
        .min_inner_size(800.0, 500.0)
        .decorations(false)
        .center()
        .visible(false)
        .build()?;

    let titlebar_builder =
        WebviewBuilder::new("titlebar", WebviewUrl::App("app-shell.html".into()));
    let _titlebar = main_win.add_child(
        titlebar_builder,
        LogicalPosition::new(0.0, 0.0),
        LogicalSize::new(initial_w, TITLEBAR_HEIGHT),
    )?;

    let content_url = if is_online {
        WebviewUrl::External(APP_URL.parse().expect("valid app URL"))
    } else {
        WebviewUrl::App("offline.html".into())
    };

    let content_builder = WebviewBuilder::new("content", content_url)
        .user_agent(USER_AGENT)
        .initialization_script(INJECTED_JS)
        .zoom_hotkeys_enabled(true);

    let _content = main_win.add_child(
        content_builder,
        LogicalPosition::new(0.0, TITLEBAR_HEIGHT),
        LogicalSize::new(initial_w, initial_h - TITLEBAR_HEIGHT),
    )?;

    let app_handle = app.clone();
    let win_clone = main_win.clone();
    main_win.on_window_event(move |event| match event {
        WindowEvent::Resized(_) | WindowEvent::ScaleFactorChanged { .. } => {
            update_child_bounds(&win_clone);
        }
        WindowEvent::CloseRequested { api, .. } => {
            let state = app_handle.state::<AppState>();
            if !state.is_quitting.load(Ordering::SeqCst) {
                api.prevent_close();
                show_confirm_quit(&app_handle);
            }
        }
        _ => {}
    });

    let _ = main_win.maximize();
    update_child_bounds(&main_win);
    let _ = main_win.show();
    let _ = main_win.set_focus();

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app_state = AppState {
        is_quitting: AtomicBool::new(false),
        pending_update: Mutex::new(None),
        last_prompted_commit: Mutex::new(None),
    };

    let mut builder = tauri::Builder::default();

    #[cfg(desktop)]
    {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }));
    }

    builder
        .manage(app_state)
        .invoke_handler(tauri::generate_handler![
            window_action,
            confirm_close_response,
            show_modal_window,
            set_zoom,
            get_app_version,
            get_pending_update,
            dismiss_update_modal,
            open_update_modal,
            check_update,
            start_update_download,
            retry_connection,
        ])
        .setup(|app| {
            // สร้างหน้าจอ Splash Screen
            let splash_builder = WebviewWindowBuilder::new(
                app,
                "splash",
                WebviewUrl::App("splash.html".into()),
            )
            .title("PairployHRMS")
            .inner_size(400.0, 500.0)
            .decorations(false)
            .transparent(true)
            .shadow(false)
            .always_on_top(true)
            .resizable(false)
            .center();

            #[cfg(target_os = "windows")]
            let splash_builder = splash_builder.no_redirection_bitmap(true);

            let _splash = splash_builder.build()?;

            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                let _ = handle.emit("splash-message", "กำลังตรวจสอบการเชื่อมต่อระบบ...");
                let is_online = check_online().await;

                if is_online {
                    let _ = handle.emit("splash-message", "กำลังเข้าสู่ระบบ...");
                } else {
                    let _ = handle.emit("splash-message", "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้...");
                }

                tokio::time::sleep(Duration::from_millis(500)).await;

                let main_handle = handle.clone();
                let _ = handle.run_on_main_thread(move || {
                    if let Err(err) = build_main_window(&main_handle, is_online) {
                        eprintln!("Failed to create main window: {err}");
                    }
                    if let Some(splash) = main_handle.get_webview_window("splash") {
                        let _ = splash.close();
                    }
                });

                // เริ่มตัวเช็กอัปเดตอัตโนมัติ (เช็กทันทีตอนเปิด และเช็กซ้ำทุก 2 นาที)
                spawn_update_checker(handle.clone());
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
