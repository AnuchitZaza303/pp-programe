(function () {
    // ป้องกันการรันซ้ำใน iframe หรือหน้าเดิม
    if (window.top !== window.self) return;
    if (window.__pairployInjected) return;
    window.__pairployInjected = true;

    const isRemoteApp = location.protocol === 'https:' || location.protocol === 'http:';
    if (!isRemoteApp) return;

    const tauriCore = () => (window.__TAURI__ && window.__TAURI__.core ? window.__TAURI__.core : null);

    const originalPrint = window.print.bind(window);
    let currentZoom = 100;

    // ความเข้ากันได้ย้อนหลังสำหรับฝั่งเว็บที่เรียก window.electronAPI
    window.electronAPI = {
        syncConfirm: (msg) => window.confirm(msg),
        printPreview: () => {
            originalPrint();
            return Promise.resolve({ success: true });
        }
    };

    // ฉีด CSS ปรับแต่งเฉพาะ Scrollbar แนวนอน
    const injectScrollbarCSS = () => {
        if (document.getElementById('pairploy-scrollbar-style')) return;
        const styleEl = document.createElement('style');
        styleEl.id = 'pairploy-scrollbar-style';
        styleEl.textContent = `
            ::-webkit-scrollbar {
                width: 0 !important;
                height: 14px !important;
            }
            ::-webkit-scrollbar:vertical,
            ::-webkit-scrollbar-track:vertical,
            ::-webkit-scrollbar-thumb:vertical,
            ::-webkit-scrollbar-button:vertical {
                display: none !important;
                width: 0 !important;
                height: 0 !important;
            }
            ::-webkit-scrollbar:horizontal {
                display: block !important;
                height: 14px !important;
            }
            ::-webkit-scrollbar-track:horizontal {
                background: rgba(241, 245, 249, 0.95);
                border-radius: 6px;
                box-shadow: inset 0 0 2px rgba(0,0,0,0.06);
            }
            ::-webkit-scrollbar-thumb:horizontal {
                background: #94a3b8;
                border-radius: 6px;
                border: 2px solid #f1f5f9;
                min-width: 40px;
            }
            ::-webkit-scrollbar-thumb:horizontal:hover {
                background: #64748b;
            }
            ::-webkit-scrollbar-thumb:horizontal:active {
                background: #475569;
            }
            ::-webkit-scrollbar-button:horizontal:decrement {
                display: block !important;
                width: 18px !important;
                height: 14px !important;
                background-color: #cbd5e1;
                border-radius: 4px 0 0 4px;
                background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='14' viewBox='0 0 24 24' fill='none' stroke='%231e293b' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='15 18 9 12 15 6'></polyline></svg>");
                background-size: 10px 10px;
                background-repeat: no-repeat;
                background-position: center;
                cursor: pointer;
            }
            ::-webkit-scrollbar-button:horizontal:decrement:hover {
                background-color: #94a3b8;
            }
            ::-webkit-scrollbar-button:horizontal:increment {
                display: block !important;
                width: 18px !important;
                height: 14px !important;
                background-color: #cbd5e1;
                border-radius: 0 4px 4px 0;
                background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='14' viewBox='0 0 24 24' fill='none' stroke='%231e293b' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='9 18 15 12 9 6'></polyline></svg>");
                background-size: 10px 10px;
                background-repeat: no-repeat;
                background-position: center;
                cursor: pointer;
            }
            ::-webkit-scrollbar-button:horizontal:increment:hover {
                background-color: #94a3b8;
            }
            ::-webkit-scrollbar-corner {
                background: transparent;
            }

            /* เร่งความเร็วการพิมพ์: ตัดเอฟเฟกต์ที่บังคับให้ WebView2 แปลงหน้าเป็นรูปภาพขนาดใหญ่ */
            @media print {
                #custom-app-context-menu,
                #pairploy-zoom-toast,
                #pairploy-download-toast {
                    display: none !important;
                }
                *, *::before, *::after {
                    backdrop-filter: none !important;
                    -webkit-backdrop-filter: none !important;
                    filter: none !important;
                    box-shadow: none !important;
                    text-shadow: none !important;
                    animation: none !important;
                    transition: none !important;
                }
            }
        `;
        (document.head || document.documentElement).appendChild(styleEl);
    };

    const showToast = (text) => {
        let toast = document.getElementById('pairploy-zoom-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'pairploy-zoom-toast';
            toast.style.cssText = [
                'position: fixed',
                'bottom: 30px',
                'left: 50%',
                'transform: translateX(-50%)',
                'background-color: rgba(15, 23, 42, 0.9)',
                'color: white',
                'padding: 10px 24px',
                'border-radius: 30px',
                'font-size: 14px',
                'font-weight: 500',
                'box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3)',
                'z-index: 2147483647',
                'transition: opacity 0.3s ease, transform 0.3s ease',
                'pointer-events: none',
                "font-family: 'Sarabun', system-ui, -apple-system, sans-serif"
            ].join(';');
            document.body.appendChild(toast);
        }
        toast.innerText = text;
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
        if (window.__zoomToastTimeout) clearTimeout(window.__zoomToastTimeout);
        window.__zoomToastTimeout = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(10px)';
        }, 2200);
    };

    const showZoomToast = (percent) => showToast('ซูมหน้าจอ: ' + percent + '%');

    const applyZoom = (newZoom) => {
        currentZoom = Math.max(25, Math.min(300, Math.round(newZoom)));
        const core = tauriCore();
        if (core) {
            core.invoke('set_zoom', { factor: currentZoom / 100 }).catch(() => {});
        }
        showZoomToast(currentZoom);
    };

    const onReady = () => {
        injectScrollbarCSS();

        // สนับสนุนการหมุนเมาส์ Wheel เลื่อนแนวนอนบนตาราง
        window.addEventListener('wheel', (e) => {
            let el = e.target;
            while (el && el !== document.body && el !== document.documentElement) {
                const style = window.getComputedStyle(el);
                const overflowX = style.overflowX;
                const hasHorizontalScroll = el.scrollWidth > el.clientWidth;

                if (hasHorizontalScroll && (overflowX === 'auto' || overflowX === 'scroll' || overflowX === 'overlay')) {
                    const hasVerticalScroll = el.scrollHeight > el.clientHeight && (style.overflowY === 'auto' || style.overflowY === 'scroll');
                    if (e.shiftKey || !hasVerticalScroll) {
                        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                            el.scrollLeft += e.deltaY;
                            e.preventDefault();
                            break;
                        }
                    }
                }
                el = el.parentElement;
            }
        }, { passive: false });

        // คีย์ลัด Zoom (Ctrl/Cmd + / - / 0)
        window.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === '=' || e.key === '+') {
                    e.preventDefault();
                    applyZoom(currentZoom + 10);
                } else if (e.key === '-') {
                    e.preventDefault();
                    applyZoom(currentZoom - 10);
                } else if (e.key === '0') {
                    e.preventDefault();
                    applyZoom(100);
                }
            }
        });

        createCustomContextMenu();
        bindDownloadListener();
    };

    function showDownloadToast(payload) {
        if (!payload) return;
        let box = document.getElementById('pairploy-download-toast');
        if (!box) {
            box = document.createElement('div');
            box.id = 'pairploy-download-toast';
            box.style.cssText = [
                'position: fixed',
                'bottom: 24px',
                'right: 24px',
                'max-width: 340px',
                'background: rgba(15, 23, 42, 0.94)',
                'color: #f8fafc',
                'padding: 12px 16px',
                'border-radius: 14px',
                'border: 1px solid rgba(255, 255, 255, 0.14)',
                'font-family: \'Sarabun\', system-ui, -apple-system, sans-serif',
                'font-size: 13.5px',
                'z-index: 2147483647',
                'box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35)',
                'transition: opacity 0.25s ease, transform 0.25s ease'
            ].join(';');
            document.body.appendChild(box);
        }

        const safeName = (payload.fileName || 'file').replace(/[&<>"']/g, (c) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));

        if (window.__dlToastTimer) clearTimeout(window.__dlToastTimer);

        if (payload.status === 'started') {
            box.innerHTML = `<div style="font-weight:600;color:#38bdf8;margin-bottom:2px;">กำลังดาวน์โหลดไฟล์...</div><div style="color:#cbd5e1;word-break:break-all;">${safeName}</div>`;
        } else if (payload.status === 'done') {
            box.innerHTML = `
                <div style="font-weight:600;color:#34d399;margin-bottom:3px;">ดาวน์โหลดเสร็จสิ้น</div>
                <div style="color:#e2e8f0;word-break:break-all;margin-bottom:8px;">${safeName}</div>
                <div style="display:flex;gap:8px;">
                    ${payload.canOpen && payload.path ? '<button id="pp-dl-open" style="flex:1;padding:6px 10px;border:none;border-radius:8px;background:#0ea5e9;color:#fff;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;">เปิดไฟล์</button>' : ''}
                    ${payload.path ? '<button id="pp-dl-reveal" style="flex:1;padding:6px 10px;border:1px solid rgba(255,255,255,0.2);border-radius:8px;background:rgba(255,255,255,0.08);color:#f8fafc;font-family:inherit;font-size:12.5px;cursor:pointer;">เปิดโฟลเดอร์</button>' : ''}
                    <button id="pp-dl-close" style="padding:6px 10px;border:none;border-radius:8px;background:transparent;color:#94a3b8;font-family:inherit;font-size:12.5px;cursor:pointer;">ปิด</button>
                </div>
            `;
            const core = tauriCore();
            const openBtn = document.getElementById('pp-dl-open');
            const revealBtn = document.getElementById('pp-dl-reveal');
            const closeBtn = document.getElementById('pp-dl-close');
            if (openBtn && core && payload.path) {
                openBtn.onclick = () => core.invoke('open_downloaded_file', { path: payload.path }).catch((e) => showToast(String(e)));
            }
            if (revealBtn && core && payload.path) {
                revealBtn.onclick = () => core.invoke('reveal_downloaded_file', { path: payload.path }).catch((e) => showToast(String(e)));
            }
            if (closeBtn) {
                closeBtn.onclick = () => { box.style.opacity = '0'; setTimeout(() => { box.style.display = 'none'; }, 250); };
            }
            window.__dlToastTimer = setTimeout(() => {
                box.style.opacity = '0';
                setTimeout(() => { box.style.display = 'none'; }, 250);
            }, 9000);
        } else {
            box.innerHTML = `<div style="font-weight:600;color:#f87171;margin-bottom:2px;">ดาวน์โหลดไม่สำเร็จ</div><div style="color:#cbd5e1;word-break:break-all;">${safeName}</div>`;
            window.__dlToastTimer = setTimeout(() => {
                box.style.opacity = '0';
                setTimeout(() => { box.style.display = 'none'; }, 250);
            }, 5000);
        }

        box.style.display = 'block';
        box.style.opacity = '1';
        box.style.transform = 'translateY(0)';
    }

    function bindDownloadListener() {
        const ev = window.__TAURI__ && window.__TAURI__.event ? window.__TAURI__.event : null;
        if (!ev) {
            setTimeout(bindDownloadListener, 300);
            return;
        }
        ev.listen('download-status', (event) => showDownloadToast(event.payload)).catch(() => {});
    }

    function createCustomContextMenu() {
        if (document.getElementById('custom-app-context-menu')) return;

        const styleEl = document.createElement('style');
        styleEl.textContent = `
            #custom-app-context-menu {
                position: fixed;
                z-index: 2147483647;
                background: rgba(255, 255, 255, 0.85);
                backdrop-filter: blur(20px);
                -webkit-backdrop-filter: blur(20px);
                border: 1px solid rgba(255, 255, 255, 0.45);
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.14), 0 1px 2px rgba(0,0,0,0.06);
                border-radius: 12px;
                padding: 6px;
                min-width: 250px;
                font-family: 'Sarabun', system-ui, sans-serif;
                font-size: 14.5px;
                color: #1e293b;
                display: none;
                opacity: 0;
                transform: scale(0.95);
                transform-origin: top left;
                transition: opacity 0.15s cubic-bezier(0.16, 1, 0.3, 1), transform 0.15s cubic-bezier(0.16, 1, 0.3, 1);
                user-select: none;
            }
            #custom-app-context-menu.show {
                display: block;
                opacity: 1;
                transform: scale(1);
            }
            .context-menu-item {
                padding: 8px 12px;
                margin: 2px 0;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: space-between;
                border-radius: 8px;
                transition: all 0.15s ease;
            }
            .context-menu-item:hover {
                background: rgba(14, 165, 233, 0.1);
                color: #0284c7;
            }
            .context-menu-item:active {
                background: rgba(14, 165, 233, 0.2);
                transform: scale(0.98);
            }
            .context-menu-item .shortcut {
                color: #94a3b8;
                font-size: 12px;
                margin-left: 16px;
                background: rgba(241, 245, 249, 0.5);
                padding: 2px 6px;
                border-radius: 4px;
            }
            .context-menu-item:hover .shortcut {
                color: #0284c7;
                background: rgba(14, 165, 233, 0.15);
            }
            .context-menu-separator {
                height: 1px;
                background: rgba(0, 0, 0, 0.06);
                margin: 6px 4px;
            }
            .context-menu-icon {
                margin-right: 12px;
                width: 18px;
                height: 18px;
                opacity: 0.6;
                transition: all 0.2s ease;
            }
            .context-menu-item:hover .context-menu-icon {
                opacity: 1;
                color: #0284c7;
                transform: scale(1.1);
            }
            .context-menu-label {
                display: flex;
                align-items: center;
                font-weight: 400;
            }
            .context-menu-item:hover .context-menu-label {
                font-weight: 500;
            }
            .zoom-progress-container { padding: 4px 12px 8px 12px; }
            .zoom-progress-track {
                height: 6px;
                background: rgba(0, 0, 0, 0.08);
                border-radius: 4px;
                overflow: hidden;
                position: relative;
            }
            .zoom-progress-fill {
                height: 100%;
                background: linear-gradient(90deg, #38bdf8, #0284c7);
                border-radius: 4px;
                transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1);
            }
            .zoom-progress-labels {
                display: flex;
                justify-content: space-between;
                font-size: 10.5px;
                color: #64748b;
                margin-top: 5px;
                font-weight: 500;
            }
        `;
        document.head.appendChild(styleEl);

        const menuEl = document.createElement('div');
        menuEl.id = 'custom-app-context-menu';
        document.body.appendChild(menuEl);

        const icons = {
            copy: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>',
            paste: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>',
            cut: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z"></path></svg>',
            zoomIn: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"></path></svg>',
            zoomOut: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7"></path></svg>',
            resetZoom: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path></svg>',
            reload: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>',
            print: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>',
            update: '<svg class="context-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>'
        };

        const renderMenu = () => {
            const progressWidth = Math.max(0, Math.min(100, ((currentZoom - 25) / (300 - 25)) * 100));
            menuEl.innerHTML = `
                <div class="context-menu-item" data-action="copy">
                    <div class="context-menu-label">${icons.copy} คัดลอก (Copy)</div>
                    <span class="shortcut">Ctrl+C</span>
                </div>
                <div class="context-menu-item" data-action="paste">
                    <div class="context-menu-label">${icons.paste} วาง (Paste)</div>
                    <span class="shortcut">Ctrl+V</span>
                </div>
                <div class="context-menu-item" data-action="cut">
                    <div class="context-menu-label">${icons.cut} ตัด (Cut)</div>
                    <span class="shortcut">Ctrl+X</span>
                </div>
                <div class="context-menu-separator"></div>
                <div class="context-menu-item" data-action="zoom-in">
                    <div class="context-menu-label">${icons.zoomIn} ซูมเข้า (Zoom In) [${currentZoom}%]</div>
                </div>
                <div class="context-menu-item" data-action="zoom-out">
                    <div class="context-menu-label">${icons.zoomOut} ซูมออก (Zoom Out)</div>
                </div>
                <div class="context-menu-item" data-action="reset-zoom">
                    <div class="context-menu-label">${icons.resetZoom} คืนค่าซูม (Reset Zoom)</div>
                </div>
                <div class="zoom-progress-container">
                    <div class="zoom-progress-track">
                        <div class="zoom-progress-fill" style="width: ${progressWidth}%"></div>
                    </div>
                    <div class="zoom-progress-labels">
                        <span>25%</span>
                        <span style="color: #0284c7; font-weight: 600;">${currentZoom}%</span>
                        <span>300%</span>
                    </div>
                </div>
                <div class="context-menu-separator"></div>
                <div class="context-menu-item" data-action="print">
                    <div class="context-menu-label">${icons.print} พิมพ์ (Print)</div>
                    <span class="shortcut">Ctrl+P</span>
                </div>
                <div class="context-menu-item" data-action="reload">
                    <div class="context-menu-label">${icons.reload} โหลดใหม่ (Reload)</div>
                    <span class="shortcut">Ctrl+R</span>
                </div>
                <div class="context-menu-separator"></div>
                <div class="context-menu-item" data-action="check-update">
                    <div class="context-menu-label">${icons.update} ตรวจสอบอัปเดต</div>
                </div>
            `;
        };

        let isMenuOpen = false;
        let lastActiveEl = null;

        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            lastActiveEl = document.activeElement;
            renderMenu();

            menuEl.style.display = 'block';
            const menuWidth = menuEl.offsetWidth;
            const menuHeight = menuEl.offsetHeight;
            let finalX = e.clientX;
            let finalY = e.clientY;
            if (e.clientX + menuWidth > window.innerWidth) finalX = window.innerWidth - menuWidth;
            if (e.clientY + menuHeight > window.innerHeight) finalY = window.innerHeight - menuHeight;
            menuEl.style.left = Math.max(0, finalX) + 'px';
            menuEl.style.top = Math.max(0, finalY) + 'px';
            menuEl.style.transformOrigin = (finalX < e.clientX ? 'right' : 'left') + ' ' + (finalY < e.clientY ? 'bottom' : 'top');
            void menuEl.offsetWidth;
            menuEl.classList.add('show');
            isMenuOpen = true;
        });

        const closeMenu = () => {
            menuEl.classList.remove('show');
            setTimeout(() => {
                if (!menuEl.classList.contains('show')) menuEl.style.display = 'none';
            }, 150);
            isMenuOpen = false;
        };

        document.addEventListener('click', (e) => {
            if (!isMenuOpen) return;
            const item = e.target.closest('.context-menu-item');
            if (item) {
                const action = item.getAttribute('data-action');
                if (action === 'copy') {
                    document.execCommand('copy');
                } else if (action === 'cut') {
                    document.execCommand('cut');
                } else if (action === 'paste') {
                    if (lastActiveEl && typeof lastActiveEl.focus === 'function') lastActiveEl.focus();
                    if (!document.execCommand('paste') && navigator.clipboard && navigator.clipboard.readText) {
                        navigator.clipboard.readText().then((text) => {
                            if (text) document.execCommand('insertText', false, text);
                        }).catch(() => {});
                    }
                } else if (action === 'zoom-in') {
                    applyZoom(currentZoom + 10);
                    renderMenu();
                    return;
                } else if (action === 'zoom-out') {
                    applyZoom(currentZoom - 10);
                    renderMenu();
                    return;
                } else if (action === 'reset-zoom') {
                    applyZoom(100);
                    renderMenu();
                    return;
                } else if (action === 'print') {
                    menuEl.classList.remove('show');
                    menuEl.style.display = 'none';
                    isMenuOpen = false;
                    requestAnimationFrame(() => originalPrint());
                    return;
                } else if (action === 'reload') {
                    location.reload();
                } else if (action === 'check-update') {
                    const core = tauriCore();
                    if (core) {
                        showToast('กำลังตรวจสอบอัปเดต...');
                        core.invoke('check_update', { openIfFound: true }).then((res) => {
                            if (!res) return;
                            if (res.error) {
                                showToast(res.error);
                            } else if (!res.updateAvailable) {
                                showToast('คุณใช้เวอร์ชันล่าสุดแล้ว (#' + res.currentShort + ')');
                            }
                        }).catch((err) => {
                            showToast('ไม่สามารถตรวจสอบอัปเดตได้' + (err ? ': ' + err : ''));
                        });
                    }
                }
            }
            closeMenu();
        });

        window.addEventListener('scroll', () => { if (isMenuOpen) closeMenu(); });
        window.addEventListener('resize', () => { if (isMenuOpen) closeMenu(); });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }
})();
