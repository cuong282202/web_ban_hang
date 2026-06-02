// Seed 40 sản phẩm mẫu (10 mỗi danh mục) — dữ liệu lấy từ coolmate.me cho demo.
// Idempotent: bỏ qua sản phẩm đã tồn tại (theo tên).
//
// Usage: node src/scripts/seed_products.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { connectDB, sql } = require('../config/db');

// ─── DỮ LIỆU 40 SẢN PHẨM ─────────────────────────────────────────
const PRODUCTS = [
  // ═══ NAM (10) ═══
  { name: 'Áo thun thể thao thoáng khí Essentials', price: 199000, category: 'nam', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/04/25/tsb002-ao-thun-tt-tk-ess-Artboard_21-1-xanh-lam.jpg?aio=w-700' },
  { name: 'Áo Polo World Cup Đội Tuyển Bồ Đào Nha', price: 349000, category: 'nam', subcategory: 'ao-polo', image_url: 'https://n7media.coolmate.me/uploads/2026/03/31/ao-polo-wc-bo-dao-nha-3-xanh-la-dam_54.jpg?aio=w-700' },
  { name: 'Áo thun nam phối tay Exdry Performance World Cup', price: 299000, category: 'nam', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/03/19/ao-thun-nam-phoi-tay-exdry-proactive-wc-18-xanh-la_46.jpg?aio=w-700' },
  { name: 'Áo thun cổ V Jacquard Exdry ProActive World Cup', price: 329000, category: 'nam', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/04/07/ao-thun-co-v-jacquard-exdry-proactive-wc-3-4-den.jpg?aio=w-700' },
  { name: 'Áo thun nam Cotton Compact', price: 219000, category: 'nam', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/September2025/ao-thun-nam-cotton-compact-chong-nhan-den-1.jpg?aio=w-700' },
  { name: 'Áo thun cầu lông nam in Abstract Graphic', price: 259000, category: 'nam', subcategory: 'ao-thun-graphic', image_url: 'https://n7media.coolmate.me/uploads/August2025/ao-thun-cau-long-nam-in-abstract-graphic-5-do_12.jpg?aio=w-700' },
  { name: 'Áo thun nam Pickleball Dink Shot', price: 269000, category: 'nam', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/May2025/ao-thun-nam-pickleball-dink-shot-6448-trang_53.jpg?aio=w-700' },
  { name: 'Áo thun chạy bộ Advanced Vent Tech Graphic Camo', price: 299000, category: 'nam', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/April2025/ao-thun-chay-bo-advanced-vent-techgraphic-camo-504-xam-ghi_43.jpg?aio=w-700' },
  { name: 'Áo Tshirt Training Seamless Body Mapping', price: 379000, category: 'nam', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/December2025/20251215/ao-tshirt-training-seamless-body-mapping-16xanh-navy-xanh-navy.jpg?aio=w-700' },
  { name: 'Áo thun phối bo cổ Exdry ProActive World Cup', price: 329000, category: 'nam', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/04/04/ao-thun-co-tron-jacquard-exdry-proactive-wc-45-31-do.jpg?aio=w-700' },

  // ═══ NỮ (10) ═══
  { name: 'Quần shorts chạy bộ nữ tights fit Exdry co giãn', price: 269000, category: 'nu', subcategory: 'quan-short', image_url: 'https://n7media.coolmate.me/uploads/2026/04/09/quan-short-chay-bo-nu-tight-fit-exdry-co-gian-7-den_48.jpg?aio=w-700' },
  { name: 'Tshirt chạy bộ nữ Exdry AeroDot Gradient', price: 299000, category: 'nu', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/04/09/t-shirt-chay-bo-nu-exdry-aerodot-gradient-1-hong.jpg?aio=w-700' },
  { name: 'Quần shorts nữ chạy bộ 2 lớp Pace shorts 3.5IN', price: 329000, category: 'nu', subcategory: 'quan-short', image_url: 'https://n7media.coolmate.me/uploads/2026/12/24/quan-short-nu-cbo-pace-short-3.5in-1-den_25.jpg?aio=w-700' },
  { name: 'Quần shorts nữ chạy bộ 2 lớp 3.5 inch Core Shorts', price: 299000, category: 'nu', subcategory: 'quan-short', image_url: 'https://n7media.coolmate.me/uploads/March2025/quan-short-nu-chay-bo-2-lop-3.5-inch-core-shorts--den-3-1_90.jpg?aio=w-700' },
  { name: 'Quần Shorts nữ chạy bộ 2 lớp Race Shorts', price: 319000, category: 'nu', subcategory: 'quan-short', image_url: 'https://n7media.coolmate.me/uploads/March2025/quan-short-nu-chay-bo-2-lop-race-shorts-011-hong-2_70.jpg?aio=w-700' },
  { name: 'Tshirt chạy bộ nữ AirFlow Exdry Ombre', price: 309000, category: 'nu', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/01/24/t-shirt-chay-bo-nu-airflow-exdry-ombre-2-1-hong_94.jpg?aio=w-700' },
  { name: 'Tshirt thể thao nữ Quick Dry Tight', price: 269000, category: 'nu', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/03/10/t-shirt-the-thao-nu-quick-dry-tight-5-xanh-blue_74.jpg?aio=w-700' },
  { name: 'Tshirt thể thao nữ Quick Dry Slim', price: 259000, category: 'nu', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/03/09/t-shirt-the-thao-nu-quick-dry-slim-16-cam_11.jpg?aio=w-700' },
  { name: 'Áo thun chạy bộ nữ Luman Gradient', price: 289000, category: 'nu', subcategory: 'ao-thun', image_url: 'https://n7media.coolmate.me/uploads/2026/12/29/ao-thun-chay-bo-nu-luman-gradient-2-3-tim_17.jpg?aio=w-700' },
  { name: 'Quần shorts nữ chạy bộ Swift shorts 3.5IN', price: 339000, category: 'nu', subcategory: 'quan-short', image_url: 'https://n7media.coolmate.me/uploads/December2025/quan-short-nu-chay-bo-swift-shorts-3.5in-13-xanh-navy_48.jpg?aio=w-700' },

  // ═══ THỂ THAO (10) ═══
  { name: 'Tshirt thể thao Coolmate Basic', price: 219000, category: 'the-thao', subcategory: 'tap-gym', image_url: 'https://n7media.coolmate.me/uploads/2026/04/29/CM2343.jpg?aio=w-700' },
  { name: 'Bộ đồ bơi nữ dài tay Coolmate Racing', price: 449000, category: 'the-thao', subcategory: 'boi-loi', image_url: 'https://n7media.coolmate.me/uploads/2026/04/17/bo-do-boi-nu-coolmate-dai-tay-RACING-1-navy_46.jpg?aio=w-700' },
  { name: 'Swimming Trunks nam Coolmate', price: 259000, category: 'the-thao', subcategory: 'boi-loi', image_url: 'https://n7media.coolmate.me/uploads/2026/04/18/swimming-trunks-nam-coolmate-Artboard_3-navy.jpg?aio=w-700' },
  { name: 'Bộ đồ bơi nữ Coolmate Basic', price: 379000, category: 'the-thao', subcategory: 'boi-loi', image_url: 'https://n7media.coolmate.me/uploads/2026/04/17/bo-do-boi-nu-coolmate-Artboard_1-xanh-blue-2.jpg?aio=w-700' },
  { name: 'Áo thun thể thao Essentials thoáng khí', price: 199000, category: 'the-thao', subcategory: 'tap-gym', image_url: 'https://n7media.coolmate.me/uploads/2026/04/25/tsb002-ao-thun-tt-tk-ess-Artboard_21-1-xanh-lam.jpg?aio=w-700' },
  { name: 'Bộ đồ bơi nữ Coolmate Racing', price: 429000, category: 'the-thao', subcategory: 'boi-loi', image_url: 'https://n7media.coolmate.me/uploads/2026/04/17/bo-do-boi-nu-coolmate-racing-_1-den-phoi-cam.jpg?aio=w-700' },
  { name: 'Bộ đồ bơi nữ Coolmate Free-back', price: 399000, category: 'the-thao', subcategory: 'boi-loi', image_url: 'https://n7media.coolmate.me/uploads/2026/04/17/bo-do-boi-nu-coolmate-freeback-3-den_70.jpg?aio=w-700' },
  { name: 'Bộ đồ bơi nữ dài tay Coolmate Basic', price: 469000, category: 'the-thao', subcategory: 'boi-loi', image_url: 'https://n7media.coolmate.me/uploads/2026/04/17/bo-do-boi-nu-coolmate-dai-tay-basic-1-xanh-blue_94.jpg?aio=w-700' },
  { name: 'Bộ đồ bơi nữ Coolmate Flexline', price: 419000, category: 'the-thao', subcategory: 'boi-loi', image_url: 'https://n7media.coolmate.me/uploads/2026/04/25/jsa678-bo-do-boi-nu-coolmate-flexline-16-xanh-blue_16.jpg?aio=w-700' },
  { name: 'Áo bra bơi nữ Coolmate Cutline', price: 299000, category: 'the-thao', subcategory: 'boi-loi', image_url: 'https://n7media.coolmate.me/uploads/2026/04/24/baa689-ao-bra-boi-nu-cm-cutline-1-navy_8.jpg?aio=w-700' },

  // ═══ PHỤ KIỆN (10) ═══
  { name: 'Túi Tote Bag World Cup', price: 199000, category: 'phu-kien', subcategory: 'tui-balo', image_url: 'https://n7media.coolmate.me/uploads/2026/04/05/tui-tote-world-cup-Ban_sao_CM_37-be.jpg?aio=w-700' },
  { name: 'Túi trống Tập Gym', price: 449000, category: 'phu-kien', subcategory: 'tui-balo', image_url: 'https://n7media.coolmate.me/uploads/October2023/tui_trong_gym-1.jpg?aio=w-700' },
  { name: 'Thắt lưng nam da bò Mill khoá gài bấm', price: 449000, category: 'phu-kien', subcategory: 'that-lung', image_url: 'https://n7media.coolmate.me/uploads/September2025/that-lung-nam-coolmate-da-bo-mill-khoa-gai-bam-nau-1_46.jpg?aio=w-700' },
  { name: 'Túi Tote Bag World Cup Checker Play', price: 219000, category: 'phu-kien', subcategory: 'tui-balo', image_url: 'https://n7media.coolmate.me/uploads/2026/04/05/tui-tote-world-cup-checker-play-CM_47-mm.jpg?aio=w-700' },
  { name: 'Túi Tote Bag World Cup Color Block', price: 219000, category: 'phu-kien', subcategory: 'tui-balo', image_url: 'https://n7media.coolmate.me/uploads/2026/04/05/tui-tote-world-cup-color-block-CM_40mm.jpg?aio=w-700' },
  { name: 'Khăn Bandana World Cup Royal', price: 79000, category: 'phu-kien', subcategory: 'khan', image_url: 'https://n7media.coolmate.me/uploads/2026/04/07/khan-bandana-wc-2-royal-23.jpg?aio=w-700' },
  { name: 'Tất Cổ Trung Logo World Cup', price: 49000, category: 'phu-kien', subcategory: 'tat', image_url: 'https://n7media.coolmate.me/uploads/2026/04/03/tat-co-trung-logo-wc-62-trang_16.jpg?aio=w-700' },
  { name: 'Tất Bóng Đá Cổ Trung Logo World Cup', price: 59000, category: 'phu-kien', subcategory: 'tat', image_url: 'https://n7media.coolmate.me/uploads/2026/04/03/tat-bong-da-co-trung-logo-wc-52-xanh-la_41.jpg?aio=w-700' },
  { name: 'Tất Bóng Đá Cổ Trung World Cup', price: 59000, category: 'phu-kien', subcategory: 'tat', image_url: 'https://n7media.coolmate.me/uploads/2026/04/03/tat-bong-da-co-trung-wc-54-den_95.jpg?aio=w-700' },
  { name: 'Khăn Bandana World Cup Scarlet', price: 79000, category: 'phu-kien', subcategory: 'khan', image_url: 'https://n7media.coolmate.me/uploads/2026/04/07/khan-bandana-wc-12-scarlet-2_27.jpg?aio=w-700' },
];

const DESCRIPTION_DEFAULT = 'Sản phẩm chất lượng cao, chất liệu thoáng khí thấm hút mồ hôi, phù hợp với hoạt động hàng ngày và thể thao. Thiết kế hiện đại, dễ phối đồ.';

(async () => {
  await connectDB();

  let inserted = 0, skipped = 0;
  for (const p of PRODUCTS) {
    // Skip nếu đã có sản phẩm cùng tên
    const exists = await new sql.Request()
      .input('name', sql.NVarChar, p.name)
      .query('SELECT id FROM Products WHERE name = @name');
    if (exists.recordset.length > 0) {
      skipped++;
      continue;
    }

    await new sql.Request()
      .input('name',        sql.NVarChar(200),    p.name)
      .input('description', sql.NVarChar(sql.MAX), DESCRIPTION_DEFAULT)
      .input('price',       sql.Int,              p.price)
      .input('stock',       sql.Int,              50)
      .input('category',    sql.NVarChar(50),     p.category)
      .input('subcategory', sql.NVarChar(50),     p.subcategory)
      .input('image_url',   sql.NVarChar(sql.MAX), p.image_url)
      .query(`INSERT INTO Products (name, description, price, stock, category, subcategory, image_url)
              VALUES (@name, @description, @price, @stock, @category, @subcategory, @image_url)`);
    inserted++;
  }

  console.log(`\n✅ Đã thêm ${inserted} sản phẩm mới (bỏ qua ${skipped} sản phẩm trùng tên).`);

  // In thống kê theo danh mục
  const stats = await new sql.Request().query(
    'SELECT category, COUNT(*) as count FROM Products GROUP BY category ORDER BY category'
  );
  console.log('\nTổng số sản phẩm theo danh mục:');
  console.table(stats.recordset);

  process.exit(0);
})();
