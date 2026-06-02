const orderRepository = require('../repositories/orderRepository');
const userRepository = require('../repositories/userRepository');
const voucherRepository = require('../repositories/voucherRepository');
const voucherService = require('./voucherService');
const emailService = require('./emailService');

// Gửi email xác nhận đơn hàng (fire-and-forget). Tách ra để dùng được cả từ
// luồng COD (gọi sau khi tạo đơn) và webhook (gọi sau khi đánh dấu Paid).
const sendOrderEmail = async (order, items, shipping) => {
  try {
    let recipientEmail = shipping?.email;
    let recipientName  = shipping?.name;
    if (!recipientEmail) {
      const user = await userRepository.getUserProfile(order.user_id);
      recipientEmail = user?.email;
      recipientName  = recipientName || user?.name;
    }
    if (recipientEmail) {
      emailService.sendOrderConfirmation(recipientEmail, {
        id:            order.id,
        total_amount:  order.total_amount,
        customer_name: recipientName,
        items,
      });
    }
  } catch (err) {
    console.error('❌ Lỗi chuẩn bị email xác nhận:', err.message);
  }
};

// ═══════════════════════════════════════════════════════════
//  USER: Lịch sử & yêu cầu hoàn tiền
// ═══════════════════════════════════════════════════════════
const fetchMyOrders = async (userId) => {
  const orders = await orderRepository.getOrdersByUserId(userId);
  const withItems = await Promise.all(
    orders.map(async (o) => ({
      ...o,
      items: await orderRepository.getOrderItems(o.id),
    }))
  );
  return withItems;
};

const requestRefund = async (orderId, userId, reason) => {
  const order = await orderRepository.getOrderById(orderId, userId);
  if (!order) throw { status: 404, message: 'Không tìm thấy đơn hàng' };
  if (order.status !== 'Completed') {
    throw { status: 400, message: 'Chỉ đơn hàng đã hoàn tất (Completed) mới được yêu cầu hoàn tiền' };
  }
  const updated = await orderRepository.createRefundRequest(orderId, reason);
  return updated;
};

// ═══════════════════════════════════════════════════════════
//  PHẦN 1: KHO HÀNG (Inventory Logic)
// ═══════════════════════════════════════════════════════════

/**
 * Tạo đơn hàng mới — kiểm tra tồn kho từng sản phẩm rồi mới trừ Stock.
 * @param {number} userId
 * @param {Array} items - [{ product_id, product_name, product_image, price, quantity, size, color }]
 * @param {Object} shipping
 * @param {string} paymentMethod - 'cod' | 'bank'
 */
