const { transporter, EMAIL_USER } = require('../config/email');

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const buildOrderHtml = (orderData) => {
  const { id, total_amount, items = [], customer_name } = orderData;

  const rows = items.map((it) => `
    <tr>
      <td style="padding:12px;border-bottom:1px solid #eee;font-size:14px;color:#1a1a1a;">
        <strong>${escapeHtml(it.product_name)}</strong>
        <div style="color:#6b7280;font-size:12px;margin-top:4px;">
          ${it.size ? `Size: <b>${escapeHtml(it.size)}</b>` : ''}
          ${it.size && it.color ? ' · ' : ''}
          ${it.color ? `Màu: <b>${escapeHtml(it.color)}</b>` : ''}
        </div>
      </td>
      <td style="padding:12px;border-bottom:1px solid #eee;text-align:center;font-size:14px;color:#1a1a1a;">
        x${it.quantity}
      </td>
      <td style="padding:12px;border-bottom:1px solid #eee;text-align:right;font-size:14px;color:#1a1a1a;font-weight:600;">
        ${formatVND(it.price * it.quantity)}
      </td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Be Vietnam Pro',Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.05);">

          <tr>
            <td style="background:#1a1a1a;padding:28px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;letter-spacing:1px;">HIHICLUB</h1>
            </td>
          </tr>

          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 8px 0;color:#1a1a1a;font-size:22px;font-weight:700;">
                Cảm ơn ${customer_name ? escapeHtml(customer_name) : 'bạn'}! 🎉
              </h2>
              <p style="margin:0 0 24px 0;color:#6b7280;font-size:14px;line-height:1.6;">
                Đơn hàng của bạn đã được tiếp nhận. Chúng tôi sẽ liên hệ xác nhận trong vòng 30 phút.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f9fafb;border-radius:8px;padding:16px;margin-bottom:24px;">
                <tr>
                  <td style="font-size:13px;color:#6b7280;">Mã đơn hàng</td>
                  <td style="font-size:13px;color:#1a1a1a;font-weight:700;text-align:right;">#${escapeHtml(id)}</td>
                </tr>
              </table>

              <h3 style="margin:0 0 12px 0;color:#1a1a1a;font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">
                Chi tiết đơn hàng
              </h3>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #eee;">
                ${rows || '<tr><td style="padding:12px;color:#9ca3af;font-size:13px;">Không có sản phẩm</td></tr>'}
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;">
                <tr>
                  <td style="padding:12px 0;font-size:16px;color:#1a1a1a;font-weight:700;">Tổng cộng</td>
                  <td style="padding:12px 0;font-size:18px;color:#e63946;font-weight:800;text-align:right;">
                    ${formatVND(total_amount)}
                  </td>
                </tr>
              </table>

              <div style="margin-top:32px;padding:16px;background:#fff7ed;border-left:4px solid #f59e0b;border-radius:4px;">
                <p style="margin:0;color:#92400e;font-size:13px;line-height:1.6;">
                  💡 <strong>Lưu ý:</strong> Bạn có thể theo dõi đơn hàng tại mục <em>Tài khoản → Lịch sử đơn hàng</em>.
                </p>
              </div>
            </td>
          </tr>

          <tr>
            <td style="background:#f9fafb;padding:20px 32px;text-align:center;border-top:1px solid #eee;">
              <p style="margin:0 0 6px 0;color:#6b7280;font-size:12px;">
                Đổi trả 60 ngày · Freeship từ 200K · Hàng chính hãng
              </p>
              <p style="margin:0;color:#9ca3af;font-size:11px;">
                © HihiClub Vietnam · Hotline: 1900 27 27 37
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const sendOrderConfirmation = async (userEmail, orderData) => {
  if (!userEmail) {
    console.warn('⚠️  sendOrderConfirmation: thiếu email người nhận');
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: `"HihiClub" <${EMAIL_USER}>`,
      to: userEmail,
      subject: `Xác nhận đơn hàng #${orderData.id} - HihiClub`,
      html: buildOrderHtml(orderData),
    });
    console.log(`✅ Đã gửi email xác nhận đơn #${orderData.id} → ${userEmail} (${info.messageId})`);
  } catch (err) {
    // Không throw — không được làm sập luồng đặt hàng
    console.error(`❌ Lỗi gửi email xác nhận đơn #${orderData.id}:`, err.message);
  }
};

