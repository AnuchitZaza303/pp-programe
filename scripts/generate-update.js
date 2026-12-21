const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const REPO_URL = 'https://github.com/AnuchitZaza303/pp-programe';
const NSIS_DIR = path.join(__dirname, '..', 'src-tauri', 'target', 'x86_64-pc-windows-msvc', 'release', 'bundle', 'nsis');
const OUT_DIR = path.join(__dirname, '..', 'updates');

function git(cmd) {
    return execSync(`git ${cmd}`, { encoding: 'utf8' }).trim();
}

function findLatestInstaller() {
    if (!fs.existsSync(NSIS_DIR)) {
        return null;
    }
    const files = fs
        .readdirSync(NSIS_DIR)
        .filter((f) => f.toLowerCase().endsWith('-setup.exe'))
        .map((f) => {
            const fullPath = path.join(NSIS_DIR, f);
            return { name: f, fullPath, mtime: fs.statSync(fullPath).mtimeMs };
        })
        .sort((a, b) => b.mtime - a.mtime);

    return files[0] || null;
}

function sha256File(filePath) {
    const hash = crypto.createHash('sha256');
    hash.update(fs.readFileSync(filePath));
    return hash.digest('hex');
}

function main() {
    const installer = findLatestInstaller();
    if (!installer) {
        console.error('ไม่พบไฟล์ตัวติดตั้ง NSIS ใน:', NSIS_DIR);
        console.error('กรุณารัน "npm run build:win" ก่อน แล้วค่อยรันคำสั่งนี้อีกครั้ง');
        process.exit(1);
    }

    const commit = git('rev-parse HEAD');
    const shortCommit = git('rev-parse --short=7 HEAD');
    const message = git('log -1 --pretty=%s');
    const date = git('log -1 --pretty=%cI');

    const targetFileName = `PairployHRMS-${shortCommit}.exe`;
    const targetPath = path.join(OUT_DIR, targetFileName);

    fs.mkdirSync(OUT_DIR, { recursive: true });
    fs.copyFileSync(installer.fullPath, targetPath);

    const sha256 = sha256File(targetPath);
    const tag = `commit-${shortCommit}`;
    const manifest = {
        commit,
        shortCommit,
        tag,
        message,
        date,
        fileName: targetFileName,
        url: `${REPO_URL}/releases/download/${tag}/${targetFileName}`,
        sha256
    };

    const manifestPath = path.join(OUT_DIR, 'version.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

    const sizeMB = (fs.statSync(targetPath).size / 1048576).toFixed(2);
    console.log('สร้างชุดไฟล์อัปเดตสำเร็จ!');
    console.log(`  Commit  : #${shortCommit} (${commit})`);
    console.log(`  Message : ${message}`);
    console.log(`  File    : updates/${targetFileName} (${sizeMB} MB)`);
    console.log(`  SHA256  : ${sha256}`);
    console.log(`  Manifest: updates/version.json`);
    console.log('');
    console.log(`อัปโหลดไฟล์ทั้ง 2 ในโฟลเดอร์ updates/ ขึ้น GitHub Release tag "${tag}" ได้เลยครับ`);
}

main();