const createOrder = async (userId, items, shipping = {}, paymentMethod = 'cod', voucherCode = null) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw { status: 400, message: 'Đơn hàng không có sản phẩm' };
  }
  if (!['cod', 'bank'].includes(paymentMethod)) {
    throw { status: 400, message: 'Phương thức thanh toán không hợp lệ' };
  }

  // Bước 1: kiểm tra tồn kho TẤT CẢ sản phẩm trước khi commit
  for (const item of items) {
    if (!item.product_id || !item.quantity || item.quantity <= 0) {
      throw { status: 400, message: 'Dữ liệu sản phẩm không hợp lệ' };
    }
    const product = await orderRepository.getProductStock(item.product_id);
    if (!product) {
      throw { status: 404, message: `Không tìm thấy sản phẩm #${item.product_id}` };
    }
    if (product.stock < item.quantity) {
      throw {
        status: 400,
        message: `Hết hàng: "${product.name}" chỉ còn ${product.stock} sản phẩm (yêu cầu ${item.quantity})`,
      };
    }
  }

  // Bước 2: trừ stock atomically — nếu race condition khiến 1 sản phẩm bị "cướp" thì rollback
  const decremented = [];
  try {
    for (const item of items) {
      const affected = await orderRepository.decrementStock(item.product_id, item.quantity);
      if (affected === 0) {
        throw { status: 400, message: `Hết hàng: sản phẩm #${item.product_id} vừa bị mua hết` };
      }
      decremented.push(item);
    }
  } catch (err) {
    // Rollback các sản phẩm đã trừ
    for (const item of decremented) {
      await orderRepository.incrementStock(item.product_id, item.quantity);
    }
    throw err;
  }

  // Bước 3a: tính tiền + áp voucher (nếu có)
  const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
  let discount = 0;
  let appliedCode = null;
  let userVoucherIdToMark = null;
  if (voucherCode && voucherCode.trim()) {
    // validateAndCompute đã kiểm tra: thuộc user, chưa dùng, chưa hết hạn, đủ min_order
    const v = await voucherService.validateAndCompute(userId, voucherCode, subtotal);
    discount = v.discount;
    appliedCode = v.code;
    // Lấy lại UV để mark used sau khi đơn được tạo thành công
    const uv = await voucherRepository.getUserVoucherByCode(userId, appliedCode);
    userVoucherIdToMark = uv?.user_voucher_id || null;
  }
  const totalAmount = Math.max(0, subtotal - discount);

  // Bước 3b: tạo Order + OrderItems
  const initialStatus = paymentMethod === 'bank' ? 'Awaiting_Payment' : 'Pending';
  const order = await orderRepository.createOrder(userId, totalAmount, initialStatus, paymentMethod, appliedCode, discount);
  for (const item of items) {
    await orderRepository.createOrderItem(order.id, item);
  }

  // Bước 3c: đánh dấu voucher đã dùng + tăng counter
  if (userVoucherIdToMark) {
    await voucherRepository.markUserVoucherUsed(userVoucherIdToMark, order.id);
    const v = await voucherRepository.getVoucherByCode(appliedCode);
    if (v) await voucherRepository.incrementUsedCount(v.id);
  }

  // Bước 4a: nếu là chuyển khoản qua SePay Gateway, đơn ở trạng thái Awaiting_Payment.
  // Frontend sẽ gọi /api/payment/init/:id để lấy form fields → POST sang SePay.
  // Email xác nhận sẽ gửi khi nhận được IPN báo ORDER_PAID.
  if (paymentMethod === 'bank') {
    return { ...order, items, requires_payment: true };
  }

  // Bước 4b: COD — gửi email xác nhận luôn (fire-and-forget)
  sendOrderEmail(order, items, shipping);

  return { ...order, items };
};

/**
 * Xác nhận đơn hàng đã được thanh toán qua SePay Gateway. Gọi từ IPN handler.
 * Idempotent: chỉ gửi email lần đầu (markOrderPaid trả về 0 nếu đã Paid trước đó).
 *
 * @param {Object} args
 * @param {number} args.orderId  - ID đơn hàng
 * @param {number} [args.amount] - Số tiền SePay confirm — verify khớp total_amount
 * @returns {{ ok: boolean, alreadyPaid?: boolean, order?: Object }}
 */
const confirmPayment = async ({ orderId, amount }) => {
  const order = await orderRepository.getOrderByIdAdmin(orderId);
  if (!order) {
    throw { status: 404, message: 'Không tìm thấy đơn hàng' };
  }
  if (order.payment_method !== 'bank') {
    throw { status: 400, message: 'Đơn này không phải thanh toán chuyển khoản' };
  }
  if (typeof amount === 'number' && amount < order.total_amount) {
    throw { status: 400, message: `Số tiền không khớp (cần ${order.total_amount}, nhận ${amount})` };
  }

  const affected = await orderRepository.markOrderPaid(order.id);
  if (affected === 0) {
    return { ok: true, alreadyPaid: true, order };
  }

  // Lần đầu đánh dấu Paid → gửi email xác nhận
  const items = await orderRepository.getOrderItems(order.id);
  sendOrderEmail({ ...order, status: 'Pending' }, items, {});

  const updated = await orderRepository.getOrderByIdAdmin(order.id);
  return { ok: true, alreadyPaid: false, order: updated };
};

/**
 * Lấy trạng thái rút gọn của 1 đơn — dùng cho frontend poll trong lúc chờ chuyển khoản.
 */
const getOrderStatus = async (orderId, userId) => {
  const order = await orderRepository.getOrderById(orderId, userId);
  if (!order) throw { status: 404, message: 'Không tìm thấy đơn hàng' };
  return {
    id:             order.id,
    status:         order.status,
    payment_status: order.payment_status,
    payment_method: order.payment_method,
    paid_at:        order.paid_at,
  };
};

/**
 * Cộng lại số lượng từng sản phẩm trong đơn vào kho.
 */
const restockItems = async (orderId) => {
  const items = await orderRepository.getOrderItems(orderId);
  for (const item of items) {
    await orderRepository.incrementStock(item.product_id, item.quantity);
  }
  return items.length;
};

