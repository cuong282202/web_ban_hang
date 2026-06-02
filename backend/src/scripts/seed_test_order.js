// Seed một đơn hàng mẫu có trạng thái 'Completed' để test luồng hoàn tiền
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

(async () => {
  const email = process.argv[2];
  if (!email) {
    console.log('Usage: node seed_test_order.js <user_email>');
    process.exit(1);
  }

  const pool = await sql.connect(config);

  const u = await pool.request().input('e', sql.NVarChar, email)
    .query('SELECT id FROM Users WHERE email = @e');
  if (!u.recordset.length) { console.log('❌ Không tìm thấy user'); process.exit(1); }
  const userId = u.recordset[0].id;

  const p = await pool.request()
    .query('SELECT TOP 2 id, name, price, image_url FROM Products ORDER BY id');
  if (p.recordset.length < 1) { console.log('❌ Chưa có sản phẩm'); process.exit(1); }

  const products = p.recordset;
  const total = products.reduce((s, x) => s + x.price, 0);

  const order = await pool.request()
    .input('uid', sql.Int, userId)
    .input('total', sql.Int, total)
    .input('status', sql.NVarChar, 'Completed')
    .query(`INSERT INTO Orders (user_id, total_amount, status)
            OUTPUT INSERTED.id VALUES (@uid, @total, @status)`);
  const orderId = order.recordset[0].id;

  for (const prod of products) {
    await pool.request()
      .input('oid',   sql.Int,           orderId)
      .input('pid',   sql.Int,           prod.id)
      .input('pname', sql.NVarChar(200), prod.name)
      .input('pimg',  sql.VarChar(sql.MAX), prod.image_url || '')
      .input('price', sql.Int,           prod.price)
      .input('qty',   sql.Int,           1)
      .input('size',  sql.VarChar(10),   'L')
      .input('color', sql.NVarChar(50),  'Đen')
      .query(`INSERT INTO OrderItems (order_id, product_id, product_name, product_image, price, quantity, size, color)
              VALUES (@oid, @pid, @pname, @pimg, @price, @qty, @size, @color)`);
  }

  console.log(`✅ Seeded order #${orderId} (Completed) cho user ${email} với ${products.length} sản phẩm, tổng ${total.toLocaleString('vi-VN')}đ`);
  await pool.close();
})().catch((e) => { console.error('❌', e); process.exit(1); });
