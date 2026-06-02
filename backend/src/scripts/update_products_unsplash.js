// Update 40 sản phẩm seed: thay ảnh Coolmate → Unsplash (free) + giá theo thị trường VN.
//
// Usage: node src/scripts/update_products_unsplash.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { connectDB, sql } = require('../config/db');

// ─── Pool ảnh Unsplash (đã filter premium/istock — chỉ giữ ảnh free) ─────
const TSHIRT_IMAGES = [
  'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1651761179569-4ba2aa054997?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1654570407658-dc06d6ae45c2?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1610502778270-c5c6f4c7d575?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1625675714908-fd175ea44c46?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1651101892236-ccf3a9fb2c2e?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1690583367285-b1803e5b050c?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1648483098902-7af8f711498f?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1693275542358-29602edf6088?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1623998021446-45cd9b269c95?w=700&auto=format&fit=crop',
];

const POLO_IMAGES = [
  'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1625910513413-c23b8bb81cba?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1671438118097-479e63198629?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=700&auto=format&fit=crop',
];

const SPORT_IMAGES = [
  'https://images.unsplash.com/photo-1637666544359-0e88de7b3206?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1593419528756-3cdfa1615b86?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1483721310020-03333e577078?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1737748612418-e39bcd6503a2?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1605235186583-a8272b61f9fe?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1643622782660-30dedcd8d75a?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1635929171657-ccb333d714f5?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1540254597053-3901b858d40f?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1645207803533-e2cfe1382f2c?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1600696491085-19dbbeb4f8c1?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1526889836072-dbb0f1dbce66?w=700&auto=format&fit=crop',
];

const ACCESSORY_IMAGES = [
  'https://images.unsplash.com/photo-1660406734595-06458af8e5c5?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1575201046471-082b5c1a1e79?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1559070081-648fb00b2ed1?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=700&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop',
];

