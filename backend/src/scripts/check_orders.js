// Debug: in trạng thái thực của các đơn trong DB
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { connectDB, sql } = require('../config/db');

(async () => {
  await connectDB();
  const r = await new sql.Request().query(`
    SELECT TOP 10 id, user_id, total_amount, status, payment_method, payment_status, paid_at, transfer_code, created_at
    FROM Orders
    ORDER BY id DESC
  `);
  console.table(r.recordset);
  process.exit(0);
})();
