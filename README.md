<div align="center">

<!-- Animated Wave Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,45:1e293b,100:0284c7&height=210&section=header&text=PairployHRMS&fontSize=64&fontColor=ffffff&fontAlignY=38&desc=Desktop%20Application%20powered%20by%20Tauri%20v2%20%26%20Rust&descSize=18&descAlignY=60&descColor=bae6fd&animation=fadeIn" width="100%" alt="PairployHRMS Header" />

<!-- App Icon -->
<img src="build/icon.png" width="108" height="108" alt="PairployHRMS Logo" />

<br />

<!-- Typing Animation Subtitle -->
<a href="https://github.com/AnuchitZaza303/pp-programe">
  <img src="https://readme-typing-svg.demolab.com?font=Sarabun&weight=600&size=20&duration=2800&pause=1200&color=0EA5E9&center=true&vCenter=true&width=640&lines=%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B9%80%E0%B8%94%E0%B8%AA%E0%B8%81%E0%B9%8C%E0%B8%97%E0%B9%87%E0%B8%AD%E0%B8%9B+PairployHRMS+%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B9%80%E0%B8%9A%E0%B8%B2%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B9%80%E0%B8%A3%E0%B9%87%E0%B8%A7%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%AA%E0%B8%B8%E0%B8%94;%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%95%E0%B8%B4%E0%B8%94%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B9%80%E0%B8%A5%E0%B9%87%E0%B8%81%E0%B8%A5%E0%B8%87%E0%B8%88%E0%B8%B2%E0%B8%81+96.14+MB+%E2%86%92+1.63+MB!;%E0%B8%9E%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B8%B2%E0%B8%94%E0%B9%89%E0%B8%A7%E0%B8%A2+Tauri+v2+%2B+Rust+%2B+WebView2;System+by+AnuchitZ" alt="Typing SVG" />
</a>

<p>
  <img src="https://img.shields.io/badge/Version-1.4.0-0ea5e9?style=for-the-badge&logo=semver&logoColor=white" alt="Version" />
  <img src="https://img.shields.io/badge/Tauri-v2-24C8DB?style=for-the-badge&logo=tauri&logoColor=white" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/Rust-2021_Edition-DEA584?style=for-the-badge&logo=rust&logoColor=black" alt="Rust" />
  <img src="https://img.shields.io/badge/Platform-Windows_x64-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/Installer-1.63_MB-10b981?style=for-the-badge&logo=rocket&logoColor=white" alt="Installer Size" />
  <img src="https://img.shields.io/badge/License-ISC-6366f1?style=for-the-badge" alt="License" />
</p>

<p>
  <a href="https://github.com/AnuchitZaza303/pp-programe/stargazers">
    <img src="https://img.shields.io/github/stars/AnuchitZaza303/pp-programe?style=flat-square&color=f59e0b" alt="Stars" />
  </a>
  <a href="https://github.com/AnuchitZaza303/pp-programe/network/members">
    <img src="https://img.shields.io/github/forks/AnuchitZaza303/pp-programe?style=flat-square&color=3b82f6" alt="Forks" />
  </a>
  <a href="https://github.com/AnuchitZaza303/pp-programe/issues">
    <img src="https://img.shields.io/github/issues/AnuchitZaza303/pp-programe?style=flat-square&color=ef4444" alt="Issues" />
  </a>
  <img src="https://img.shields.io/github/last-commit/AnuchitZaza303/pp-programe?style=flat-square&color=8b5cf6" alt="Last Commit" />
</p>

<br />

**แอปพลิเคชันเดสก์ท็อปสำหรับระบบ PairployHRMS** ที่รีแฟกเตอร์จาก **Electron → Tauri v2 (Rust + WebView2)**  
เพื่อความเร็วในการเปิดใช้งาน กิน RAM น้อยลง และลดขนาดตัวติดตั้งลงถึง **98.3%**

<p>
  <a href="#-จุดเด่นของระบบ">จุดเด่น</a> •
  <a href="#-เปรียบเทียบขนาด-electron-vs-tauri-v2">เปรียบเทียบขนาด</a> •
  <a href="#-สถาปัตยกรรมและขั้นตอนการทำงาน">สถาปัตยกรรม</a> •
  <a href="#-โครงสร้างโปรเจกต์">โครงสร้าง</a> •
  <a href="#-การติดตั้งและใช้งาน">ติดตั้งและ Build</a> •
  <a href="#-คีย์ลัดและเมนูพิเศษ">คีย์ลัด</a> •
  <a href="#-การแก้ไขปัญหาที่พบบ่อย">แก้ไขปัญหา</a>
