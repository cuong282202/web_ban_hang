// Migration: tạo bảng Vouchers + UserVouchers + thêm cột voucher_code/discount_amount vào Orders.
// Idempotent — chạy lại nhiều lần đều an toàn.
//
// Usage: node src/scripts/migrate_voucher.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { connectDB, sql } = require('../config/db');

(async () => {
  await connectDB();

  // 1. Bảng Vouchers — định nghĩa voucher (admin tạo + voucher hoàn tiền tự sinh)
  await new sql.Request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Vouchers')
    BEGIN
      CREATE TABLE Vouchers (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        code            VARCHAR(20)    NOT NULL UNIQUE,
        description     NVARCHAR(255)  NOT NULL DEFAULT N'',
        discount_type   VARCHAR(10)    NOT NULL,    -- 'percent' | 'fixed'
        discount_value  INT            NOT NULL,    -- percent (0-100) hoặc số tiền (VND)
        min_order       INT            NOT NULL DEFAULT 0,
        max_discount    INT            NULL,        -- trần giảm cho voucher %
        max_uses        INT            NULL,        -- tổng số lượt sử dụng (null = không giới hạn)
        used_count      INT            NOT NULL DEFAULT 0,
        is_public       BIT            NOT NULL DEFAULT 1,    -- 1 = hiển thị trang sản phẩm (thu thập)
        expires_at      DATETIME       NULL,
        created_at      DATETIME       NOT NULL DEFAULT GETDATE()
      );
    END
  `);
  console.log('  ✅ Bảng [Vouchers] OK');

  // 2. Bảng UserVouchers — voucher user đã claim / được tặng
  await new sql.Request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'UserVouchers')
    BEGIN
      CREATE TABLE UserVouchers (
        id               INT IDENTITY(1,1) PRIMARY KEY,
        user_id          INT NOT NULL REFERENCES Users(id),
        voucher_id       INT NOT NULL REFERENCES Vouchers(id),
        status           VARCHAR(20) NOT NULL DEFAULT 'available',  -- 'available' | 'used'
        claimed_at       DATETIME    NOT NULL DEFAULT GETDATE(),
        used_at          DATETIME    NULL,
        used_in_order_id INT         NULL,
        CONSTRAINT UQ_UserVoucher UNIQUE (user_id, voucher_id)
      );
    END
  `);
  console.log('  ✅ Bảng [UserVouchers] OK');

  // 3. Thêm cột voucher_code / discount_amount vào Orders
  await new sql.Request().query(`
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'voucher_code')
      ALTER TABLE Orders ADD voucher_code VARCHAR(20) NULL;
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'discount_amount')
      ALTER TABLE Orders ADD discount_amount INT NOT NULL DEFAULT 0;
  `);
  console.log('  ✅ Đã thêm cột voucher_code & discount_amount vào Orders');

  const cols = await new sql.Request().query(
    `SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Orders' ORDER BY ORDINAL_POSITION`
  );
  console.table(cols.recordset);

  process.exit(0);
})();
