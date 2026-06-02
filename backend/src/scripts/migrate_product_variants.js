// Migration: thêm 3 cột images / sizes / colors (NVARCHAR(MAX), JSON-encoded) vào Products.
// Idempotent — bỏ qua nếu cột đã tồn tại.
//
// Usage: node src/scripts/migrate_product_variants.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { connectDB, sql } = require('../config/db');

(async () => {
  await connectDB();

  await new sql.Request().query(`
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Products') AND name = 'images')
      ALTER TABLE Products ADD images NVARCHAR(MAX) NULL;

    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Products') AND name = 'sizes')
      ALTER TABLE Products ADD sizes NVARCHAR(MAX) NULL;

    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Products') AND name = 'colors')
      ALTER TABLE Products ADD colors NVARCHAR(MAX) NULL;
  `);

  console.log('✅ Đã thêm 3 cột images / sizes / colors vào Products (nếu chưa tồn tại).');

  const cols = await new sql.Request().query(
    `SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Products' ORDER BY ORDINAL_POSITION`
  );
  console.table(cols.recordset);
  process.exit(0);
})();
