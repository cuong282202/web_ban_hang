require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const sql = require('mssql');

const DB_NAME = process.env.DB_NAME || 'coolmate_db';

// Config kết nối tới master trước (để tạo database nếu chưa có)
const masterConfig = {
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server:   process.env.DB_SERVER,
  port:     parseInt(process.env.DB_PORT) || 1433,
  database: 'master',
  options: {
    encrypt:                false,
    trustServerCertificate: true,
  },
};

// Config kết nối tới coolmate_db
const dbConfig = {
  ...masterConfig,
  database: DB_NAME,
};

// ─── Helper log ───────────────────────────────────────────────
const ok  = (msg) => console.log(`  ✅ ${msg}`);
const err = (msg) => console.error(`  ❌ ${msg}`);
const log = (msg) => console.log(`  ℹ️  ${msg}`);

// ─── 1. Tạo Database nếu chưa tồn tại ───────────────────────
async function ensureDatabase(pool) {
  await pool.request().query(`
    IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'${DB_NAME}')
    BEGIN
      CREATE DATABASE [${DB_NAME}]
      PRINT 'Database ${DB_NAME} created.'
    END
    ELSE
      PRINT 'Database ${DB_NAME} already exists.'
  `);
  ok(`Database [${DB_NAME}] sẵn sàng`);
}

// ─── 2. Tạo các bảng ─────────────────────────────────────────
async function createTables(pool) {
  console.log('\n📋 Tạo bảng...');

  // Users
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
    BEGIN
      CREATE TABLE Users (
        id         INT IDENTITY(1,1) PRIMARY KEY,
        name       NVARCHAR(100)  NOT NULL,
        email      VARCHAR(100)   NOT NULL UNIQUE,
        password   VARCHAR(255)   NOT NULL,
        role       VARCHAR(20)    NOT NULL DEFAULT 'user',
        created_at DATETIME       NOT NULL DEFAULT GETDATE()
      );
    END
  `);
  ok('Bảng [Users] OK');

  // Products
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Products')
    BEGIN
      CREATE TABLE Products (
        id          INT IDENTITY(1,1) PRIMARY KEY,
        name        NVARCHAR(200) NOT NULL,
        description NVARCHAR(MAX),
        price       INT           NOT NULL,
        image_url   VARCHAR(MAX),
        stock       INT           NOT NULL DEFAULT 100,
        created_at  DATETIME      NOT NULL DEFAULT GETDATE()
      );
    END
  `);
  ok('Bảng [Products] OK');

  // Orders
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Orders')
    BEGIN
      CREATE TABLE Orders (
        id             INT IDENTITY(1,1) PRIMARY KEY,
        user_id        INT            REFERENCES Users(id),
        total_amount   INT            NOT NULL,
        status         NVARCHAR(50)   NOT NULL DEFAULT 'Pending',
        refund_reason  NVARCHAR(500)  NULL,
        payment_method NVARCHAR(20)   NOT NULL DEFAULT 'cod',
        payment_status NVARCHAR(20)   NOT NULL DEFAULT 'Unpaid',
        transfer_code  VARCHAR(30)    NULL,
        paid_at        DATETIME       NULL,
        created_at     DATETIME       NOT NULL DEFAULT GETDATE()
      );
    END
    ELSE
    BEGIN
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'refund_reason')
        ALTER TABLE Orders ADD refund_reason NVARCHAR(500) NULL;
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'payment_method')
        ALTER TABLE Orders ADD payment_method NVARCHAR(20) NOT NULL DEFAULT 'cod';
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'payment_status')
        ALTER TABLE Orders ADD payment_status NVARCHAR(20) NOT NULL DEFAULT 'Unpaid';
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'transfer_code')
        ALTER TABLE Orders ADD transfer_code VARCHAR(30) NULL;
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'paid_at')
        ALTER TABLE Orders ADD paid_at DATETIME NULL;
    END
  `);
  ok('Bảng [Orders] OK');

  // OrderItems — chi tiết sản phẩm trong từng đơn (cần cho restock)
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'OrderItems')
    BEGIN
      CREATE TABLE OrderItems (
        id            INT IDENTITY(1,1) PRIMARY KEY,
        order_id      INT            NOT NULL REFERENCES Orders(id),
        product_id    INT            NOT NULL REFERENCES Products(id),
        product_name  NVARCHAR(200)  NOT NULL,
        product_image VARCHAR(MAX)   NULL,
        price         INT            NOT NULL,
        quantity      INT            NOT NULL,
        size          VARCHAR(10)    NULL,
        color         NVARCHAR(50)   NULL
      );
    END
  `);
  ok('Bảng [OrderItems] OK');
}

