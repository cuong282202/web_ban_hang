const { sql } = require('../config/db');

const getAllProducts = async (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;
  
  // Khởi tạo request
  const request = new sql.Request();

  // 1. Chạy câu lệnh đếm tổng số lượng sản phẩm (để tính ra tổng số trang)
  const countResult = await request.query('SELECT COUNT(*) AS total FROM Products');
  const totalItems = countResult.recordset[0].total;
  const totalPages = Math.ceil(totalItems / limit);

  // 2. Truyền tham số offset và limit vào request để bảo mật
  request.input('offset', sql.Int, offset);
  request.input('limit', sql.Int, limit);

  // 3. Chạy câu lệnh cắt dữ liệu (Lấy từ OFFSET và đếm tới FETCH NEXT)
  const dataResult = await request.query(`
    SELECT * FROM Products 
    ORDER BY created_at DESC 
    OFFSET @offset ROWS 
    FETCH NEXT @limit ROWS ONLY
  `);

  // 4. Trả về một object chứa cả dữ liệu lẫn thông số phân trang
  return {
    data: dataResult.recordset,
    pagination: {
      currentPage: page,
      totalPages: totalPages,
      totalItems: totalItems,
      itemsPerPage: limit
    }
  };
};

const getProductById = async (id) => {
  const result = await new sql.Request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM Products WHERE id = @id');
  return result.recordset;
};

const searchProducts = async (keyword) => {
  const result = await new sql.Request()
    .input('keyword', sql.NVarChar, `%${keyword}%`)
    .query('SELECT * FROM Products WHERE name LIKE @keyword OR description LIKE @keyword');
  return result.recordset;
};

const getProductsByCategory = async (filters) => {
  // Lấy các tham số, mặc định trang 1, mỗi trang 12 sản phẩm
  const { category, subcategory, minPrice, maxPrice, sort, page = 1, limit = 12 } = filters;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const request = new sql.Request();

  // 1. Dựng câu lệnh điều kiện (WHERE)
  let whereClause = 'WHERE 1=1';

  if (category) {
    request.input('category', sql.NVarChar, category);
    whereClause += ' AND category = @category';
  }
  if (subcategory) {
    request.input('subcategory', sql.NVarChar, subcategory);
    whereClause += ' AND subcategory = @subcategory';
  }
  if (minPrice) {
    request.input('minPrice', sql.Int, parseInt(minPrice));
    whereClause += ' AND price >= @minPrice';
  }
  if (maxPrice) {
    request.input('maxPrice', sql.Int, parseInt(maxPrice));
    whereClause += ' AND price <= @maxPrice';
  }

  // 2. Đếm tổng số lượng sản phẩm để tính ra số trang
  const countQuery = `SELECT COUNT(*) AS total FROM Products ${whereClause}`;
  const countResult = await request.query(countQuery);
  const totalItems = countResult.recordset[0].total;
  const totalPages = Math.ceil(totalItems / parseInt(limit));

  // 3. Ghép nối câu lệnh Lọc và Sắp xếp
  let dataQuery = `SELECT * FROM Products ${whereClause}`;

  switch (sort) {
    case 'price-asc':  dataQuery += ' ORDER BY price ASC'; break;
    case 'price-desc': dataQuery += ' ORDER BY price DESC'; break;
    case 'newest':     dataQuery += ' ORDER BY created_at DESC'; break;
    default:           dataQuery += ' ORDER BY created_at DESC'; break;
  }

  // 4. CHỐT HẠ: Thêm lệnh cắt trang (Phân trang)
  request.input('offset', sql.Int, offset);
  request.input('limitNum', sql.Int, parseInt(limit));
  dataQuery += ' OFFSET @offset ROWS FETCH NEXT @limitNum ROWS ONLY';

  // Chạy truy vấn lấy dữ liệu đã cắt
  const dataResult = await request.query(dataQuery);

  // 5. Trả về cấu trúc Object chuẩn cho React đọc
  return {
    data: dataResult.recordset,
    pagination: {
      currentPage: parseInt(page),
      totalPages: totalPages,
      totalItems: totalItems,
      itemsPerPage: parseInt(limit)
    }
  };
};

const createProduct = async (data) => {
  const { name, description, price, image_url, stock, category, subcategory, images, sizes, colors, discount_percent, discount_quantity } = data;
  const result = await new sql.Request()
    .input('name', sql.NVarChar, name)
    .input('description', sql.NVarChar, description)
    .input('price', sql.Decimal(18, 2), price)
    .input('image_url', sql.NVarChar, image_url)
    .input('stock', sql.Int, stock)
    .input('category', sql.NVarChar, category)
    .input('subcategory', sql.NVarChar, subcategory)
    .input('images', sql.NVarChar(sql.MAX), images || null)
    .input('sizes',  sql.NVarChar(sql.MAX), sizes  || null)
    .input('colors', sql.NVarChar(sql.MAX), colors || null)
    .input('discount_percent', sql.Int, discount_percent || 0)
    .input('discount_quantity', sql.Int, discount_quantity || 0)
    .query(`INSERT INTO Products (name, description, price, image_url, stock, category, subcategory, images, sizes, colors, discount_percent, discount_quantity)
            OUTPUT INSERTED.*
            VALUES (@name, @description, @price, @image_url, @stock, @category, @subcategory, @images, @sizes, @colors, @discount_percent, @discount_quantity)`);
  return result.recordset[0];
};