const buildResetPasswordHtml = (newPassword, customerName) => `
<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Be Vietnam Pro',Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
          <tr>
            <td style="background:#1a1a1a;padding:28px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;letter-spacing:1px;">HIHICLUB</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 8px 0;color:#1a1a1a;font-size:22px;font-weight:700;">
                Đặt lại mật khẩu 🔐
              </h2>
              <p style="margin:0 0 20px 0;color:#6b7280;font-size:14px;line-height:1.6;">
                ${customerName ? `Xin chào <b>${escapeHtml(customerName)}</b>,` : 'Xin chào,'}
                bạn đã yêu cầu đặt lại mật khẩu cho tài khoản HihiClub.
              </p>

              <p style="margin:0 0 12px 0;color:#1a1a1a;font-size:14px;">Mật khẩu mới của bạn là:</p>
              <div style="background:#fff7ed;border:2px dashed #f59e0b;border-radius:10px;padding:18px;text-align:center;margin-bottom:20px;">
                <span style="font-family:'Courier New',monospace;font-size:24px;font-weight:800;color:#92400e;letter-spacing:2px;">
                  ${escapeHtml(newPassword)}
                </span>
              </div>

              <div style="background:#fef2f2;border-left:4px solid #ef4444;border-radius:4px;padding:14px 16px;margin-bottom:24px;">
                <p style="margin:0;color:#991b1b;font-size:13px;line-height:1.6;">
                  ⚠️ <strong>Quan trọng:</strong> Vì lý do bảo mật, vui lòng <b>đăng nhập và đổi lại mật khẩu ngay lập tức</b>.
                </p>
              </div>

              <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.6;">
                Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này hoặc liên hệ hotline để được hỗ trợ.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#f9fafb;padding:20px 32px;text-align:center;border-top:1px solid #eee;">
              <p style="margin:0;color:#9ca3af;font-size:11px;">
                © HihiClub Vietnam · Hotline: 1900 27 27 37
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const sendPasswordResetEmail = async (userEmail, newPassword, customerName) => {
  if (!userEmail) {
    console.warn('⚠️  sendPasswordResetEmail: thiếu email người nhận');
    return;
  }
  try {
    const info = await transporter.sendMail({
      from: `"HihiClub" <${EMAIL_USER}>`,
      to: userEmail,
      subject: 'Đặt lại mật khẩu - HihiClub',
      html: buildResetPasswordHtml(newPassword, customerName),
    });
    console.log(`✅ Đã gửi email reset password → ${userEmail} (${info.messageId})`);
  } catch (err) {
    console.error(`❌ Lỗi gửi email reset password → ${userEmail}:`, err.message);
    throw err;
  }
};

const buildRefundVoucherHtml = ({ customerName, orderId, refundAmount, voucherCode, expiresAt }) => `
<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Be Vietnam Pro',Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
          <tr>
            <td style="background:#1a1a1a;padding:28px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;letter-spacing:1px;">HIHICLUB</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 8px 0;color:#1a1a1a;font-size:22px;font-weight:700;">
                Yêu cầu hoàn tiền đã được duyệt 💚
              </h2>
              <p style="margin:0 0 20px 0;color:#6b7280;font-size:14px;line-height:1.6;">
                ${customerName ? `Xin chào <b>${escapeHtml(customerName)}</b>,` : 'Xin chào,'}
                yêu cầu hoàn tiền cho đơn hàng <b>#${escapeHtml(orderId)}</b> đã được duyệt.
                Số tiền hoàn được gửi đến bạn dưới dạng <b>voucher giảm giá</b> để sử dụng cho lần mua kế tiếp.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f9fafb;border-radius:8px;padding:16px;margin-bottom:20px;">
                <tr>
                  <td style="font-size:13px;color:#6b7280;">Mã đơn hàng</td>
                  <td style="font-size:13px;color:#1a1a1a;font-weight:700;text-align:right;">#${escapeHtml(orderId)}</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#6b7280;padding-top:8px;">Số tiền hoàn</td>
                  <td style="font-size:14px;color:#16a34a;font-weight:800;text-align:right;padding-top:8px;">${formatVND(refundAmount)}</td>
                </tr>
              </table>

              <p style="margin:0 0 8px 0;color:#1a1a1a;font-size:14px;font-weight:600;">Mã voucher của bạn:</p>
              <div style="background:#fff7ed;border:2px dashed #f59e0b;border-radius:10px;padding:18px;text-align:center;margin-bottom:12px;">
                <span style="font-family:'Courier New',monospace;font-size:24px;font-weight:800;color:#92400e;letter-spacing:3px;">
                  ${escapeHtml(voucherCode)}
                </span>
              </div>
              <p style="margin:0 0 20px 0;color:#9ca3af;font-size:12px;text-align:center;">
                Hạn sử dụng: <b>${expiresAt ? new Date(expiresAt).toLocaleDateString('vi-VN') : 'Không giới hạn'}</b>
              </p>

              <div style="background:#ecfdf5;border-left:4px solid #16a34a;border-radius:4px;padding:14px 16px;margin-bottom:24px;">
                <p style="margin:0;color:#166534;font-size:13px;line-height:1.6;">
                  💡 <strong>Cách dùng:</strong> Nhập mã voucher trên ở ô "Mã giảm giá" tại trang thanh toán để được trừ <b>${formatVND(refundAmount)}</b> vào tổng đơn.
                </p>
              </div>

              <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.6;">
                Voucher cũng đã được lưu vào ví voucher trong tài khoản của bạn. Cảm ơn bạn đã tin tưởng HihiClub!
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#f9fafb;padding:20px 32px;text-align:center;border-top:1px solid #eee;">
              <p style="margin:0;color:#9ca3af;font-size:11px;">
                © HihiClub Vietnam · Hotline: 1900 27 27 37
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const sendRefundVoucherEmail = async (userEmail, payload) => {
  if (!userEmail) {
    console.warn('⚠️  sendRefundVoucherEmail: thiếu email người nhận');
    return;
  }
  try {
    const info = await transporter.sendMail({
      from: `"HihiClub" <${EMAIL_USER}>`,
      to: userEmail,
      subject: `Voucher hoàn tiền cho đơn #${payload.orderId} - HihiClub`,
      html: buildRefundVoucherHtml(payload),
    });
    console.log(`✅ Đã gửi email voucher hoàn tiền → ${userEmail} (${info.messageId})`);
  } catch (err) {
    console.error(`❌ Lỗi gửi email voucher hoàn tiền → ${userEmail}:`, err.message);
  }
};

module.exports = { sendOrderConfirmation, sendPasswordResetEmail, sendRefundVoucherEmail };