// ═══════════════════════════════════════════════════════════
//  PHẦN 2: DUYỆT ĐƠN (Admin Approval)
// ═══════════════════════════════════════════════════════════

const approveOrder = async (orderId) => {
  const order = await orderRepository.getOrderByIdAdmin(orderId);
  if (!order) throw { status: 404, message: 'Không tìm thấy đơn hàng' };
  if (order.status !== 'Pending') {
    throw { status: 400, message: `Chỉ đơn 'Pending' mới được duyệt (hiện tại: ${order.status})` };
  }
  return await orderRepository.updateOrderStatus(orderId, 'Confirmed');
};

const cancelOrder = async (orderId) => {
  const order = await orderRepository.getOrderByIdAdmin(orderId);
  if (!order) throw { status: 404, message: 'Không tìm thấy đơn hàng' };

  // Chỉ những trạng thái còn "giữ stock" mới được hủy + restock.
  // Awaiting_Payment cũng đã trừ stock từ trước (xem createOrder) — cần hoàn lại.
  const cancellable = ['Awaiting_Payment', 'Pending', 'Confirmed'];
  if (!cancellable.includes(order.status)) {
    throw { status: 400, message: `Không thể hủy đơn ở trạng thái '${order.status}'` };
  }

  await orderRepository.updateOrderStatus(orderId, 'Cancelled');
  await restockItems(orderId);
  return await orderRepository.getOrderByIdAdmin(orderId);
};

// ═══════════════════════════════════════════════════════════
//  PHẦN 3: HOÀN TIỀN (Refund - Admin)
// ═══════════════════════════════════════════════════════════

const fetchRefundRequests = async () => {
  const orders = await orderRepository.getOrdersByStatus('Refund_Pending');
  const withItems = await Promise.all(
    orders.map(async (o) => ({ ...o, items: await orderRepository.getOrderItems(o.id) }))
  );
  return withItems;
};

const approveRefund = async (orderId) => {
  const order = await orderRepository.getOrderByIdAdmin(orderId);
  if (!order) throw { status: 404, message: 'Không tìm thấy đơn hàng' };
  if (order.status !== 'Refund_Pending') {
    throw { status: 400, message: `Đơn không ở trạng thái chờ hoàn tiền (hiện tại: ${order.status})` };
  }

  await orderRepository.updateOrderStatus(orderId, 'Refunded');
  // Khách trả hàng → nhập kho lại
  await restockItems(orderId);

  // Sinh voucher hoàn tiền 12 ký tự + gán cho user + gửi email (fire-and-forget)
  try {
    const refundAmount = order.total_amount;
    const voucher = await voucherService.createRefundVoucher(order.user_id, refundAmount, orderId);

    // Gửi email — ưu tiên email từ order join, fallback truy vấn user
    let recipientEmail = order.user_email;
    let recipientName  = order.user_name;
    if (!recipientEmail) {
      const user = await userRepository.getUserProfile(order.user_id);
      recipientEmail = user?.email;
      recipientName  = recipientName || user?.name;
    }
    if (recipientEmail) {
      emailService.sendRefundVoucherEmail(recipientEmail, {
        customerName:  recipientName,
        orderId,
        refundAmount,
        voucherCode:   voucher.code,
        expiresAt:     voucher.expires_at,
      });
    }
  } catch (err) {
    // Không làm sập luồng duyệt nếu email/voucher lỗi
    console.error('❌ Lỗi tạo voucher hoàn tiền hoặc gửi email:', err.message);
  }

  return await orderRepository.getOrderByIdAdmin(orderId);
};

const rejectRefund = async (orderId) => {
  const order = await orderRepository.getOrderByIdAdmin(orderId);
  if (!order) throw { status: 404, message: 'Không tìm thấy đơn hàng' };
  if (order.status !== 'Refund_Pending') {
    throw { status: 400, message: `Đơn không ở trạng thái chờ hoàn tiền (hiện tại: ${order.status})` };
  }
  // Quay về Completed — không đụng stock
  return await orderRepository.updateOrderStatus(orderId, 'Completed');
};

module.exports = {
  fetchMyOrders,
  requestRefund,
  createOrder,
  confirmPayment,
  getOrderStatus,
  restockItems,
  approveOrder,
  cancelOrder,
  fetchRefundRequests,
  approveRefund,
  rejectRefund,
};
