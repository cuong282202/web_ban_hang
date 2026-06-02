const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const emailService = require('./emailService');

const generateRandomPassword = () => Math.random().toString(36).slice(-8);

const resetPassword = async (email) => {
  if (!email || !email.trim()) {
    throw { status: 400, message: 'Vui lòng nhập email' };
  }

  const user = await userRepository.getUserByEmail(email.trim());
  if (!user) {
    throw { status: 404, message: 'Email không tồn tại trong hệ thống' };
  }

  const newPassword = generateRandomPassword();
  const hashed = await bcrypt.hash(newPassword, 10);

  await userRepository.updatePassword(user.id, hashed);
  await emailService.sendPasswordResetEmail(user.email, newPassword, user.name);

  return { message: 'Mật khẩu mới đã được gửi tới email của bạn' };
};

module.exports = { resetPassword };
