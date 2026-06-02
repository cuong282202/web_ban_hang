const { sql } = require('../config/db');
const orderService = require('../services/orderService');

const handleError = (res, error, fallbackMsg) => {
  if (error.status) return res.status(error.status).json({ message: error.message });
  console.error(`❌ ${fallbackMsg}:`, error);
  res.status(500).json({ message: fallbackMsg });
};

// ═══════════════════════════════════════════════════════════
//  ADMIN — Stats / List
// ═══════════════════════════════════════════════════════════
const getAdminStats = async (req, res) => {
  try {
    const revenue = await new sql.Request()
      .query("SELECT ISNULL(SUM(total_amount), 0) as total_revenue FROM Orders WHERE status = 'Completed'");
    const orders = await new sql.Request()
      .query('SELECT COUNT(*) as total_orders FROM Orders');
    const stock = await new sql.Request()
      .query('SELECT ISNULL(SUM(stock), 0) as total_stock FROM Products');

    res.json({
      total_revenue: revenue.recordset[0].total_revenue,
      total_orders: orders.recordset[0].total_orders,
      total_stock: stock.recordset[0].total_stock,
    });
  } catch (error) {
    handleError(res, error, 'Lỗi server khi lấy thống kê');
  }
};

const getAllOrders = async (req, res) => {
  try {
    const result = await new sql.Request()
      .query(`SELECT O.*, U.name as user_name
              FROM Orders O JOIN Users U ON O.user_id = U.id
              ORDER BY O.created_at DESC`);
    res.json(result.recordset);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi lấy đơn hàng');
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await new sql.Request()
      .input('id', sql.Int, id)
      .input('status', sql.NVarChar, status)
      .query(`UPDATE Orders SET status = @status WHERE id = @id;
              SELECT O.*, U.name as user_name FROM Orders O JOIN Users U ON O.user_id = U.id WHERE O.id = @id`);
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi cập nhật trạng thái');
  }
};

// ═══════════════════════════════════════════════════════════
//  USER — my-orders / refund
// ═══════════════════════════════════════════════════════════
const getMyOrders = async (req, res) => {
  try {
    const orders = await orderService.fetchMyOrders(req.user.id);
    res.json(orders);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi lấy lịch sử đơn hàng');
  }
};

const requestRefund = async (req, res) => {
  try {
    const { reason } = req.body || {};
    const order = await orderService.requestRefund(Number(req.params.id), req.user.id, reason);
    res.json(order);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi yêu cầu hoàn tiền');
  }
};

// ═══════════════════════════════════════════════════════════
//  PHẦN 1: Tạo đơn hàng (kiểm tra + trừ stock)
// ═══════════════════════════════════════════════════════════
const createOrder = async (req, res) => {
  try {
    const { items, shipping, payment_method, voucher_code } = req.body || {};
    const order = await orderService.createOrder(req.user.id, items, shipping, payment_method || 'cod', voucher_code);
    res.status(201).json(order);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi tạo đơn hàng');
  }
};

const getOrderStatus = async (req, res) => {
  try {
    const status = await orderService.getOrderStatus(Number(req.params.id), req.user.id);
    res.json(status);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi lấy trạng thái đơn');
  }
};

// ═══════════════════════════════════════════════════════════
//  PHẦN 2: Admin duyệt / hủy đơn
// ═══════════════════════════════════════════════════════════
const approveOrder = async (req, res) => {
  try {
    const order = await orderService.approveOrder(Number(req.params.id));
    res.json(order);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi duyệt đơn');
  }
};

const cancelOrder = async (req, res) => {
  try {
    const order = await orderService.cancelOrder(Number(req.params.id));
    res.json(order);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi hủy đơn');
  }
};

// ═══════════════════════════════════════════════════════════
//  PHẦN 3: Admin xử lý yêu cầu hoàn tiền
// ═══════════════════════════════════════════════════════════
const getRefundRequests = async (req, res) => {
  try {
    const orders = await orderService.fetchRefundRequests();
    res.json(orders);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi lấy danh sách hoàn tiền');
  }
};

const approveRefund = async (req, res) => {
  try {
    const order = await orderService.approveRefund(Number(req.params.id));
    res.json(order);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi duyệt hoàn tiền');
  }
};

const rejectRefund = async (req, res) => {
  try {
    const order = await orderService.rejectRefund(Number(req.params.id));
    res.json(order);
  } catch (error) {
    handleError(res, error, 'Lỗi server khi từ chối hoàn tiền');
  }
};

module.exports = {
  getAdminStats,
  getAllOrders,
  updateOrderStatus,
  getMyOrders,
  requestRefund,
  createOrder,
  getOrderStatus,
  approveOrder,
  cancelOrder,
  getRefundRequests,
  approveRefund,
  rejectRefund,
};
