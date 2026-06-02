#!/usr/bin/env node
/**
 * notify.js — Báo hiệu Claude đã hoàn thành tác vụ
 * Chạy: node scripts/notify.js
 */

const { execSync } = require('child_process');

const BELL = '\x07';
const RESET = '\x1b[0m';
const GREEN = '\x1b[32m';
const BOLD  = '\x1b[1m';
const DIM   = '\x1b[2m';
const CYAN  = '\x1b[36m';

const timestamp = new Date().toLocaleTimeString('vi-VN');

// In ra terminal
process.stdout.write(BELL); // tiếng beep
console.log('');
console.log(`${GREEN}${BOLD}╔══════════════════════════════════════╗${RESET}`);
console.log(`${GREEN}${BOLD}║   ✅  Claude đã hoàn thành tác vụ   ║${RESET}`);
console.log(`${GREEN}${BOLD}╚══════════════════════════════════════╝${RESET}`);
console.log(`${DIM}   Thời gian: ${timestamp}${RESET}`);
console.log('');

// Windows Toast Notification (không cần cài thêm package)
try {
  const message = 'Claude đã hoàn thành tác vụ của bạn!';
  const title   = 'Coolmate Project';
  const script  = `
    [void] [System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms');
    $notify = New-Object System.Windows.Forms.NotifyIcon;
    $notify.Icon = [System.Drawing.SystemIcons]::Information;
    $notify.Visible = $true;
    $notify.ShowBalloonTip(4000, '${title}', '${message}', [System.Windows.Forms.ToolTipIcon]::Info);
    Start-Sleep -Milliseconds 4500;
    $notify.Dispose();
  `;
  execSync(`powershell -NoProfile -WindowStyle Hidden -Command "${script.replace(/\n\s*/g, ' ')}"`, {
    stdio: 'ignore',
    timeout: 6000,
  });
} catch {
  // Bỏ qua nếu PowerShell không khả dụng — terminal bell + log đã đủ
}