</p>

</div>

---

## ✨ จุดเด่นของระบบ

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🪶 ขนาดเล็กและรวดเร็วเป็นพิเศษ</h3>
      <ul>
        <li>เปลี่ยนจาก Chromium แบบฝังตัว มาใช้ <b>Edge WebView2</b> ของ Windows</li>
        <li>ตัวติดตั้ง NSIS ลดเหลือเพียง <b>1.63 MB</b> (จากเดิม 96.14 MB)</li>
        <li>คอมไพล์ด้วย <code>LTO</code> + <code>opt-level = "s"</code> + <code>strip</code></li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🪟 หน้าต่าง Shell & UI สวยทันสมัย</h3>
      <ul>
        <li><b>Custom Titlebar</b> แบบไร้ขอบ (<code>38px</code>) ลากหน้าต่างและดับเบิ้ลคลิกขยายได้</li>
        <li><b>Splash Screen</b> โปร่งใสพร้อมแอนิเมชันและข้อความสถานะแบบเรียลไทม์</li>
        <li><b>Confirm Quit Modal</b> สวยงาม รองรับปุ่ม <kbd>Esc</kbd> และ <kbd>Enter</kbd></li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🖱️ ประสบการณ์ใช้งานระดับ Native</h3>
      <ul>
        <li><b>Context Menu ภาษาไทย</b> แบบ Glassmorphism พร้อมแถบแสดงระดับซูม</li>
        <li><b>Horizontal Scrollbar</b> ออกแบบใหม่พร้อมปุ่ม <code>‹</code> <code>›</code> และหมุนลูกกลิ้งเมาส์เลื่อนตารางซ้าย-ขวาได้ทันที</li>
        <li><b>Zoom 25% – 300%</b> พร้อม Toast แจ้งเตือนเปอร์เซ็นต์</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ เสถียรและปลอดภัย</h3>
      <ul>
        <li><b>Single Instance Lock</b> ป้องกันการเปิดโปรแกรมซ้ำซ้อน</li>
        <li><b>Offline Detection</b> ตรวจสอบการเชื่อมต่ออัตโนมัติ (timeout 5 วินาที) พร้อมหน้า Retry</li>
        <li>ไม่มีรหัสผ่านหรือข้อมูลเซิร์ฟเวอร์ฝังอยู่ในตัวแอป</li>
      </ul>
    </td>
  </tr>
</table>

---

## 📊 เปรียบเทียบขนาด: Electron vs Tauri v2

<div align="center">

| รายการ | Electron เดิม | Tauri v2 + SSH | **Tauri v2 ล่าสุด** | ลดลงจากเดิม |
| :--- | :---: | :---: | :---: | :---: |
| **ตัวติดตั้ง (`Setup .exe`)** | `96.14 MB` | `2.50 MB` | **`1.63 MB`** | 🟢 **-98.3%** (~59 เท่า) |
| **ตัวโปรแกรมหลังติดตั้ง** | `~358 MB` | `6.15 MB` | **`4.76 MB`** | 🟢 **-98.7%** (~75 เท่า) |
| **`node_modules`** | `444.19 MB` | `16.73 MB` | **`16.73 MB`** | 🟢 **-96.2%** (~26 เท่า) |

</div>

```text
ขนาดตัวติดตั้ง (Setup .exe)
Electron เดิม   ████████████████████████████████████████████████  96.14 MB
Tauri + SSH    █▎                                                 2.50 MB
Tauri ล่าสุด    ▊                                                  1.63 MB  (-98.3%)

ขนาดตัวโปรแกรมหลังติดตั้ง
Electron เดิม   ████████████████████████████████████████████████  ~358 MB
Tauri + SSH    ▉                                                  6.15 MB
Tauri ล่าสุด    ▋                                                  4.76 MB  (-98.7%)
```

---

## 🏗️ สถาปัตยกรรมและขั้นตอนการทำงาน

