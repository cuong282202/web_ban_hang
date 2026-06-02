const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sql } = require('../config/db');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const authService = require('../services/authService');
const googleAuthService = require('../services/googleAuthService');

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    // Check email exists
    const exists = await new sql.Request()
      .input('email', sql.NVarChar, email)
      .query('SELECT id FROM Users WHERE email = @email');
    if (exists.recordset.length > 0) {
      return res.status(409).json({ message: 'Email đã được đăng ký' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await new sql.Request()
      .input('name', sql.NVarChar, name)
      .input('email', sql.NVarChar, email)
      .input('password', sql.NVarChar, hashedPassword)
      .input('role', sql.NVarChar, 'user')
      .query(`INSERT INTO Users (name, email, password, role)
              OUTPUT INSERTED.id, INSERTED.name, INSERTED.email, INSERTED.role
              VALUES (@name, @email, @password, @role)`);

    const user = result.recordset[0];
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ user, token });
  } catch (error) {
    console.error('❌ Lỗi register:', error);
    res.status(500).json({ message: 'Lỗi server khi đăng ký' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu' });
    }

    const result = await new sql.Request()
      .input('email', sql.NVarChar, email)
      .query('SELECT * FROM Users WHERE email = @email');
    if (result.recordset.length === 0) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    const user = result.recordset[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (error) {
    console.error('❌ Lỗi login:', error);
    res.status(500).json({ message: 'Lỗi server khi đăng nhập' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};
    const result = await authService.resetPassword(email);
    res.json(result);
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error('❌ Lỗi forgotPassword:', error);
    res.status(500).json({ message: 'Lỗi server khi đặt lại mật khẩu. Vui lòng thử lại sau.' });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body || {};
    const result = await googleAuthService.loginWithGoogle(credential);
    res.json(result);
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error('❌ Lỗi googleLogin:', error);
    res.status(500).json({ message: 'Đăng nhập Google thất bại' });
  }
};

module.exports = { register, login, forgotPassword, googleLogin };
