const userService = require('../services/userService');

const getProfile = async (req, res) => {
  try {
    const user = await userService.fetchUserProfile(req.user.id);
    res.json(user);
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error('❌ Lỗi getProfile:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy thông tin người dùng' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await userService.updateUserProfile(req.user.id, req.body);
    res.json(user);
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error('❌ Lỗi updateProfile:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật thông tin' });
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body || {};
    const result = await userService.changePassword(req.user.id, oldPassword, newPassword);
    res.json(result);
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    console.error('❌ Lỗi changePassword:', error);
    res.status(500).json({ message: 'Lỗi server khi đổi mật khẩu' });
  }
};

module.exports = { getProfile, updateProfile, changePassword };
