const { SePayPgClient } = require('sepay-pg-node');
const orderService = require('../services/orderService');
const orderRepository = require('../repositories/orderRepository');

const SEPAY_MERCHANT_ID = process.env.SEPAY_MERCHANT_ID || '';
const SEPAY_SECRET_KEY  = process.env.SEPAY_SECRET_KEY  || '';
const SEPAY_ENV         = process.env.SEPAY_ENV         || 'sandbox';
const SEPAY_IPN_SECRET  = process.env.SEPAY_IPN_SECRET  || '';
const FRONTEND_URL      = process.env.FRONTEND_URL      || 'http://localhost:5173';

let client = null;
const getClient = () => {
  if (!client) {
    if (!SEPAY_MERCHANT_ID || !SEPAY_SECRET_KEY) {
      throw { status: 500, message: 'SePay chưa được cấu hình (thiếu MERCHANT_ID/SECRET_KEY)' };
    }
    client = new SePayPgClient({
      env: SEPAY_ENV,
      merchant_id: SEPAY_MERCHANT_ID,
      secret_key: SEPAY_SECRET_KEY,
    });
  }
  return client;
};

const handleError = (res, error, fallbackMsg) => {
  if (error.status) return res.status(error.status).json({ message: error.message });
  console.error(`❌ ${fallbackMsg}:`, error);
  res.status(500).json({ message: fallbackMsg });
};

/**
 * Khởi tạo phiên thanh toán SePay cho 1 đơn hàng đã tồn tại.
 * Trả về { fields, action_url } để frontend build form HTML và POST sang SePay.
 *
 * Yêu cầu: đơn phải thuộc user đang đăng nhập, payment_method='bank', payment_status='Unpaid'.
 */
const initCheckout = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);
    const order = await orderRepository.getOrderById(orderId, req.user.id);
    if (!order) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }
    if (order.payment_method !== 'bank') {
      return res.status(400).json({ message: 'Đơn này không phải thanh toán chuyển khoản' });
    }
    if (order.payment_status === 'Paid') {
      return res.status(400).json({ message: 'Đơn này đã được thanh toán' });
    }

    const invoiceNumber = `DH${order.id}`;
    // Lưu invoice number vào transfer_code để truy ngược nếu cần
    if (!order.transfer_code) {
      await orderRepository.setTransferCode(order.id, invoiceNumber);
    }

    const c = getClient();
    const fields = c.checkout.initOneTimePaymentFields({
      operation: 'PURCHASE',
      payment_method: 'NAPAS_BANK_TRANSFER',
      order_invoice_number: invoiceNumber,
      order_amount: order.total_amount,
      currency: 'VND',
      order_description: `Thanh toan don hang ${invoiceNumber}`,
      success_url: `${FRONTEND_URL}/payment/success?order=${order.id}`,
      error_url:   `${FRONTEND_URL}/payment/error?order=${order.id}`,
      cancel_url:  `${FRONTEND_URL}/payment/cancel?order=${order.id}`,
    });
    const actionUrl = c.checkout.initCheckoutUrl();

    res.json({ fields, action_url: actionUrl });
  } catch (error) {
    handleError(res, error, 'Lỗi server khi khởi tạo thanh toán');
  }
};

/**
 * IPN webhook — SePay gọi server-to-server khi giao dịch hoàn tất.
 * Headers: X-Secret-Key (verify nếu đã cấu hình SEPAY_IPN_SECRET)
 * Body: { timestamp, notification_type, order: {...}, transaction: {...}, customer }
 *
 * notification_type: 'ORDER_PAID' | 'TRANSACTION_VOID'
 */
