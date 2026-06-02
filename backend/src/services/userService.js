const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');

const fetchUserProfile = async (userId) => {
  const user = await userRepository.getUserProfile(userId);
  if (!user) throw { status: 404, message: 'Không tìm thấy người dùng' };
  return user;
};

const updateUserProfile = async (userId, data) => {
  const { name, phone, dob, address } = data;

  if (!name || !name.trim()) {
    throw { status: 400, message: 'Họ tên không được để trống' };
  }
  if (phone && !/^0\d{9}$/.test(phone.trim())) {
    throw { status: 400, message: 'Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)' };
  }

  const updated = await userRepository.updateUserProfile(userId, {
    name:    name.trim(),
    phone:   phone ? phone.trim() : null,
    dob:     dob || null,
    address: address ? address.trim() : null,
  });
  if (!updated) throw { status: 404, message: 'Không tìm thấy người dùng' };
  return updated;
};

const changePassword = async (userId, oldPassword, newPassword) => {
  if (!oldPassword || !newPassword) {
    throw { status: 400, message: 'Vui lòng nhập đầy đủ mật khẩu' };
  }
  if (newPassword.length < 6) {
    throw { status: 400, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' };
  }
  if (oldPassword === newPassword) {
    throw { status: 400, message: 'Mật khẩu mới phải khác mật khẩu hiện tại' };
  }

  const currentHash = await userRepository.getUserPasswordHash(userId);
  if (!currentHash) throw { status: 404, message: 'Không tìm thấy người dùng' };

  const isMatch = await bcrypt.compare(oldPassword, currentHash);
  if (!isMatch) throw { status: 401, message: 'Mật khẩu hiện tại không đúng' };

  const newHash = await bcrypt.hash(newPassword, 10);
  await userRepository.updatePassword(userId, newHash);

  return { message: 'Đổi mật khẩu thành công' };
};

module.exports = { fetchUserProfile, updateUserProfile, changePassword };