ระบบใช้โครงสร้าง **Multi-Webview** ของ Tauri v2 โดยแยกส่วน Titlebar และหน้าเว็บหลักออกจากกันอย่างเด็ดขาด ทำให้ Titlebar ไม่กระพริบหรือรีเฟรชตามหน้าเว็บ

```mermaid
flowchart TD
    A["🚀 เปิดแอป PairployHRMS"] --> B{"Single Instance Lock"}
    B -- "เปิดซ้ำอยู่แล้ว" --> C["ดึงหน้าต่างเดิมขึ้นมาโฟกัส"]
    B -- "Instance แรก" --> D["✨ แสดง Splash Screen (400×500)"]
    D --> E["🌐 ตรวจสอบการเชื่อมต่อ<br/>excellent.anuchit303.com (Timeout 5s)"]
    E -- "ออนไลน์ (< 500)" --> F["โหลดหน้าเว็บหลัก + User-Agent"]
    E -- "ออฟไลน์ / Error" --> G["โหลดหน้า ui/offline.html + ปุ่มลองเชื่อมต่อใหม่"]
    F --> H["🪟 Main Window (Multi-Webview)"]
    G --> H
    H --> I["Top Webview: ui/app-shell.html (38px)"]
    H --> J["Content Webview: เว็บแอป / offline.html"]
    J --> K["💉 injected.js<br/>Scrollbar • Context Menu • Zoom • Print"]
    I -- "กดปุ่มปิด" --> L["❓ Confirm Quit Modal (ui/confirm-quit.html)"]
    L -- "ยืนยัน" --> M["ปิดแอปสมบูรณ์"]
    L -- "ยกเลิก" --> H
```

---

## 🛠️ เทคโนโลยีที่ใช้

<p>
  <img src="https://img.shields.io/badge/Tauri_v2-24C8DB?style=flat-square&logo=tauri&logoColor=white" alt="Tauri" />
  <img src="https://img.shields.io/badge/Rust-000000?style=flat-square&logo=rust&logoColor=white" alt="Rust" />
  <img src="https://img.shields.io/badge/WebView2-0078D4?style=flat-square&logo=microsoftedge&logoColor=white" alt="WebView2" />
  <img src="https://img.shields.io/badge/Tokio-000000?style=flat-square&logo=rust&logoColor=white" alt="Tokio" />
  <img src="https://img.shields.io/badge/Reqwest-3776AB?style=flat-square&logo=rust&logoColor=white" alt="Reqwest" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/NSIS-4B5563?style=flat-square&logo=windows&logoColor=white" alt="NSIS" />
</p>

| ส่วนประกอบ | รายละเอียด |
| :--- | :--- |
| **Core Framework** | `tauri` v2 (feature: `unstable` สำหรับ Multi-Webview `add_child`) |
| **Single Instance** | `tauri-plugin-single-instance` v2 |
| **HTTP Health Check** | `reqwest` 0.12 (ใช้ Windows native Schannel TLS ไม่ต้องพึ่ง OpenSSL) |
| **Async Runtime** | `tokio` (`rt-multi-thread`, `macros`, `time`) |
| **Serialization / URL** | `serde`, `serde_json`, `url` |
| **Installer Target** | NSIS (`currentUser`, รองรับภาษา English / Thai) |
| **Identifier** | `com.anuchit.pairployhrms` |
| **Custom User-Agent** | `PairployHRMS-DesktopApp/1.0` |

---

## 📁 โครงสร้างโปรเจกต์

