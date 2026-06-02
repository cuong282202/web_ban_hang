// Migration: thêm cột discount_percent (INT 0-100, default 0) vào Products.
// Idempotent — bỏ qua nếu cột đã tồn tại.
//
// Usage: node src/scripts/migrate_discount.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { connectDB, sql } = require('../config/db');

(async () => {
  await connectDB();

  await new sql.Request().query(`
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Products') AND name = 'discount_percent')
      ALTER TABLE Products ADD discount_percent INT NOT NULL DEFAULT 0;
  `);

  console.log('✅ Đã thêm cột discount_percent vào Products (nếu chưa tồn tại).');

  const cols = await new sql.Request().query(
    `SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Products' ORDER BY ORDINAL_POSITION`
  );
  console.table(cols.recordset);
  process.exit(0);
})();
