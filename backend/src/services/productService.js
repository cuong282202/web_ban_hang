const productRepository = require('../repositories/productRepository');

const fetchAllProducts = async (page = 1, limit = 10) => {
  return await productRepository.getAllProducts(page, limit);
};

const fetchProductById = async (id) => {
  const records = await productRepository.getProductById(id);
  if (records.length === 0) return null;
  return records[0];
};

const searchProducts = async (keyword) => {
  if (!keyword || !keyword.trim()) return [];
  return await productRepository.searchProducts(keyword);
};

const fetchProductsByCategory = async (filters) => {
  return await productRepository.getProductsByCategory(filters);
};

const normalizeDiscount = (raw) => {
  const n = parseInt(raw);
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(100, n));
};

const createProduct = async (data) => {
  const { name, price } = data;
  if (!name || price == null) {
    throw { status: 400, message: 'Tên và giá sản phẩm là bắt buộc' };
  }
  return await productRepository.createProduct({
    name,
    description: data.description || '',
    price,
    image_url:   data.image_url || '',
    stock:       data.stock || 0,
    category:    data.category || 'nam',
    subcategory: data.subcategory || '',
    images:      data.images || null,   // JSON string
    sizes:       data.sizes  || null,   // JSON string
    colors:      data.colors || null,   // JSON string
    
    // Đón cả 2 kiểu chữ (camelCase và snake_case) + Thêm số lượng giảm giá khi tạo mới
    discount_percent: normalizeDiscount(data.discount_percent !== undefined ? data.discount_percent : data.discountPercent),
    discount_quantity: parseInt(data.discount_quantity !== undefined ? data.discount_quantity : data.discountQuantity) || 0,
  });
};

const updateProduct = async (id, data) => {
  // Nếu không upload ảnh mới → giữ lại images + image_url hiện tại
  let { image_url, images } = data;
  if (!images) {
    const current = await productRepository.getProductById(id);
    if (current && current.length > 0) {
      images = current[0].images;
      if (!image_url) image_url = current[0].image_url || '';
    }
  }

  const records = await productRepository.updateProduct(id, {
    name:        data.name,
    description: data.description || '',
    price:       data.price,
    image_url:   image_url || '',
    stock:       data.stock || 0,
    category:    data.category || 'nam',
    subcategory: data.subcategory || '',
    images:      images || null,
    sizes:       data.sizes  || null,
    colors:      data.colors || null,
    
    // Đón cả 2 kiểu chữ + Thêm cập nhật số lượng giảm giá khi sửa sản phẩm lẻ
    discount_percent: normalizeDiscount(data.discount_percent !== undefined ? data.discount_percent : data.discountPercent),
    discount_quantity: parseInt(data.discount_quantity !== undefined ? data.discount_quantity : data.discountQuantity) || 0,
  });

  if (records.length === 0) return null;
  return records[0];
};

const deleteProduct = async (id) => {
  const rowsAffected = await productRepository.deleteProduct(id);
  return rowsAffected > 0;
};

const fetchNewestProducts = async () => {
  return await productRepository.getNewestProducts(10);
};

const fetchBestSellingProducts = async () => {
  return await productRepository.getBestSellingProducts(10);
};

const fetchRecentProducts = async (limit = 30) => {
  return await productRepository.getRecentProducts(limit);
};

const fetchDiscountedProducts = async () => {
  return await productRepository.getDiscountedProducts();
};

// Nhận 3 tham số để cập nhật đồng bộ cho cả chức năng giảm giá hàng loạt
const bulkUpdateDiscount = async (ids, discountPercent, discountQuantity) => {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw { status: 400, message: 'Danh sách sản phẩm trống' };
  }
  const pct = normalizeDiscount(discountPercent);
  const qty = parseInt(discountQuantity) || 0; // Ép kiểu số lượng về số nguyên an toàn
  
  return await productRepository.bulkUpdateDiscount(ids, pct, qty);
};

const bulkDelete = async (ids) => {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw { status: 400, message: 'Danh sách sản phẩm trống' };
  }
  return await productRepository.bulkDelete(ids);
};

module.exports = {
  fetchAllProducts,
  fetchProductById,
  searchProducts,
  fetchProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchNewestProducts,
  fetchBestSellingProducts,
  fetchRecentProducts,
  fetchDiscountedProducts,
  bulkUpdateDiscount,
  bulkDelete,
};
