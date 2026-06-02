const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { sql } = require('../config/db');
const { JWT_SECRET } = require('../middleware/authMiddleware');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

const verifyGoogleIdToken = async (credential) => {
  if (!GOOGLE_CLIENT_ID) {
    throw { status: 500, message: 'Server chưa cấu hình GOOGLE_CLIENT_ID' };
  }
  if (!credential) {
    throw { status: 400, message: 'Thiếu Google credential' };
  }

  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.email_verified) {
    throw { status: 401, message: 'Email Google chưa được xác thực' };
  }
  return {
    email: payload.email,
    name: payload.name || payload.email.split('@')[0],
  };
};

const findOrCreateUser = async ({ email, name }) => {
  const found = await new sql.Request()
    .input('email', sql.NVarChar, email)
    .query('SELECT id, name, email, role FROM Users WHERE email = @email');

  if (found.recordset.length > 0) {
    return found.recordset[0];
  }

  // Tạo user mới — sinh mật khẩu ngẫu nhiên (user không dùng trực tiếp)
  const randomPwd = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
  const hashed = await bcrypt.hash(randomPwd, 10);

  const inserted = await new sql.Request()
    .input('name',     sql.NVarChar, name)
    .input('email',    sql.NVarChar, email)
    .input('password', sql.NVarChar, hashed)
    .input('role',     sql.NVarChar, 'user')
    .query(`INSERT INTO Users (name, email, password, role)
            OUTPUT INSERTED.id, INSERTED.name, INSERTED.email, INSERTED.role
            VALUES (@name, @email, @password, @role)`);

  return inserted.recordset[0];
};

const loginWithGoogle = async (credential) => {
  const profile = await verifyGoogleIdToken(credential);
  const user = await findOrCreateUser(profile);
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  return { user, token };
};

module.exports = { loginWithGoogle };
