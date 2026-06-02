const express = require('express');
const router = express.Router();
const { getProducts, getProductById, searchProducts, getProductsByCategory, addProduct, updateProduct, deleteProduct, getNewestProducts, getBestSellingProducts, getRecentProducts, getDiscountedProducts, bulkUpdateDiscount, bulkDelete } = require('../controllers/productController');
const { upload } = require('../config/cloudinary');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.get('/', getProducts);
router.get('/search', searchProducts);
router.get('/filter', getProductsByCategory);
router.get('/newest', getNewestProducts);
router.get('/bestselling', getBestSellingProducts);
router.get('/recent', getRecentProducts);
router.get('/discounted', getDiscountedProducts);
// Bulk actions phải đặt TRƯỚC route '/:id' để không bị bắt nhầm
router.put('/bulk-discount', verifyToken, isAdmin, bulkUpdateDiscount);
router.post('/bulk-delete', verifyToken, isAdmin, bulkDelete);
router.get('/:id', getProductById);
router.post('/', verifyToken, isAdmin, upload.array('images', 5), addProduct);
router.put('/:id', verifyToken, isAdmin, upload.array('images', 5), updateProduct);
router.delete('/:id', verifyToken, isAdmin, deleteProduct);

module.exports = router;
