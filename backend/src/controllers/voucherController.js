const voucherService = require('../services/voucherService');

const handleError = (res, error, fallbackMsg) => {
  if (error.status) return res.status(error.status).json({ message: error.message });
  console.error(`❌ ${fallbackMsg}:`, error);
  res.status(500).json({ message: fallbackMsg });
};

// ─── Public ──────────────────────────────────────────────────
const getPublicVouchers = async (req, res) => {
  try {
    res.json(await voucherService.fetchPublicVouchers());
  } catch (error) { handleError(res, error, 'Lỗi server khi lấy voucher công khai'); }
};

// ─── User ────────────────────────────────────────────────────
const getMyVouchers = async (req, res) => {
  try {
    res.json(await voucherService.fetchUserVouchers(req.user.id));
  } catch (error) { handleError(res, error, 'Lỗi server khi lấy ví voucher'); }
};

const claimVoucher = async (req, res) => {
  try {
    const claimed = await voucherService.claimVoucher(req.user.id, Number(req.params.id));
    res.json({ message: 'Đã thu thập voucher thành công', user_voucher: claimed });
  } catch (error) { handleError(res, error, 'Lỗi server khi thu thập voucher'); }
};

const validateVoucher = async (req, res) => {
  try {
    const { code, subtotal } = req.body || {};
    const result = await voucherService.validateAndCompute(req.user.id, code, subtotal);
    res.json(result);
  } catch (error) { handleError(res, error, 'Lỗi server khi kiểm tra voucher'); }
};

// ─── Admin ───────────────────────────────────────────────────
const getAllVouchers = async (req, res) => {
  try {
    res.json(await voucherService.fetchAllVouchers());
  } catch (error) { handleError(res, error, 'Lỗi server khi lấy danh sách voucher'); }
};

const createVoucher = async (req, res) => {
  try {
    const v = await voucherService.createVoucher(req.body || {});
    res.status(201).json(v);
  } catch (error) { handleError(res, error, 'Lỗi server khi tạo voucher'); }
};

const deleteVoucher = async (req, res) => {
  try {
    const ok = await voucherService.deleteVoucher(Number(req.params.id));
    if (!ok) return res.status(404).json({ message: 'Không tìm thấy voucher' });
    res.json({ message: 'Đã xóa voucher' });
  } catch (error) { handleError(res, error, 'Lỗi server khi xóa voucher'); }
};

module.exports = {
  getPublicVouchers,
  getMyVouchers,
  claimVoucher,
  validateVoucher,
  getAllVouchers,
  createVoucher,
  deleteVoucher,
};
