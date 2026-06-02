const { sql } = require('../config/db');

const getReviewsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const result = await new sql.Request()
      .input('productId', sql.Int, productId)
      .query(`
        SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name
        FROM Reviews r
        JOIN Users u ON r.user_id = u.id
        WHERE r.product_id = @productId
        ORDER BY r.created_at DESC
      `);
    res.json(result.recordset);
  } catch (error) {
    console.error('❌ Lỗi getReviewsByProduct:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy đánh giá' });
  }
};

const addReview = async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating phải từ 1 đến 5' });
    }

    const result = await new sql.Request()
      .input('product_id', sql.Int, productId)
      .input('user_id', sql.Int, userId)
      .input('rating', sql.Int, rating)
      .input('comment', sql.NVarChar, comment || '')
      .query(`
        DECLARE @newId TABLE (id INT);
        INSERT INTO Reviews (product_id, user_id, rating, comment)
        OUTPUT INSERTED.id INTO @newId
        VALUES (@product_id, @user_id, @rating, @comment);

        SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name
        FROM Reviews r
        JOIN Users u ON r.user_id = u.id
        WHERE r.id = (SELECT TOP 1 id FROM @newId);
      `);
    res.status(201).json(result.recordset[0]);
  } catch (error) {
    console.error('❌ Lỗi addReview:', error);
    res.status(500).json({ message: 'Lỗi server khi gửi đánh giá' });
  }
};

module.exports = { getReviewsByProduct, addReview };