const sepayIpn = async (req, res) => {
  try {
    // 1. Verify X-Secret-Key
    if (SEPAY_IPN_SECRET) {
      const provided = req.get('X-Secret-Key') || '';
      if (provided !== SEPAY_IPN_SECRET) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
    }

    const { notification_type, order, transaction } = req.body || {};

    // Chỉ xử lý ORDER_PAID — các loại khác (TRANSACTION_VOID...) ack 200
    if (notification_type !== 'ORDER_PAID') {
      return res.json({ success: true, ignored: notification_type || 'unknown' });
    }

    const invoiceNumber = order?.invoice_number || order?.order_invoice_number;
    if (!invoiceNumber) {
      console.warn('⚠️  IPN ORDER_PAID thiếu invoice_number:', req.body);
      return res.json({ success: false, message: 'Missing invoice_number' });
    }

    // Trích orderId từ format "DH<id>"
    const match = String(invoiceNumber).match(/DH(\d+)/i);
    const orderId = match ? Number(match[1]) : Number(invoiceNumber);
    if (!orderId) {
      console.warn('⚠️  IPN ORDER_PAID không parse được orderId:', invoiceNumber);
      return res.json({ success: false, message: 'Invalid invoice_number' });
    }

    const amount = Number(transaction?.amount || order?.amount || 0);
    const result = await orderService.confirmPayment({ orderId, amount });
    return res.json({ success: true, orderId, alreadyPaid: !!result.alreadyPaid });
  } catch (error) {
    if (error.status) {
      // Lỗi business — trả 200 để SePay không retry vô hạn, log để admin xem
      console.warn('⚠️  IPN business error:', error.message, req.body);
      return res.json({ success: false, message: error.message });
    }
    handleError(res, error, 'Lỗi server khi xử lý IPN SePay');
  }
};

/**
 * Verify-and-confirm — gọi từ trang success của frontend.
 * Hỏi SePay API "đơn này đã thanh toán chưa" rồi mark Paid nếu đã. Idempotent với IPN.
 *
 * Mục đích: đảm bảo email luôn được gửi NGAY khi user về trang success,
 * kể cả khi IPN bị chậm/fail (vd ngrok die, network glitch, IPN chưa cấu hình).
 */
const verifyAndConfirm = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);
    const order = await orderRepository.getOrderById(orderId, req.user.id);
    if (!order) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }
    // Nếu đã Paid (IPN đã chạy) → trả về luôn
    if (order.payment_status === 'Paid') {
      return res.json({ ok: true, alreadyPaid: true });
    }
    if (order.payment_method !== 'bank') {
      return res.status(400).json({ message: 'Đơn này không phải thanh toán chuyển khoản' });
    }

    const invoiceNumber = order.transfer_code || `DH${order.id}`;
    let sepayOrder = null;
    try {
      const c = getClient();
      const response = await c.order.retrieve(invoiceNumber);
      sepayOrder = response?.data || response;
    } catch (err) {
      console.warn('⚠️  Không tra cứu được đơn ở SePay:', err?.message || err);
      return res.json({ ok: false, message: 'Chưa tra cứu được trạng thái', payment_status: order.payment_status });
    }

    // Tìm trạng thái paid trong response — SePay có thể đặt ở vài field khác nhau
    const statusFields = [
      sepayOrder?.order?.status,
      sepayOrder?.order?.payment_status,
      sepayOrder?.data?.order?.status,
      sepayOrder?.data?.status,
      sepayOrder?.status,
    ].filter(Boolean).map((s) => String(s).toUpperCase());

    const isPaidAtSepay = statusFields.some((s) => s === 'PAID' || s === 'COMPLETED' || s === 'SUCCESS');
    if (!isPaidAtSepay) {
      return res.json({ ok: true, alreadyPaid: false, payment_status: order.payment_status, sepay_status: statusFields[0] || null });
    }

    // SePay xác nhận đã thanh toán → mark Paid + gửi email (idempotent)
    const result = await orderService.confirmPayment({ orderId: order.id });
    return res.json({ ok: true, alreadyPaid: !!result.alreadyPaid, payment_status: 'Paid' });
  } catch (error) {
    handleError(res, error, 'Lỗi server khi verify thanh toán');
  }
};

module.exports = { initCheckout, sepayIpn, verifyAndConfirm };