```text
pp-programe/
├── 📦 package.json                  # สคริปต์ dev, build:win, icon และ @tauri-apps/cli
├── 🔒 package-lock.json
├── 🚫 .gitignore                    # ข้าม node_modules/, src-tauri/target/, src-tauri/gen/
├── 🎨 build/
│   └── icon.png                     # ต้นฉบับไอคอนสำหรับสร้างไอคอนทุกขนาด
├── 🖥️ ui/                           # หน้า UI ภายในตัวแอป
│   ├── app-shell.html               # แถบ Titlebar 38px + ปุ่มย่อ/ขยาย/ปิด
│   ├── splash.html                  # หน้าโหลดเริ่มต้นแบบโปร่งใสพร้อมแอนิเมชัน
│   ├── offline.html                 # หน้าแจ้งเตือนเมื่อเชื่อมต่ออินเทอร์เน็ตไม่ได้
│   ├── confirm-quit.html            # กล่องยืนยันก่อนปิดโปรแกรม
│   └── icon.jpg                     # โลโก้ที่ใช้ใน Titlebar และ Splash Screen
└── 🦀 src-tauri/                    # ฝั่ง Rust Backend และการตั้งค่า Tauri
    ├── Cargo.toml                   # Dependencies และ release optimization profile
    ├── Cargo.lock
    ├── build.rs                     # Tauri build script
    ├── tauri.conf.json              # ตั้งค่าแอป หน้าต่าง และ NSIS bundle
    ├── capabilities/
    │   ├── default.json             # สิทธิ์สำหรับหน้าต่าง/Webview ภายในเครื่อง
    │   └── remote.json              # สิทธิ์ IPC สำหรับ https://excellent.anuchit303.com/*
    ├── icons/                       # ไอคอนเดสก์ท็อป (32, 128, 128@2x, ico, icns)
    └── src/
        ├── main.rs                  # Entry point (ซ่อน console window ใน release)
        ├── lib.rs                   # Logic หลัก: windows, zoom, single-instance, commands
        └── injected.js              # Script ที่ฉีดเข้าเว็บ: scrollbar, menu, zoom, shim
```

---

## 🚀 การติดตั้งและใช้งาน

### 📋 สิ่งที่ต้องเตรียม (Prerequisites)

