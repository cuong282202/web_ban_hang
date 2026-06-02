const express = require('express');
const router = express.Router();
const { initCheckout, sepayIpn, verifyAndConfirm } = require('../controllers/paymentController');
const { verifyToken } = require('../middleware/authMiddleware');

// User: khởi tạo phiên thanh toán SePay cho đơn hàng của mình
router.post('/init/:orderId', verifyToken, initCheckout);

// User: gọi từ trang success — verify với SePay API + mark Paid nếu IPN chưa kịp tới
router.post('/verify/:orderId', verifyToken, verifyAndConfirm);

// SePay → backend (server-to-server). KHÔNG cần auth user — verify bằng X-Secret-Key
router.post('/sepay-ipn', sepayIpn);

module.exports = router;
