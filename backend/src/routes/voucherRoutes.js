const express = require('express');
const router = express.Router();
const {
  getPublicVouchers, getMyVouchers, claimVoucher, validateVoucher,
  getAllVouchers, createVoucher, deleteVoucher,
} = require('../controllers/voucherController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Public
router.get('/public',           getPublicVouchers);

// User (cần đăng nhập)
router.get('/my',               verifyToken, getMyVouchers);
router.post('/:id/claim',       verifyToken, claimVoucher);
router.post('/validate',        verifyToken, validateVoucher);

// Admin
router.get('/',                 verifyToken, isAdmin, getAllVouchers);
router.post('/',                verifyToken, isAdmin, createVoucher);
router.delete('/:id',           verifyToken, isAdmin, deleteVoucher);

module.exports = router;