- **Node.js** (แนะนำ v20 ขึ้นไป) และ **npm**
- **Rust & Cargo** (ติดตั้งผ่าน [rustup.rs](https://rustup.rs/) หรือ `winget install Rustlang.Rustup`)
- **Microsoft Visual Studio C++ Build Tools** (Workload: *Desktop development with C++*)
- **Microsoft Edge WebView2 Runtime** (มีมาให้ใน Windows 10/11 รุ่นใหม่อยู่แล้ว)

### 1️⃣ โคลนโปรเจกต์และติดตั้ง Dependencies

```powershell
git clone https://github.com/AnuchitZaza303/pp-programe.git
cd pp-programe
npm install
```

### 2️⃣ รันโหมดพัฒนา (Development)

```powershell
npm run dev
```

### 3️⃣ Build ตัวติดตั้งสำหรับ Windows (NSIS x64)

```powershell
npm run build:win
```

> [!TIP]
> ไฟล์ที่ build เสร็จจะอยู่ที่:
> - **ตัวติดตั้ง NSIS:** `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/PairployHRMS_1.4.0_x64-setup.exe`
> - **ไฟล์โปรแกรมเดี่ยว:** `src-tauri/target/x86_64-pc-windows-msvc/release/pairploy-hrms.exe`

### 4️⃣ สร้างชุดไอคอนใหม่ (เมื่อเปลี่ยนโลโก้)

นำไฟล์ PNG ขนาด `1024×1024` ไปแทนที่ `build/icon.png` แล้วรัน:

```powershell
npm run icon
```

### สคริปต์ทั้งหมดใน `package.json`

| คำสั่ง | หน้าที่ |
| :--- | :--- |
| `npm run dev` / `npm start` | เปิดแอปในโหมดพัฒนา |
| `npm run build:win` | Build ตัวติดตั้ง Windows (`x86_64-pc-windows-msvc`, NSIS) |
| `npm run build:mac` / `build:all` | Build ตามแพลตฟอร์มปัจจุบัน (`tauri build`) |
| `npm run icon` | สร้างไฟล์ไอคอนทุกขนาดจาก `build/icon.png` |

---

## ⌨️ คีย์ลัดและเมนูพิเศษ

| การทำงาน | คีย์ลัด / วิธีใช้งาน |
| :--- | :--- |
| ซูมเข้า (+10%) | <kbd>Ctrl</kbd> + <kbd>+</kbd> หรือคลิกขวา → ซูมเข้า |
| ซูมออก (-10%) | <kbd>Ctrl</kbd> + <kbd>-</kbd> หรือคลิกขวา → ซูมออก |
| คืนค่าซูม (100%) | <kbd>Ctrl</kbd> + <kbd>0</kbd> หรือคลิกขวา → คืนค่าซูม |
| คัดลอก / วาง / ตัด | <kbd>Ctrl</kbd> + <kbd>C</kbd> / <kbd>V</kbd> / <kbd>X</kbd> หรือคลิกขวา |
| พิมพ์เอกสาร (Native Preview) | <kbd>Ctrl</kbd> + <kbd>P</kbd> หรือคลิกขวา → พิมพ์ |
| โหลดหน้าใหม่ | <kbd>Ctrl</kbd> + <kbd>R</kbd> หรือคลิกขวา → โหลดใหม่ |
| เลื่อนตารางซ้าย-ขวา | หมุนลูกกลิ้งเมาส์บนตาราง หรือ <kbd>Shift</kbd> + หมุนลูกกลิ้ง |
| ขยาย / คืนขนาดหน้าต่าง | ดับเบิ้ลคลิกที่แถบ Titlebar ด้านบน |
| ยกเลิกการปิดโปรแกรม | กด <kbd>Esc</kbd> ในกล่องยืนยันการปิด |

---

## 🔍 รายละเอียดทางเทคนิคเพิ่มเติม

<details>
<summary><b>📡 Tauri IPC Commands</b> (คลิกเพื่อดู)</summary>

| Command | พารามิเตอร์ | คำอธิบาย |
| :--- | :--- | :--- |
| `window_action` | `{ action: "minimize" \| "maximize" \| "close" }` | ควบคุมหน้าต่างหลักจาก Titlebar |
| `confirm_close_response` | `{ confirm: bool }` | รับผลลัพธ์จากกล่องยืนยันการปิดโปรแกรม |
| `set_zoom` | `{ factor: f64 }` | ปรับระดับการซูมของหน้าเว็บหลัก (`0.25` – `3.0`) |
| `retry_connection` | `()` → `bool` | ตรวจสอบการเชื่อมต่อใหม่และโหลดหน้าเว็บหลักหากออนไลน์ |
| `get_app_version` | `()` → `AppVersionInfo` | คืนค่า `commit`, `shortCommit`, `message` ของเวอร์ชันที่ติดตั้งอยู่ |
| `check_update` | `{ openIfFound?: bool }` | ตรวจสอบ `version.json` เทียบกับ commit ของแอป |
| `get_pending_update` | `()` → `UpdateInfo \| null` | ดึงรายละเอียดอัปเดตล่าสุดที่รอติดตั้ง |
| `open_update_modal` | `()` | เปิดหน้าต่างยืนยันการอัปเดต |
| `dismiss_update_modal` | `()` | ปิดหน้าต่างยืนยันการอัปเดตชั่วคราว |
| `start_update_download` | `()` | ดาวน์โหลด ตรวจ SHA256 ติดตั้งแบบเงียบ (`/S`) และเปิดแอปใหม่ |

</details>

<details>
<summary><b>💉 ความสามารถของ <code>injected.js</code></b> (คลิกเพื่อดู)</summary>

- **Scrollbar Customization**: ซ่อน scrollbar แนวตั้ง และแสดงเฉพาะ scrollbar แนวนอนพร้อมปุ่มลูกศร `<` `>` เพื่อความสะดวกในการดูตารางกว้าง
- **Wheel-to-Horizontal Scroll**: แปลงการหมุนลูกกลิ้งเมาส์แนวตั้งเป็นแนวนอนอัตโนมัติเมื่อวางบนตารางที่เลื่อนแนวนอนได้
- **Custom Context Menu**: เมนูคลิกขวาภาษาไทยสไตล์กระจกฝ้า พร้อม progress bar บอกเปอร์เซ็นต์การซูม
- **Zoom Toast**: แถบแจ้งเตือนลอยด้านล่างแสดงเปอร์เซ็นต์ซูมปัจจุบัน (จางหายอัตโนมัติใน 2 วินาที)
- **Compatibility Shim (`window.electronAPI`)**:
  - `syncConfirm(msg)` → fallback ไปที่ `window.confirm(msg)`
  - `printPreview()` → เรียก `window.print()` ของ WebView2 (ใช้งานออฟไลน์และสั่งพิมพ์/บันทึก PDF ได้ทันที)

</details>

<details>
<summary><b>⚙️ Release Optimization Profile</b> (คลิกเพื่อดู)</summary>

ตั้งค่าไว้ใน `src-tauri/Cargo.toml`:

```toml
[profile.release]
panic = "abort"      # ลดขนาดโค้ดจัดการ panic
codegen-units = 1    # ปรับแต่งข้ามทั้ง crate ได้ดีที่สุด
lto = true           # Link-Time Optimization
opt-level = "s"      # เน้นขนาดไฟล์เล็กที่สุด
strip = true         # ตัด debug symbols ออก
```

</details>

---

## ❓ การแก้ไขปัญหาที่พบบ่อย

<details>
<summary><b>1. ขึ้น <code>failed to run 'cargo metadata' ... program not found</code></b></summary>

เกิดจาก Terminal เปิดไว้ก่อนติดตั้ง Rust จึงยังไม่โหลด `PATH` ใหม่ แก้ได้ 2 วิธี:
- ปิดและเปิด Terminal / VS Code ใหม่ 1 ครั้ง
- หรือรันคำสั่งนี้ใน PowerShell ปัจจุบันก่อนรัน `npm run dev` / `npm run build:win`:
  ```powershell
  $env:Path = "$env:USERPROFILE\.cargo\bin;$env:Path"
  ```

</details>

<details>
<summary><b>2. คำเตือน <code>Custom tauri messages for Thai are not translated</code> ตอน Build</b></summary>

เป็นคำเตือนปกติจาก NSIS เกี่ยวกับข้อความเสริมบางส่วนของ Tauri ภาษาไทย ตัวติดตั้งยังสร้างสำเร็จและใช้งานได้ปกติครับ

</details>

<details>
<summary><b>3. ต้องการล้าง cache เพื่อลดพื้นที่โฟลเดอร์ <code>src-tauri/target/</code></b></summary>

คัดลอกไฟล์ตัวติดตั้ง `.exe` ที่ต้องการเก็บออกมาไว้ที่อื่นก่อน จากนั้นรัน:
```powershell
cd src-tauri
cargo clean
```

</details>

---

## 📝 บันทึกการเปลี่ยนแปลง (Changelog)

- **v1.4.0 (Tauri v2)**
  - ย้ายเฟรมเวิร์กจาก Electron → **Tauri v2 (Rust + WebView2)**
  - ลดขนาดตัวติดตั้งจาก **96.14 MB → 1.63 MB (-98.3%)**
  - ตัดระบบ SSH Server Status ออกเพื่อความปลอดภัยและความเบาของตัวโปรแกรม
  - เปลี่ยนระบบ Print Preview เป็น Native WebView2 (ทำงานออฟไลน์ได้)
  - ปรับปรุงปุ่ม *ลองเชื่อมต่อใหม่* ในหน้า Offline ให้ตรวจสอบและนำทางกลับหน้าเว็บหลักอัตโนมัติ

> [!NOTE]
> ระบบ Auto-Updater ใช้รหัส **Git Commit Short SHA** (เช่น `#42e3c13`) เป็นเลขเวอร์ชัน และทำงานอัตโนมัติผ่าน **GitHub Actions** (`.github/workflows/release.yml`) เมื่อ `push` ขึ้น `main` ระบบจะ build Windows `.exe` สร้าง `version.json` (พร้อม SHA256) และปล่อยขึ้น **GitHub Releases (`latest`)** อัตโนมัติ จากนั้นแอปจะตรวจสอบจาก `https://github.com/AnuchitZaza303/pp-programe/releases/latest/download/version.json` และอัปเดตให้อัตโนมัติโดยไม่ต้องตั้งค่า Secret หรือเซิร์ฟเวอร์แยกครับ

---

## 👤 ผู้พัฒนา

<div align="center">

พัฒนาและดูแลโดย **AnuchitZ** (`@AnuchitZaza303`)  
สัญญาอนุญาต: **ISC License**

<br />

<a href="#pairployhrms">
  <img src="https://img.shields.io/badge/⬆_กลับขึ้นด้านบน-0ea5e9?style=for-the-badge" alt="Back to top" />
</a>

<!-- Animated Wave Footer -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0284c7,55:1e293b,100:0f172a&height=120&section=footer" width="100%" alt="Footer" />

</div>