// ─── 3. Seed dữ liệu mẫu ─────────────────────────────────────
const SEED_PRODUCTS = [
  {
    name:        N`Áo Thun Nam Cotton Basic`,
    description: N`Áo thun nam chất liệu 100% cotton cao cấp, thoáng mát, thấm hút mồ hôi tốt. Phù hợp mặc hàng ngày.`,
    price:       199000,
    image_url:   'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80',
    stock:       150,
  },
  {
    name:        N`Quần Short Thể Thao Nam`,
    description: N`Quần short thể thao vải CoolDry, co giãn 4 chiều, thoải mái khi vận động. Phù hợp chạy bộ, gym.`,
    price:       249000,
    image_url:   'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=400&q=80',
    stock:       120,
  },
  {
    name:        N`Áo Polo Nam CoolDry`,
    description: N`Áo polo nam công nghệ CoolDry, chống nhăn, giữ form dáng. Phong cách lịch lãm, phù hợp đi làm và dạo phố.`,
    price:       299000,
    image_url:   'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&q=80',
    stock:       200,
  },
  {
    name:        N`Quần Jeans Nam Slim Fit`,
    description: N`Quần jeans nam dáng slim fit, chất liệu denim co giãn nhẹ. Năng động, trẻ trung, dễ phối đồ.`,
    price:       450000,
    image_url:   'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80',
    stock:       80,
  },
];

// Helper tạo string N'' cho NVARCHAR
function N(strings) { return strings[0]; }

async function seedProducts(pool) {
  console.log('\n🌱 Seed dữ liệu...');

  const countResult = await pool.request().query('SELECT COUNT(*) AS cnt FROM Products');
  const count = countResult.recordset[0].cnt;

  if (count > 0) {
    log(`Bảng Products đã có ${count} bản ghi — bỏ qua seed`);
    return;
  }

  for (const p of SEED_PRODUCTS) {
    await pool.request()
      .input('name',        sql.NVarChar(200), p.name)
      .input('description', sql.NVarChar(sql.MAX), p.description)
      .input('price',       sql.Int,           p.price)
      .input('image_url',   sql.VarChar(sql.MAX), p.image_url)
      .input('stock',       sql.Int,           p.stock)
      .query(`
        INSERT INTO Products (name, description, price, image_url, stock)
        VALUES (@name, @description, @price, @image_url, @stock)
      `);
    ok(`Đã thêm: "${p.name}" — ${p.price.toLocaleString('vi-VN')}đ`);
  }
}

// ─── Main ─────────────────────────────────────────────────────
async function main() {
  console.log('🔧 Bắt đầu thiết lập database...\n');

  // Bước 1: kết nối master để tạo DB
  let masterPool;
  try {
    masterPool = await sql.connect(masterConfig);
    ok('Kết nối SQL Server (master) thành công');
    await ensureDatabase(masterPool);
    await masterPool.close();
  } catch (e) {
    err(`Không thể kết nối SQL Server: ${e.message}`);
    process.exit(1);
  }

  // Bước 2 & 3: kết nối coolmate_db để tạo bảng + seed
  let dbPool;
  try {
    dbPool = await sql.connect(dbConfig);
    ok(`Kết nối database [${DB_NAME}] thành công`);
    await createTables(dbPool);
    await seedProducts(dbPool);
  } catch (e) {
    err(`Lỗi khi thiết lập bảng/seed: ${e.message}`);
    process.exit(1);
  } finally {
    if (dbPool) await dbPool.close();
  }

  console.log('\n🎉 Setup hoàn tất!\n');
}

main();
