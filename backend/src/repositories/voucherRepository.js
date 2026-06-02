const { sql } = require('../config/db');

const VOUCHER_FIELDS = `id, code, description, discount_type, discount_value, min_order,
  max_discount, max_uses, used_count, is_public, expires_at, created_at`;

// ─── Read ────────────────────────────────────────────────────
const getAllVouchers = async () => {
  const result = await new sql.Request().query(`
    SELECT ${VOUCHER_FIELDS} FROM Vouchers ORDER BY created_at DESC
  `);
  return result.recordset;
};

// Voucher công khai còn hiệu lực, còn lượt → hiển thị trên trang sản phẩm
const getActivePublicVouchers = async () => {
  const result = await new sql.Request().query(`
    SELECT ${VOUCHER_FIELDS} FROM Vouchers
    WHERE is_public = 1
      AND (expires_at IS NULL OR expires_at > GETDATE())
      AND (max_uses IS NULL OR used_count < max_uses)
    ORDER BY created_at DESC
  `);
  return result.recordset;
};

const getVoucherById = async (id) => {
  const result = await new sql.Request()
    .input('id', sql.Int, id)
    .query(`SELECT ${VOUCHER_FIELDS} FROM Vouchers WHERE id = @id`);
  return result.recordset[0] || null;
};

const getVoucherByCode = async (code) => {
  const result = await new sql.Request()
    .input('code', sql.VarChar(20), code)
    .query(`SELECT ${VOUCHER_FIELDS} FROM Vouchers WHERE code = @code`);
  return result.recordset[0] || null;
};

// ─── Create / Update / Delete ───────────────────────────────
const createVoucher = async (data) => {
  const result = await new sql.Request()
    .input('code',           sql.VarChar(20),  data.code)
    .input('description',    sql.NVarChar(255), data.description || '')
    .input('discount_type',  sql.VarChar(10),  data.discount_type)
    .input('discount_value', sql.Int,          data.discount_value)
    .input('min_order',      sql.Int,          data.min_order || 0)
    .input('max_discount',   sql.Int,          data.max_discount ?? null)
    .input('max_uses',       sql.Int,          data.max_uses ?? null)
    .input('is_public',      sql.Bit,          data.is_public === false ? 0 : 1)
    .input('expires_at',     sql.DateTime,     data.expires_at || null)
    .query(`INSERT INTO Vouchers (code, description, discount_type, discount_value,
              min_order, max_discount, max_uses, is_public, expires_at)
            OUTPUT INSERTED.*
            VALUES (@code, @description, @discount_type, @discount_value,
              @min_order, @max_discount, @max_uses, @is_public, @expires_at)`);
  return result.recordset[0];
};

const incrementUsedCount = async (voucherId) => {
  await new sql.Request()
    .input('id', sql.Int, voucherId)
    .query(`UPDATE Vouchers SET used_count = used_count + 1 WHERE id = @id`);
};

const deleteVoucher = async (id) => {
  // Xóa cả các bản ghi UserVouchers liên quan trước (do FK)
  await new sql.Request()
    .input('id', sql.Int, id)
    .query(`DELETE FROM UserVouchers WHERE voucher_id = @id`);
  const result = await new sql.Request()
    .input('id', sql.Int, id)
    .query(`DELETE FROM Vouchers WHERE id = @id`);
  return result.rowsAffected[0];
};

// ─── UserVouchers ────────────────────────────────────────────
// Voucher của user — kèm thông tin voucher
const getUserVouchers = async (userId) => {
  const result = await new sql.Request()
    .input('uid', sql.Int, userId)
    .query(`
      SELECT UV.id AS user_voucher_id, UV.status, UV.claimed_at, UV.used_at, UV.used_in_order_id,
             V.id, V.code, V.description, V.discount_type, V.discount_value,
             V.min_order, V.max_discount, V.expires_at, V.is_public
      FROM UserVouchers UV
      INNER JOIN Vouchers V ON V.id = UV.voucher_id
      WHERE UV.user_id = @uid
      ORDER BY UV.claimed_at DESC
    `);
  return result.recordset;
};

// Voucher cụ thể (theo code) của user — dùng khi validate ở checkout
const getUserVoucherByCode = async (userId, code) => {
  const result = await new sql.Request()
    .input('uid',  sql.Int,         userId)
    .input('code', sql.VarChar(20), code)
    .query(`
      SELECT UV.id AS user_voucher_id, UV.status, UV.used_in_order_id,
             V.id, V.code, V.description, V.discount_type, V.discount_value,
             V.min_order, V.max_discount, V.max_uses, V.used_count, V.expires_at, V.is_public
      FROM UserVouchers UV
      INNER JOIN Vouchers V ON V.id = UV.voucher_id
      WHERE UV.user_id = @uid AND V.code = @code
    `);
  return result.recordset[0] || null;
};

// User claim voucher công khai. Trả về row mới hoặc null nếu đã claim.
const claimVoucher = async (userId, voucherId) => {
  const exists = await new sql.Request()
    .input('uid', sql.Int, userId)
    .input('vid', sql.Int, voucherId)
    .query(`SELECT id FROM UserVouchers WHERE user_id = @uid AND voucher_id = @vid`);
  if (exists.recordset.length > 0) return null;

  const result = await new sql.Request()
    .input('uid', sql.Int, userId)
    .input('vid', sql.Int, voucherId)
    .query(`INSERT INTO UserVouchers (user_id, voucher_id)
            OUTPUT INSERTED.*
            VALUES (@uid, @vid)`);
  return result.recordset[0];
};

const grantVoucherToUser = async (userId, voucherId) => {
  const result = await new sql.Request()
    .input('uid', sql.Int, userId)
    .input('vid', sql.Int, voucherId)
    .query(`INSERT INTO UserVouchers (user_id, voucher_id)
            OUTPUT INSERTED.*
            VALUES (@uid, @vid)`);
  return result.recordset[0];
};

const markUserVoucherUsed = async (userVoucherId, orderId) => {
  await new sql.Request()
    .input('uvid', sql.Int, userVoucherId)
    .input('oid',  sql.Int, orderId)
    .query(`UPDATE UserVouchers
            SET status = 'used', used_at = GETDATE(), used_in_order_id = @oid
            WHERE id = @uvid`);
};

module.exports = {
  getAllVouchers,
  getActivePublicVouchers,
  getVoucherById,
  getVoucherByCode,
  createVoucher,
  incrementUsedCount,
  deleteVoucher,
  getUserVouchers,
  getUserVoucherByCode,
  claimVoucher,
  grantVoucherToUser,
  markUserVoucherUsed,
};
