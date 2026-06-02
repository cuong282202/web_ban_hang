// Đảm bảo mỗi subcategory có ít nhất 5 sản phẩm. Idempotent — chỉ thêm nếu thiếu.
//
// Usage: node src/scripts/seed_all_subcategories.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { connectDB, sql } = require('../config/db');

// ─── Pool ảnh Unsplash (free, hot-link OK) ───────────────────────────
const TSHIRT = [
  'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1651761179569-4ba2aa054997?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1654570407658-dc06d6ae45c2?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1610502778270-c5c6f4c7d575?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1625675714908-fd175ea44c46?w=700&auto=format&fit=crop',
];
const POLO = [
  'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1625910513413-c23b8bb81cba?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1671438118097-479e63198629?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=700&auto=format&fit=crop',
];
const SHIRT = [
  'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=700&auto=format&fit=crop',
];
const JACKET = [
  'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1559551409-dadc959f76b8?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1591047139756-eb1bf2eda6f0?w=700&auto=format&fit=crop',
];
const PANTS = [
  'https://images.unsplash.com/photo-1542272604-787c3835535d?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1584865288642-42078afe6942?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=700&auto=format&fit=crop',
];
const SPORT = [
  'https://images.unsplash.com/photo-1637666544359-0e88de7b3206?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1593419528756-3cdfa1615b86?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1483721310020-03333e577078?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1605235186583-a8272b61f9fe?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1526889836072-dbb0f1dbce66?w=700&auto=format&fit=crop',
];
const ACCESSORY = [
  'https://images.unsplash.com/photo-1660406734595-06458af8e5c5?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1575201046471-082b5c1a1e79?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1559070081-648fb00b2ed1?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=700&auto=format&fit=crop',
];
const HAT = [
  'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=700&auto=format&fit=crop',
];
const BAG = [
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=700&auto=format&fit=crop',
];

// ─── 33 subcategories — [category, subcategory, displayName, minPrice, maxPrice, imagePool] ───
const DEFS = [
  // NAM
  ['nam', 'ao-thun',         'Áo Thun Nam',         199000, 329000, TSHIRT],
  ['nam', 'ao-polo',         'Áo Polo Nam',         299000, 449000, POLO],
  ['nam', 'ao-so-mi',        'Áo Sơ Mi Nam',        349000, 549000, SHIRT],
  ['nam', 'ao-khoac',        'Áo Khoác Nam',        449000, 799000, JACKET],
  ['nam', 'ao-tanktop',      'Áo Tanktop Nam',      169000, 249000, TSHIRT],
  ['nam', 'ao-dai-tay',      'Áo Dài Tay Nam',      269000, 399000, TSHIRT],
  ['nam', 'ao-sweater',      'Áo Sweater Nam',      449000, 699000, JACKET],
  ['nam', 'ao-thun-graphic', 'Áo Thun Graphic',     219000, 299000, TSHIRT],
  ['nam', 'quan-short',      'Quần Short Nam',      199000, 299000, PANTS],
  ['nam', 'quan-jogger',     'Quần Jogger Nam',     299000, 449000, PANTS],
  ['nam', 'quan-jean',       'Quần Jean Nam',       399000, 599000, PANTS],
  ['nam', 'quan-kaki',       'Quần Kaki Nam',       349000, 499000, PANTS],
  ['nam', 'quan-dai',        'Quần Dài Nam',        349000, 549000, PANTS],
  ['nam', 'quan-boi',        'Quần Bơi Nam',        199000, 329000, SPORT],
  // NỮ
  ['nu',  'sport-bra',       'Áo Sport Bra',        219000, 329000, SPORT],
  ['nu',  'croptop',         'Áo Croptop Nữ',       199000, 269000, TSHIRT],
  ['nu',  'ao-polo',         'Áo Polo Nữ',          299000, 399000, POLO],
  ['nu',  'ao-thun',         'Áo Thun Nữ',          199000, 289000, TSHIRT],
  ['nu',  'ao-khoac',        'Áo Khoác Nữ',         449000, 799000, JACKET],
  ['nu',  'legging',         'Quần Legging',        269000, 449000, SPORT],
  ['nu',  'quan-short',      'Quần Short Nữ',       219000, 329000, SPORT],
  ['nu',  'quan-biker',      'Quần Biker Nữ',       269000, 369000, SPORT],
  ['nu',  'vay-the-thao',    'Váy Thể Thao',        269000, 449000, SPORT],
  // THỂ THAO
  ['the-thao', 'chay-bo',    'Đồ Chạy Bộ',          269000, 449000, SPORT],
  ['the-thao', 'tap-gym',    'Đồ Tập Gym',          219000, 349000, SPORT],
  ['the-thao', 'yoga',       'Đồ Yoga',             269000, 449000, SPORT],
  ['the-thao', 'pickleball', 'Đồ Pickleball',       219000, 369000, SPORT],
  ['the-thao', 'boi-loi',    'Đồ Bơi Lội',          199000, 499000, SPORT],
  // PHỤ KIỆN
  ['phu-kien', 'tat',        'Tất / Vớ',             39000,  89000, ACCESSORY],
  ['phu-kien', 'mu-non',     'Mũ Nón',               99000, 249000, HAT],
  ['phu-kien', 'tui-balo',   'Túi / Balo',          199000, 549000, BAG],
  ['phu-kien', 'khan',       'Khăn',                 49000, 149000, ACCESSORY],
  ['phu-kien', 'that-lung',  'Thắt Lưng',           199000, 499000, ACCESSORY],
];

