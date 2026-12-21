use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::io::Write;
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter};

pub const UPDATE_MANIFEST_URL: &str =
    "https://github.com/AnuchitZaza303/pp-programe/releases/latest/download/version.json";
const USER_AGENT: &str = "PairployHRMS-DesktopApp/1.0";

pub const CURRENT_COMMIT_SHA: &str = env!("APP_COMMIT_SHA");
pub const CURRENT_COMMIT_SHORT: &str = env!("APP_COMMIT_SHORT");
pub const CURRENT_COMMIT_MSG: &str = env!("APP_COMMIT_MSG");

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateInfo {
    pub commit: String,
    pub short_commit: String,
    #[serde(default)]
    pub message: String,
    #[serde(default)]
    pub date: Option<String>,
    #[serde(default)]
    pub file_name: Option<String>,
    pub url: String,
    #[serde(default)]
    pub sha256: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCheckResult {
    pub current_commit: String,
    pub current_short: String,
    pub update_available: bool,
    pub latest: Option<UpdateInfo>,
    pub error: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DownloadProgress {
    pub transferred: u64,
    pub total: u64,
    pub percent: f64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppVersionInfo {
    pub commit: String,
    pub short_commit: String,
    pub message: String,
}

pub fn get_version_info() -> AppVersionInfo {
    AppVersionInfo {
        commit: CURRENT_COMMIT_SHA.to_string(),
        short_commit: CURRENT_COMMIT_SHORT.to_string(),
        message: CURRENT_COMMIT_MSG.to_string(),
    }
}

fn is_same_commit(local_full: &str, local_short: &str, remote_full: &str, remote_short: &str) -> bool {
    let lf = local_full.trim().to_ascii_lowercase();
    let ls = local_short.trim().to_ascii_lowercase();
    let rf = remote_full.trim().to_ascii_lowercase();
    let rs = remote_short.trim().to_ascii_lowercase();

    if lf == "unknown" || rf.is_empty() {
        return true;
    }

    if lf == rf || (!ls.is_empty() && !rs.is_empty() && ls == rs) {
        return true;
    }

    // กรณีฝั่งใดฝั่งหนึ่งส่งมาเป็น short SHA ที่เป็น prefix ของอีกฝั่ง
    (lf.len() >= 7 && rf.starts_with(&lf)) || (rf.len() >= 7 && lf.starts_with(&rf))
}

pub async fn check_for_updates() -> UpdateCheckResult {
    let client = match reqwest::Client::builder()
        .timeout(Duration::from_secs(6))
        .user_agent(USER_AGENT)
        .build()
    {
        Ok(c) => c,
        Err(e) => {
            return UpdateCheckResult {
                current_commit: CURRENT_COMMIT_SHA.to_string(),
                current_short: CURRENT_COMMIT_SHORT.to_string(),
                update_available: false,
                latest: None,
                error: Some(format!("ไม่สามารถสร้าง HTTP client ได้: {e}")),
            };
        }
    };

    // เติม timestamp กันแคช CDN/Browser เพื่อให้ได้ version.json ล่าสุดเสมอ
    let cache_bust = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    let url = format!("{UPDATE_MANIFEST_URL}?t={cache_bust}");

    let resp = match client
        .get(&url)
        .header("Cache-Control", "no-cache")
        .send()
        .await
    {
        Ok(r) => r,
        Err(e) => {
            return UpdateCheckResult {
                current_commit: CURRENT_COMMIT_SHA.to_string(),
                current_short: CURRENT_COMMIT_SHORT.to_string(),
                update_available: false,
                latest: None,
                error: Some(format!("ไม่สามารถตรวจสอบอัปเดตได้: {e}")),
            };
        }
    };

    if !resp.status().is_success() {
        return UpdateCheckResult {
            current_commit: CURRENT_COMMIT_SHA.to_string(),
            current_short: CURRENT_COMMIT_SHORT.to_string(),
            update_available: false,
            latest: None,
            error: Some(format!("ไม่พบข้อมูลอัปเดต (HTTP {})", resp.status().as_u16())),
        };
    }

    let info: UpdateInfo = match resp.json().await {
        Ok(data) => data,
        Err(e) => {
            return UpdateCheckResult {
                current_commit: CURRENT_COMMIT_SHA.to_string(),
                current_short: CURRENT_COMMIT_SHORT.to_string(),
                update_available: false,
                latest: None,
                error: Some(format!("รูปแบบข้อมูลอัปเดตไม่ถูกต้อง: {e}")),
            };
        }
    };

    let same = is_same_commit(
        CURRENT_COMMIT_SHA,
        CURRENT_COMMIT_SHORT,
        &info.commit,
        &info.short_commit,
    );

    UpdateCheckResult {
        current_commit: CURRENT_COMMIT_SHA.to_string(),
        current_short: CURRENT_COMMIT_SHORT.to_string(),
        update_available: !same && !info.url.trim().is_empty(),
        latest: Some(info),
        error: None,
    }
}

pub async fn download_and_launch_installer(
    app: &AppHandle,
    info: &UpdateInfo,
) -> Result<(), String> {
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(180))
        .user_agent(USER_AGENT)
        .build()
        .map_err(|e| format!("ไม่สามารถสร้าง HTTP client ได้: {e}"))?;

    let resp = client
        .get(&info.url)
        .send()
        .await
        .map_err(|e| format!("ดาวน์โหลดไฟล์อัปเดตไม่สำเร็จ: {e}"))?;

    if !resp.status().is_success() {
        return Err(format!(
            "เซิร์ฟเวอร์ตอบกลับผิดพลาด (HTTP {})",
            resp.status().as_u16()
        ));
    }

    let total = resp.content_length().unwrap_or(0);
    let safe_short: String = info
        .short_commit
        .chars()
        .filter(|c| c.is_ascii_alphanumeric())
        .collect();
    let file_label = if safe_short.is_empty() {
        "latest".to_string()
    } else {
        safe_short
    };
    let installer_path =
        std::env::temp_dir().join(format!("PairployHRMS-update-{file_label}.exe"));

    let mut file = std::fs::File::create(&installer_path)
        .map_err(|e| format!("ไม่สามารถสร้างไฟล์ชั่วคราวได้: {e}"))?;
    let mut hasher = Sha256::new();
    let mut transferred: u64 = 0;
    let mut last_emit = Instant::now();
    let mut stream = resp.bytes_stream();

    while let Some(chunk_res) = stream.next().await {
        let chunk = chunk_res.map_err(|e| format!("การดาวน์โหลดขาดหาย: {e}"))?;
        file.write_all(&chunk)
            .map_err(|e| format!("ไม่สามารถบันทึกไฟล์อัปเดตได้: {e}"))?;
        hasher.update(&chunk);
        transferred += chunk.len() as u64;

        if last_emit.elapsed() >= Duration::from_millis(80) || (total > 0 && transferred >= total) {
            let percent = if total > 0 {
                ((transferred as f64 / total as f64) * 100.0).min(100.0)
            } else {
                0.0
            };
            let _ = app.emit(
                "update-download-progress",
                DownloadProgress {
                    transferred,
                    total,
                    percent,
                },
            );
            last_emit = Instant::now();
        }
    }

    file.flush()
        .map_err(|e| format!("ไม่สามารถปิดการเขียนไฟล์ได้: {e}"))?;
    drop(file);

    // ตรวจสอบ SHA256 หากใน version.json ระบุไว้
    if let Some(expected) = info.sha256.as_ref().map(|s| s.trim().to_ascii_lowercase()) {
        if !expected.is_empty() {
            let actual: String = hasher
                .finalize()
                .iter()
                .map(|b| format!("{b:02x}"))
                .collect();
            if actual != expected {
                let _ = std::fs::remove_file(&installer_path);
                return Err("ตรวจสอบความถูกต้องไฟล์ (SHA256) ไม่ผ่าน ยกเลิกการติดตั้ง".to_string());
            }
        }
    }

    // ส่งสถานะเสร็จสมบูรณ์ 100%
    let _ = app.emit(
        "update-download-progress",
        DownloadProgress {
            transferred,
            total: total.max(transferred),
            percent: 100.0,
        },
    );

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;

        let current_exe = std::env::current_exe()
            .map_err(|e| format!("ไม่พบ path ของโปรแกรมปัจจุบัน: {e}"))?;
        let current_pid = std::process::id();

        let esc_installer = installer_path.to_string_lossy().replace('\'', "''");
        let esc_exe = current_exe.to_string_lossy().replace('\'', "''");

        // รอให้โปรเซสเดิมปิดก่อน แล้วติดตั้งแบบเงียบ (/S) จากนั้นเปิดโปรแกรมใหม่และลบไฟล์ชั่วคราว
        let ps_script = format!(
            "Wait-Process -Id {current_pid} -ErrorAction SilentlyContinue; \
             Start-Sleep -Milliseconds 400; \
             $p = Start-Process -FilePath '{esc_installer}' -ArgumentList '/S' -Wait -PassThru; \
             if ($p.ExitCode -eq 0 -and (Test-Path '{esc_exe}')) {{ Start-Process -FilePath '{esc_exe}' }}; \
             Remove-Item -LiteralPath '{esc_installer}' -Force -ErrorAction SilentlyContinue"
        );

        std::process::Command::new("powershell")
            .args([
                "-NoProfile",
                "-NonInteractive",
                "-WindowStyle",
                "Hidden",
                "-Command",
                &ps_script,
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .map_err(|e| format!("ไม่สามารถเริ่มตัวติดตั้งอัปเดตได้: {e}"))?;

        Ok(())
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = installer_path;
        Err("รองรับการติดตั้งอัตโนมัติเฉพาะบน Windows".to_string())
    }
}
