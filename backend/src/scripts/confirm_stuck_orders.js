// One-off: đánh dấu các đơn 'Awaiting_Payment' bị stuck là đã thanh toán + gửi email.
// Dùng chung logic confirmPayment với IPN/verify nên idempotent + email tự gửi.
//
// Usage:
//   node src/scripts/confirm_stuck_orders.js 10 11 12 13     ← liệt kê id cụ thể
//   node src/scripts/confirm_stuck_orders.js --all           ← tất cả đơn 'bank' đang Unpaid
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const { connectDB, sql } = require('../config/db');
const orderService = require('../services/orderService');

(async () => {
  await connectDB();

  let orderIds = process.argv.slice(2).filter((a) => a !== '--all').map(Number).filter(Boolean);
  const isAll = process.argv.includes('--all');

  if (isAll) {
    const r = await new sql.Request().query(
      `SELECT id FROM Orders WHERE payment_method = 'bank' AND payment_status = 'Unpaid'`
    );
    orderIds = r.recordset.map((row) => row.id);
    console.log(`Tìm thấy ${orderIds.length} đơn đang Unpaid:`, orderIds);
  }

  if (!orderIds.length) {
    console.log('❌ Không có đơn nào để xử lý. Usage:');
    console.log('   node src/scripts/confirm_stuck_orders.js 10 11 12 13');
    console.log('   node src/scripts/confirm_stuck_orders.js --all');
    process.exit(1);
  }

  for (const orderId of orderIds) {
    try {
      const result = await orderService.confirmPayment({ orderId });
      const tag = result.alreadyPaid ? '(đã Paid trước đó, không gửi email)' : '✉️ đã gửi email';
      console.log(`✅ Đơn #${orderId}: OK ${tag}`);
    } catch (err) {
      console.error(`❌ Đơn #${orderId}: ${err.message || err}`);
    }
  }

  console.log('\nXong. Tắt script bằng Ctrl+C nếu cần.');
  process.exit(0);
})();