// ─── Mapping sản phẩm → giá thị trường + ảnh ────────────────────────
// Giá tham khảo từ Coolmate, Routine, Yody (mặt bằng giá thời trang VN 2026)
const UPDATES = [
  // ═══ NAM (10) — áo thun: 199-329K, polo: 349-499K ═══
  { name: 'Áo thun thể thao thoáng khí Essentials',                          price: 199000, image: TSHIRT_IMAGES[0] },
  { name: 'Áo Polo World Cup Đội Tuyển Bồ Đào Nha',                          price: 449000, image: POLO_IMAGES[0]   },
  { name: 'Áo thun nam phối tay Exdry Performance World Cup',                price: 299000, image: TSHIRT_IMAGES[1] },
  { name: 'Áo thun cổ V Jacquard Exdry ProActive World Cup',                 price: 329000, image: TSHIRT_IMAGES[2] },
  { name: 'Áo thun nam Cotton Compact',                                      price: 219000, image: TSHIRT_IMAGES[3] },
  { name: 'Áo thun cầu lông nam in Abstract Graphic',                        price: 259000, image: TSHIRT_IMAGES[4] },
  { name: 'Áo thun nam Pickleball Dink Shot',                                price: 269000, image: TSHIRT_IMAGES[5] },
  { name: 'Áo thun chạy bộ Advanced Vent Tech Graphic Camo',                 price: 339000, image: TSHIRT_IMAGES[6] },
  { name: 'Áo Tshirt Training Seamless Body Mapping',                        price: 399000, image: TSHIRT_IMAGES[7] },
  { name: 'Áo thun phối bo cổ Exdry ProActive World Cup',                    price: 299000, image: TSHIRT_IMAGES[8] },

  // ═══ NỮ (10) — quần short chạy: 269-369K, áo thun nữ: 259-329K ═══
  { name: 'Quần shorts chạy bộ nữ tights fit Exdry co giãn',                 price: 289000, image: SPORT_IMAGES[0]  },
  { name: 'Tshirt chạy bộ nữ Exdry AeroDot Gradient',                        price: 299000, image: TSHIRT_IMAGES[9] },
  { name: 'Quần shorts nữ chạy bộ 2 lớp Pace shorts 3.5IN',                  price: 339000, image: SPORT_IMAGES[1]  },
  { name: 'Quần shorts nữ chạy bộ 2 lớp 3.5 inch Core Shorts',               price: 319000, image: SPORT_IMAGES[2]  },
  { name: 'Quần Shorts nữ chạy bộ 2 lớp Race Shorts',                        price: 329000, image: SPORT_IMAGES[3]  },
  { name: 'Tshirt chạy bộ nữ AirFlow Exdry Ombre',                           price: 309000, image: TSHIRT_IMAGES[5] },
  { name: 'Tshirt thể thao nữ Quick Dry Tight',                              price: 269000, image: TSHIRT_IMAGES[6] },
  { name: 'Tshirt thể thao nữ Quick Dry Slim',                               price: 259000, image: TSHIRT_IMAGES[7] },
  { name: 'Áo thun chạy bộ nữ Luman Gradient',                               price: 289000, image: TSHIRT_IMAGES[8] },
  { name: 'Quần shorts nữ chạy bộ Swift shorts 3.5IN',                       price: 349000, image: SPORT_IMAGES[4]  },

  // ═══ THỂ THAO (10) — đồ bơi nam: 199-299K, đồ bơi nữ: 299-499K ═══
  { name: 'Tshirt thể thao Coolmate Basic',                                  price: 199000, image: SPORT_IMAGES[5]  },
  { name: 'Bộ đồ bơi nữ dài tay Coolmate Racing',                            price: 469000, image: SPORT_IMAGES[6]  },
  { name: 'Swimming Trunks nam Coolmate',                                    price: 249000, image: SPORT_IMAGES[7]  },
  { name: 'Bộ đồ bơi nữ Coolmate Basic',                                     price: 369000, image: SPORT_IMAGES[8]  },
  { name: 'Áo thun thể thao Essentials thoáng khí',                          price: 199000, image: SPORT_IMAGES[9]  },
  { name: 'Bộ đồ bơi nữ Coolmate Racing',                                    price: 419000, image: SPORT_IMAGES[10] },
  { name: 'Bộ đồ bơi nữ Coolmate Free-back',                                 price: 389000, image: SPORT_IMAGES[0]  },
  { name: 'Bộ đồ bơi nữ dài tay Coolmate Basic',                             price: 449000, image: SPORT_IMAGES[1]  },
  { name: 'Bộ đồ bơi nữ Coolmate Flexline',                                  price: 399000, image: SPORT_IMAGES[2]  },
  { name: 'Áo bra bơi nữ Coolmate Cutline',                                  price: 279000, image: SPORT_IMAGES[3]  },

  // ═══ PHỤ KIỆN (10) — tất: 39-79K, túi tote: 149-249K, túi gym: 399-549K ═══
  { name: 'Túi Tote Bag World Cup',                                          price: 199000, image: ACCESSORY_IMAGES[0] },
  { name: 'Túi trống Tập Gym',                                               price: 449000, image: ACCESSORY_IMAGES[1] },
  { name: 'Thắt lưng nam da bò Mill khoá gài bấm',                           price: 399000, image: ACCESSORY_IMAGES[2] },
  { name: 'Túi Tote Bag World Cup Checker Play',                             price: 219000, image: ACCESSORY_IMAGES[3] },
  { name: 'Túi Tote Bag World Cup Color Block',                              price: 219000, image: ACCESSORY_IMAGES[4] },
  { name: 'Khăn Bandana World Cup Royal',                                    price: 79000,  image: ACCESSORY_IMAGES[5] },
  { name: 'Tất Cổ Trung Logo World Cup',                                     price: 49000,  image: ACCESSORY_IMAGES[6] },
  { name: 'Tất Bóng Đá Cổ Trung Logo World Cup',                             price: 59000,  image: ACCESSORY_IMAGES[7] },
  { name: 'Tất Bóng Đá Cổ Trung World Cup',                                  price: 59000,  image: ACCESSORY_IMAGES[6] },
  { name: 'Khăn Bandana World Cup Scarlet',                                  price: 79000,  image: ACCESSORY_IMAGES[5] },
];

(async () => {
  await connectDB();

  let updated = 0, notFound = 0;
  for (const u of UPDATES) {
    const result = await new sql.Request()
      .input('name',      sql.NVarChar,         u.name)
      .input('price',     sql.Int,              u.price)
      .input('image_url', sql.NVarChar(sql.MAX), u.image)
      .query(`UPDATE Products SET price = @price, image_url = @image_url WHERE name = @name`);
    if (result.rowsAffected[0] > 0) updated++;
    else notFound++;
  }

  console.log(`\n✅ Đã update ${updated} sản phẩm. Bỏ qua ${notFound} (không tìm thấy theo tên).`);

  const sample = await new sql.Request().query(
    `SELECT TOP 5 id, name, price, LEFT(image_url, 60) as image_preview FROM Products WHERE image_url LIKE '%unsplash%' ORDER BY id DESC`
  );
  console.log('\nSample 5 sản phẩm vừa update:');
  console.table(sample.recordset);

  process.exit(0);
})();