const VARIANTS = ['Basic', 'Classic', 'Premium', 'Active', 'Pro', 'Essential', 'Lite', 'Elite', 'Sport', 'Daily'];

const TARGET = 5;
const DESCRIPTION = 'Sản phẩm chất lượng cao, chất liệu thoáng khí thấm hút mồ hôi, thiết kế hiện đại phù hợp với phong cách thời trang Việt Nam.';

const randomPrice = (min, max) => Math.floor((Math.random() * (max - min) + min) / 1000) * 1000;

(async () => {
  await connectDB();

  let totalAdded = 0;
  const summary = [];

  for (const [category, subcategory, displayName, minPrice, maxPrice, pool] of DEFS) {
    const existsRes = await new sql.Request()
      .input('cat', sql.NVarChar, category)
      .input('sub', sql.NVarChar, subcategory)
      .query(`SELECT COUNT(*) c FROM Products WHERE category = @cat AND subcategory = @sub`);
    const existing = existsRes.recordset[0].c;
    const need = Math.max(0, TARGET - existing);

    let added = 0;
    for (let i = 0; i < need; i++) {
      const variant = VARIANTS[(existing + i) % VARIANTS.length];
      const name = `${displayName} ${variant}`;

      // Skip nếu trùng tên
      const dup = await new sql.Request()
        .input('name', sql.NVarChar, name)
        .query('SELECT id FROM Products WHERE name = @name');
      if (dup.recordset.length > 0) continue;

      const price = randomPrice(minPrice, maxPrice);
      const image = pool[(existing + i) % pool.length];

      await new sql.Request()
        .input('name',        sql.NVarChar(200),    name)
        .input('description', sql.NVarChar(sql.MAX), DESCRIPTION)
        .input('price',       sql.Int,              price)
        .input('stock',       sql.Int,              50)
        .input('category',    sql.NVarChar(50),     category)
        .input('subcategory', sql.NVarChar(50),     subcategory)
        .input('image_url',   sql.NVarChar(sql.MAX), image)
        .query(`INSERT INTO Products (name, description, price, stock, category, subcategory, image_url)
                VALUES (@name, @description, @price, @stock, @category, @subcategory, @image_url)`);
      added++;
    }

    summary.push({ category, subcategory, before: existing, added, after: existing + added });
    totalAdded += added;
  }

  console.log(`\n✅ Tổng đã thêm: ${totalAdded} sản phẩm.\n`);
  console.table(summary);

  process.exit(0);
})();
