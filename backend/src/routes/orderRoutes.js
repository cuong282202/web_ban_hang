const express = require('express');
const router = express.Router();
const {
  getAdminStats, getAllOrders, updateOrderStatus,
  getMyOrders, requestRefund,
  createOrder, getOrderStatus,
  approveOrder, cancelOrder,
  getRefundRequests, approveRefund, rejectRefund,
} = require('../controllers/orderController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// ── User: tạo đơn / lịch sử / hoàn tiền ──
router.post('/',            verifyToken, createOrder);
router.get('/my-orders',    verifyToken, getMyOrders);
router.get('/:id/status',   verifyToken, getOrderStatus);
router.post('/:id/refund',  verifyToken, requestRefund);

// ── Admin: thống kê / danh sách ──
router.get('/stats',        verifyToken, isAdmin, getAdminStats);
router.get('/all',          verifyToken, isAdmin, getAllOrders);
router.put('/:id/status',   verifyToken, isAdmin, updateOrderStatus);

// ── Admin: duyệt đơn / hủy đơn ──
router.put('/:id/approve',  verifyToken, isAdmin, approveOrder);
router.put('/:id/cancel',   verifyToken, isAdmin, cancelOrder);

// ── Admin: yêu cầu hoàn tiền ──
router.get('/refunds',              verifyToken, isAdmin, getRefundRequests);
router.put('/:id/refund/approve',   verifyToken, isAdmin, approveRefund);
router.put('/:id/refund/reject',    verifyToken, isAdmin, rejectRefund);

module.exports = router;
