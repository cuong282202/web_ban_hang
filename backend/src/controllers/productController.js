const productService = require('../services/productService');

const getProducts = async (req, res) => {
  try {
    // 1. Nhận các tham số phân trang từ Frontend (có giá trị mặc định nếu Frontend không gửi)
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    // 2. Truyền tham số page và limit xuống tầng Service
    const result = await productService.fetchAllProducts(page, limit);
    
    // 3. Trả về cho Frontend cả data lẫn thông số trang
    res.json(result); 
  } catch (error) {
    console.error('❌ Lỗi getProducts:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách sản phẩm' });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await productService.fetchProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    res.json(product);
  } catch (error) {
    console.error('❌ Lỗi getProductById:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy chi tiết sản phẩm' });
  }
};

const searchProducts = async (req, res) => {
  try {
    const products = await productService.searchProducts(req.query.q);
    res.json(products);
  } catch (error) {
    console.error('❌ Lỗi searchProducts:', error);
    res.status(500).json({ message: 'Lỗi server khi tìm kiếm sản phẩm' });
  }
};

const getProductsByCategory = async (req, res) => {
  try {
    const products = await productService.fetchProductsByCategory(req.query);
    res.json(products);
  } catch (error) {
    console.error('❌ Lỗi getProductsByCategory:', error);
    res.status(500).json({ message: 'Lỗi server khi lọc sản phẩm' });
  }
};

// Map mảng req.files (Multer Cloudinary) → mảng URL ảnh đã upload.
const filesToImageUrls = (files) =>
  Array.isArray(files) ? files.map((f) => f.path).filter(Boolean) : [];

const addProduct = async (req, res) => {
  try {
    const data = { ...req.body };
    const urls = filesToImageUrls(req.files);
    if (urls.length > 0) {
      data.images = JSON.stringify(urls);
      data.image_url = urls[0]; // Ảnh đầu tiên dùng làm thumbnail (tương thích code cũ)
    }
    // sizes / colors từ frontend đã JSON.stringify — pass-through cho repository
    const product = await productService.createProduct(data);
    res.status(201).json(product);
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ message: error.message });
    }
    console.error('❌ Lỗi addProduct:', error);
    res.status(500).json({ message: 'Lỗi server khi thêm sản phẩm' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const data = { ...req.body };
    const urls = filesToImageUrls(req.files);
    if (urls.length > 0) {
      data.images = JSON.stringify(urls);
      data.image_url = urls[0];
    }
    const product = await productService.updateProduct(req.params.id, data);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    res.json(product);
  } catch (error) {
    console.error('❌ Lỗi updateProduct:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật sản phẩm' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const deleted = await productService.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    res.json({ message: 'Xóa sản phẩm thành công' });
  } catch (error) {
    console.error('❌ Lỗi deleteProduct:', error);
    res.status(500).json({ message: 'Lỗi server khi xóa sản phẩm' });
  }
};

const getNewestProducts = async (req, res) => {
  try {
    const products = await productService.fetchNewestProducts();
    res.json(products);
  } catch (error) {
    console.error('❌ Lỗi getNewestProducts:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy sản phẩm mới' });
  }
};

const getBestSellingProducts = async (req, res) => {
  try {
    const products = await productService.fetchBestSellingProducts();
    res.json(products);
  } catch (error) {
    console.error('❌ Lỗi getBestSellingProducts:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy sản phẩm bán chạy' });
  }
};

// GET /api/products/recent?limit=30 — N sản phẩm mới nhất (mặc định 30)
const getRecentProducts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 30;
    const products = await productService.fetchRecentProducts(limit);
    res.json(products);
  } catch (error) {
    console.error('❌ Lỗi getRecentProducts:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy sản phẩm mới đăng' });
  }
};

// GET /api/products/discounted — sản phẩm đang được giảm giá
const getDiscountedProducts = async (req, res) => {
  try {
    const products = await productService.fetchDiscountedProducts();
    res.json(products);
  } catch (error) {
    console.error('❌ Lỗi getDiscountedProducts:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy sản phẩm khuyến mãi' });
  }
};

// PUT /api/products/bulk-discount — admin áp giảm giá cho nhiều sản phẩm cùng lúc
const bulkUpdateDiscount = async (req, res) => {
  try {
    const { ids } = req.body || {};
    
    // Đón đầu cả 2 kiểu đặt tên camelCase từ React hoặc snake_case từ database
    const pct = req.body.discount_percent !== undefined ? req.body.discount_percent : req.body.discountPercent;
    const qty = req.body.discount_quantity !== undefined ? req.body.discount_quantity : req.body.discountQuantity;

    // Truyền cả 2 tham số xuống tầng Service
    const affected = await productService.bulkUpdateDiscount(ids, pct, qty);
    res.json({ message: `Đã cập nhật thành công ${affected} sản phẩm`, affected });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error('❌ Lỗi bulkUpdateDiscount:', error);
    res.status(500).json({ message: 'Lỗi server khi áp giảm giá hàng loạt' });
  }
};

// POST /api/products/bulk-delete — admin xóa nhiều sản phẩm cùng lúc
const bulkDelete = async (req, res) => {
  try {
    const { ids } = req.body || {};
    const affected = await productService.bulkDelete(ids);
    res.json({ message: `Đã xóa ${affected} sản phẩm`, affected });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error('❌ Lỗi bulkDelete:', error);
    res.status(500).json({ message: 'Lỗi server khi xóa sản phẩm hàng loạt' });
  }
};

module.exports = { getProducts, getProductById, searchProducts, getProductsByCategory, addProduct, updateProduct, deleteProduct, getNewestProducts, getBestSellingProducts, getRecentProducts, getDiscountedProducts, bulkUpdateDiscount, bulkDelete };
