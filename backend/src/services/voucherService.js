const voucherRepository = require('../repositories/voucherRepository');

// Sinh code 12 ký tự ngẫu nhiên (a-z, A-Z, 0-9) — dùng cho voucher hoàn tiền
const generateRandomCode = (length = 12) => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

// Sinh code unique — retry tối đa 5 lần phòng trường hợp đụng (xác suất cực thấp)
const generateUniqueCode = async (length = 12) => {
  for (let i = 0; i < 5; i++) {
    const code = generateRandomCode(length);
    const existing = await voucherRepository.getVoucherByCode(code);
    if (!existing) return code;
  }
  throw new Error('Không thể sinh mã voucher unique sau 5 lần thử');
};

// ─── Admin ──────────────────────────────────────────────────
const fetchAllVouchers = async () => {
  return await voucherRepository.getAllVouchers();
};

const createVoucher = async (data) => {
  if (!data.code || !data.code.trim()) {
    throw { status: 400, message: 'Mã voucher là bắt buộc' };
  }
  if (!['percent', 'fixed'].includes(data.discount_type)) {
    throw { status: 400, message: 'Loại giảm giá không hợp lệ (percent / fixed)' };
  }
  const dv = parseInt(data.discount_value);
  if (Number.isNaN(dv) || dv <= 0) {
    throw { status: 400, message: 'Giá trị giảm phải > 0' };
  }
  if (data.discount_type === 'percent' && dv > 100) {
    throw { status: 400, message: 'Voucher % không được vượt quá 100' };
  }

  const code = data.code.trim().toUpperCase();
  const existing = await voucherRepository.getVoucherByCode(code);
  if (existing) {
    throw { status: 409, message: `Mã voucher "${code}" đã tồn tại` };
  }

  return await voucherRepository.createVoucher({
    code,
    description:    data.description || '',
    discount_type:  data.discount_type,
    discount_value: dv,
    min_order:      parseInt(data.min_order) || 0,
    max_discount:   data.max_discount ? parseInt(data.max_discount) : null,
    max_uses:       data.max_uses ? parseInt(data.max_uses) : null,
    is_public:      data.is_public !== false,
    expires_at:     data.expires_at ? new Date(data.expires_at) : null,
  });
};

const deleteVoucher = async (id) => {
  const rowsAffected = await voucherRepository.deleteVoucher(id);
  return rowsAffected > 0;
};

// ─── Public / User ──────────────────────────────────────────
const fetchPublicVouchers = async () => {
  return await voucherRepository.getActivePublicVouchers();
};

const fetchUserVouchers = async (userId) => {
  return await voucherRepository.getUserVouchers(userId);
};

const claimVoucher = async (userId, voucherId) => {
  const v = await voucherRepository.getVoucherById(voucherId);
  if (!v) throw { status: 404, message: 'Không tìm thấy voucher' };
  if (!v.is_public) throw { status: 403, message: 'Voucher này không thể tự thu thập' };
  if (v.expires_at && new Date(v.expires_at) < new Date()) {
    throw { status: 400, message: 'Voucher đã hết hạn' };
  }
  if (v.max_uses != null && v.used_count >= v.max_uses) {
    throw { status: 400, message: 'Voucher đã hết lượt sử dụng' };
  }
  const claimed = await voucherRepository.claimVoucher(userId, voucherId);
  if (!claimed) {
    throw { status: 409, message: 'Bạn đã thu thập voucher này rồi' };
  }
  return claimed;
};

// Validate voucher khi checkout: kiểm tra điều kiện + tính số tiền giảm.
// subtotal = tổng tiền hàng (chưa bao gồm phí ship).
const validateAndCompute = async (userId, code, subtotal) => {
  if (!code || !code.trim()) throw { status: 400, message: 'Vui lòng nhập mã voucher' };
  const normalized = code.trim().toUpperCase();
  const uv = await voucherRepository.getUserVoucherByCode(userId, normalized);
  if (!uv) {
    throw { status: 404, message: 'Voucher không tồn tại trong ví của bạn' };
  }
  if (uv.status === 'used') {
    throw { status: 400, message: 'Voucher đã được sử dụng' };
  }
  if (uv.expires_at && new Date(uv.expires_at) < new Date()) {
    throw { status: 400, message: 'Voucher đã hết hạn' };
  }
  if (uv.max_uses != null && uv.used_count >= uv.max_uses) {
    throw { status: 400, message: 'Voucher đã hết lượt sử dụng' };
  }
  const subtotalN = parseInt(subtotal) || 0;
  if (subtotalN < (uv.min_order || 0)) {
    throw {
      status: 400,
      message: `Đơn hàng tối thiểu ${(uv.min_order || 0).toLocaleString('vi-VN')}đ để dùng voucher này`,
    };
  }

  let discount = 0;
  if (uv.discount_type === 'percent') {
    discount = Math.floor(subtotalN * uv.discount_value / 100);
    if (uv.max_discount) discount = Math.min(discount, uv.max_discount);
  } else {
    discount = uv.discount_value;
  }
  // Không được giảm quá tổng tiền hàng
  discount = Math.min(discount, subtotalN);

  return {
    code:           uv.code,
    description:    uv.description,
    discount_type:  uv.discount_type,
    discount_value: uv.discount_value,
    discount,        // số tiền VND được giảm
  };
};

// Tạo voucher hoàn tiền (12 ký tự) và gán cho user. Dùng nội bộ từ orderService.
const createRefundVoucher = async (userId, refundAmount, orderId) => {
  const code = await generateUniqueCode(12);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 90); // hết hạn 90 ngày

  const voucher = await voucherRepository.createVoucher({
    code,
    description:    `Voucher hoàn tiền cho đơn #${orderId}`,
    discount_type:  'fixed',
    discount_value: refundAmount,
    min_order:      0,
    max_discount:   null,
    max_uses:       1,
    is_public:      false,
    expires_at:     expiresAt,
  });

  await voucherRepository.grantVoucherToUser(userId, voucher.id);
  return voucher;
};

module.exports = {
  fetchAllVouchers,
  createVoucher,
  deleteVoucher,
  fetchPublicVouchers,
  fetchUserVouchers,
  claimVoucher,
  validateAndCompute,
  createRefundVoucher,
  generateRandomCode,
  generateUniqueCode,
};
