const { sql } = require('../config/db');

const ORDER_FIELDS = `id, user_id, total_amount, status, refund_reason,
  payment_method, payment_status, transfer_code, paid_at, created_at,
  voucher_code, discount_amount`;

// ─── Read ────────────────────────────────────────────────────
const getOrdersByUserId = async (userId) => {
  const result = await new sql.Request()
    .input('uid', sql.Int, userId)
    .query(`SELECT ${ORDER_FIELDS}
            FROM Orders WHERE user_id = @uid
            ORDER BY created_at DESC`);
  return result.recordset;
};

const getOrderItems = async (orderId) => {
  const result = await new sql.Request()
    .input('oid', sql.Int, orderId)
    .query(`SELECT id, order_id, product_id, product_name, product_image, price, quantity, size, color
            FROM OrderItems WHERE order_id = @oid`);
  return result.recordset;
};

const getOrderById = async (orderId, userId) => {
  const result = await new sql.Request()
    .input('oid', sql.Int, orderId)
    .input('uid', sql.Int, userId)
    .query(`SELECT ${ORDER_FIELDS}
            FROM Orders WHERE id = @oid AND user_id = @uid`);
  return result.recordset[0] || null;
};

const getOrderByIdAdmin = async (orderId) => {
  const result = await new sql.Request()
    .input('oid', sql.Int, orderId)
    .query(`SELECT O.id, O.user_id, O.total_amount, O.status, O.refund_reason,
                   O.payment_method, O.payment_status, O.transfer_code, O.paid_at, O.created_at,
                   O.voucher_code, O.discount_amount,
                   U.name as user_name, U.email as user_email
            FROM Orders O JOIN Users U ON O.user_id = U.id
            WHERE O.id = @oid`);
  return result.recordset[0] || null;
};

const getOrderByTransferCode = async (transferCode) => {
  const result = await new sql.Request()
    .input('code', sql.VarChar(30), transferCode)
    .query(`SELECT ${ORDER_FIELDS}
            FROM Orders WHERE transfer_code = @code`);
  return result.recordset[0] || null;
};

const getOrdersByStatus = async (status) => {
  const result = await new sql.Request()
    .input('status', sql.NVarChar, status)
    .query(`SELECT O.id, O.user_id, O.total_amount, O.status, O.refund_reason,
                   O.payment_method, O.payment_status, O.transfer_code, O.paid_at, O.created_at,
                   O.voucher_code, O.discount_amount,
                   U.name as user_name, U.email as user_email
            FROM Orders O JOIN Users U ON O.user_id = U.id
            WHERE O.status = @status
            ORDER BY O.created_at DESC`);
  return result.recordset;
};

// ─── Create ──────────────────────────────────────────────────
const createOrder = async (userId, totalAmount, status = 'Pending', paymentMethod = 'cod', voucherCode = null, discountAmount = 0) => {
  const paymentStatus = 'Unpaid';
  const result = await new sql.Request()
    .input('uid',    sql.Int,         userId)
    .input('total',  sql.Int,         totalAmount)
    .input('status', sql.NVarChar,    status)
    .input('pm',     sql.NVarChar(20), paymentMethod)
    .input('ps',     sql.NVarChar(20), paymentStatus)
    .input('vcode',  sql.VarChar(20), voucherCode)
    .input('disc',   sql.Int,         discountAmount || 0)
    .query(`INSERT INTO Orders (user_id, total_amount, status, payment_method, payment_status, voucher_code, discount_amount)
            OUTPUT INSERTED.id, INSERTED.user_id, INSERTED.total_amount, INSERTED.status,
                   INSERTED.refund_reason, INSERTED.payment_method, INSERTED.payment_status,
                   INSERTED.transfer_code, INSERTED.paid_at, INSERTED.created_at,
                   INSERTED.voucher_code, INSERTED.discount_amount
            VALUES (@uid, @total, @status, @pm, @ps, @vcode, @disc)`);
  return result.recordset[0];
};

const setTransferCode = async (orderId, code) => {
  await new sql.Request()
    .input('oid',  sql.Int,         orderId)
    .input('code', sql.VarChar(30), code)
    .query(`UPDATE Orders SET transfer_code = @code WHERE id = @oid`);
};