// 10 sản phẩm mới nhất
const getNewestProducts = async (limit = 10) => {
  const result = await new sql.Request()
    .input('limit', sql.Int, limit)
    .query(`SELECT TOP (@limit) *
            FROM Products
            ORDER BY created_at DESC`);
  return result.recordset;
};

// 10 sản phẩm bán chạy nhất — dùng correlated subquery để khỏi phụ thuộc schema cụ thể của Products
const getBestSellingProducts = async (limit = 10) => {
  const result = await new sql.Request()
    .input('limit', sql.Int, limit)
    .query(`
      SELECT TOP (@limit) P.*,
        ISNULL((
          SELECT SUM(OI.quantity)
          FROM OrderItems OI
          INNER JOIN Orders O ON O.id = OI.order_id
          WHERE OI.product_id = P.id
            AND O.status NOT IN ('Cancelled', 'Refunded')
        ), 0) AS sold_count
      FROM Products P
      ORDER BY sold_count DESC, P.created_at DESC
    `);
  return result.recordset;
};

const getProductImageUrl = async (id) => {
  const result = await new sql.Request()
    .input('cid', sql.Int, id)
    .query('SELECT image_url FROM Products WHERE id = @cid');
  return result.recordset.length > 0 ? result.recordset[0].image_url : null;
};

const updateProduct = async (id, data) => {
  const { name, description, price, image_url, stock, category, subcategory, images, sizes, colors, discount_percent, discount_quantity } = data;
  const result = await new sql.Request()
    .input('id', sql.Int, id)
    .input('name', sql.NVarChar, name)
    .input('description', sql.NVarChar, description)
    .input('price', sql.Decimal(18, 2), price)
    .input('image_url', sql.NVarChar, image_url)
    .input('stock', sql.Int, stock)
    .input('category', sql.NVarChar, category)
    .input('subcategory', sql.NVarChar, subcategory)
    .input('images', sql.NVarChar(sql.MAX), images || null)
    .input('sizes',  sql.NVarChar(sql.MAX), sizes  || null)
    .input('colors', sql.NVarChar(sql.MAX), colors || null)
    .input('discount_percent', sql.Int, discount_percent || 0)
    .input('discount_quantity', sql.Int, discount_quantity || 0)
    .query(`UPDATE Products
            SET name = @name, description = @description, price = @price, image_url = @image_url,
                stock = @stock, category = @category, subcategory = @subcategory,
                images = @images, sizes = @sizes, colors = @colors,
                discount_percent = @discount_percent,
                discount_quantity = @discount_quantity
            WHERE id = @id;
            SELECT * FROM Products WHERE id = @id`);
  return result.recordset;
};

// Helper sinh placeholder @id0, @id1... và bind từng id vào request — tránh SQL Injection
const bindIdsToRequest = (request, ids) => {
  return ids.map((id, i) => {
    const name = `id${i}`;
    request.input(name, sql.Int, parseInt(id));
    return `@${name}`;
  }).join(',');
};

// Cập nhật discount_percent và discount_quantity cho nhiều sản phẩm cùng lúc.
const bulkUpdateDiscount = async (ids, discountPercent, discountQuantity = 0) => {
  if (!Array.isArray(ids) || ids.length === 0) return 0;
  const request = new sql.Request();
  
  request.input('pct', sql.Int, discountPercent);
  request.input('qty', sql.Int, discountQuantity);
  
  const placeholders = bindIdsToRequest(request, ids);
  const result = await request.query(
    `UPDATE Products 
     SET discount_percent = @pct, discount_quantity = @qty 
     WHERE id IN (${placeholders})`
  );
  return result.rowsAffected[0];
};

// Xóa nhiều sản phẩm cùng lúc. Trả về số dòng bị xóa.
const bulkDelete = async (ids) => {
  if (!Array.isArray(ids) || ids.length === 0) return 0;
  const request = new sql.Request();
  const placeholders = bindIdsToRequest(request, ids);
  const result = await request.query(
    `DELETE FROM Products WHERE id IN (${placeholders})`
  );
  return result.rowsAffected[0];
};

// N sản phẩm mới nhất (mặc định 30)
const getRecentProducts = async (limit = 30) => {
  const result = await new sql.Request()
    .input('limit', sql.Int, limit)
    .query(`SELECT TOP (@limit) *
            FROM Products
            ORDER BY created_at DESC`);
  return result.recordset;
};

// Sản phẩm đã được áp dụng giảm giá (discount_percent > 0)
const getDiscountedProducts = async () => {
  const result = await new sql.Request().query(`
    SELECT *
    FROM Products
    WHERE discount_percent > 0
    ORDER BY discount_percent DESC, created_at DESC
  `);
  return result.recordset;
};

const deleteProduct = async (id) => {
  const result = await new sql.Request()
    .input('id', sql.Int, id)
    .query('DELETE FROM Products WHERE id = @id');
  return result.rowsAffected[0];
};
module.exports = {
  getAllProducts,
  getProductById,
  searchProducts,
  getProductsByCategory,
  createProduct,
  getProductImageUrl,
  updateProduct,
  deleteProduct,
  getNewestProducts,
  getBestSellingProducts,
  getRecentProducts,
  getDiscountedProducts,
  bulkUpdateDiscount,
  bulkDelete,
};