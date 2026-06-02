require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const sql = require('mssql');

const config = {
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server:   process.env.DB_SERVER,
  port:     parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME || 'coolmate_db',
  options:  { encrypt: false, trustServerCertificate: true },
};

const ok  = (m) => console.log(`  ✅ ${m}`);
const log = (m) => console.log(`  ℹ️  ${m}`);

async function migrate() {
  console.log('🔧 Migrate: Profile columns + OrderItems table\n');
  const pool = await sql.connect(config);

  // ─── Users: thêm phone, dob, address ───
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE Name = 'phone' AND Object_ID = Object_ID('Users'))
      ALTER TABLE Users ADD phone VARCHAR(20) NULL;
  `);
  ok('Users.phone');

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE Name = 'dob' AND Object_ID = Object_ID('Users'))
      ALTER TABLE Users ADD dob DATE NULL;
  `);
  ok('Users.dob');

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE Name = 'address' AND Object_ID = Object_ID('Users'))
      ALTER TABLE Users ADD address NVARCHAR(500) NULL;
  `);
  ok('Users.address');

  // ─── OrderItems: chi tiết sản phẩm trong đơn ───
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'OrderItems')
    BEGIN
      CREATE TABLE OrderItems (
        id            INT IDENTITY(1,1) PRIMARY KEY,
        order_id      INT           NOT NULL REFERENCES Orders(id),
        product_id    INT           NULL REFERENCES Products(id),
        product_name  NVARCHAR(200) NOT NULL,
        product_image VARCHAR(MAX)  NULL,
        price         INT           NOT NULL,
        quantity      INT           NOT NULL DEFAULT 1,
        size          VARCHAR(10)   NULL,
        color         NVARCHAR(50)  NULL
      );
    END
  `);
  ok('Bảng [OrderItems] OK');

  // Orders.status: NVARCHAR(50) đã đủ chứa 'Refund_Requested', 'Refunded' — không cần ALTER
  log("Orders.status (NVARCHAR(50)) đã hỗ trợ 'Refund_Requested' / 'Refunded'");

  await pool.close();
  console.log('\n🎉 Migration hoàn tất!\n');
}

migrate().catch((e) => { console.error('❌ Migration lỗi:', e); process.exit(1); });