// Đánh dấu đã thanh toán — idempotent. Chỉ cập nhật khi đang Unpaid (tránh gửi email trùng).
// Trả về 1 nếu vừa được đánh dấu Paid lần đầu, 0 nếu đã Paid trước đó hoặc không khớp điều kiện.
const markOrderPaid = async (orderId) => {
  const result = await new sql.Request()
    .input('oid', sql.Int, orderId)
    .query(`UPDATE Orders
            SET payment_status = 'Paid', paid_at = GETDATE(),
                status = CASE WHEN status = 'Awaiting_Payment' THEN 'Pending' ELSE status END
            WHERE id = @oid AND payment_status = 'Unpaid'`);
  return result.rowsAffected[0];
};

const createOrderItem = async (orderId, item) => {
  await new sql.Request()
    .input('oid',   sql.Int,             orderId)
    .input('pid',   sql.Int,             item.product_id)
    .input('pname', sql.NVarChar(200),   item.product_name)
    .input('pimg',  sql.VarChar(sql.MAX), item.product_image || '')
    .input('price', sql.Int,             item.price)
    .input('qty',   sql.Int,             item.quantity)
    .input('size',  sql.VarChar(10),     item.size || null)
    .input('color', sql.NVarChar(50),    item.color || null)
    .query(`INSERT INTO OrderItems (order_id, product_id, product_name, product_image, price, quantity, size, color)
            VALUES (@oid, @pid, @pname, @pimg, @price, @qty, @size, @color)`);
};

// ─── Stock — atomic operations ───────────────────────────────
const getProductStock = async (productId) => {
  const result = await new sql.Request()
    .input('pid', sql.Int, productId)
    .query('SELECT id, name, stock FROM Products WHERE id = @pid');
  return result.recordset[0] || null;
};

// Atomic decrement — chỉ trừ nếu stock đủ. Trả về số dòng bị ảnh hưởng (1 = OK, 0 = hết hàng)
const decrementStock = async (productId, quantity) => {
  const result = await new sql.Request()
    .input('pid', sql.Int, productId)
    .input('qty', sql.Int, quantity)
    .query(`
      UPDATE Products 
      SET 
        stock = stock - @qty,
        -- Kịch bản trừ suất giảm giá thông minh:
        discount_quantity = CASE 
          -- Nếu sản phẩm đang giảm giá (discount_percent > 0)
          WHEN discount_percent > 0 THEN 
            CASE 
              -- Trừ xong vẫn còn hoặc bằng 0 thì trừ bình thường
              WHEN discount_quantity - @qty >= 0 THEN discount_quantity - @qty
              -- Trừ xong bị âm thì đưa về 0 (hết suất)
              ELSE 0 
            END
          -- Nếu không giảm giá thì giữ nguyên
          ELSE discount_quantity 
        END
      WHERE id = @pid AND stock >= @qty
    `);
  return result.rowsAffected[0];
};

const incrementStock = async (productId, quantity) => {
  await new sql.Request()
    .input('pid', sql.Int, productId)
    .input('qty', sql.Int, quantity)
    .query('UPDATE Products SET stock = stock + @qty WHERE id = @pid');
};

// ─── Status mutations ────────────────────────────────────────
const updateOrderStatus = async (orderId, status) => {
  const result = await new sql.Request()
    .input('oid',    sql.Int,      orderId)
    .input('status', sql.NVarChar, status)
    .query(`UPDATE Orders SET status = @status WHERE id = @oid;
            SELECT O.id, O.user_id, O.total_amount, O.status, O.refund_reason,
                   O.payment_method, O.payment_status, O.transfer_code, O.paid_at, O.created_at,
                   O.voucher_code, O.discount_amount,
                   U.name as user_name, U.email as user_email
            FROM Orders O JOIN Users U ON O.user_id = U.id
            WHERE O.id = @oid`);
  return result.recordset[0] || null;
};

// User yêu cầu hoàn tiền — chuyển 'Completed' → 'Refund_Pending', lưu lý do
const createRefundRequest = async (orderId, reason) => {
  const result = await new sql.Request()
    .input('oid',    sql.Int,           orderId)
    .input('reason', sql.NVarChar(500), reason || null)
    .query(`UPDATE Orders
            SET status = 'Refund_Pending', refund_reason = @reason
            WHERE id = @oid AND status = 'Completed';
            SELECT id, user_id, total_amount, status, refund_reason, created_at
            FROM Orders WHERE id = @oid`);
  return result.recordset[0] || null;
};

module.exports = {
  getOrdersByUserId,
  getOrderItems,
  getOrderById,
  getOrderByIdAdmin,
  getOrderByTransferCode,
  getOrdersByStatus,
  createOrder,
  createOrderItem,
  setTransferCode,
  markOrderPaid,
  getProductStock,
  decrementStock,
  incrementStock,
  updateOrderStatus,
  createRefundRequest,
};
