const express = require('express');
const router = express.Router();
const { getReviewsByProduct, addReview } = require('../controllers/reviewController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/:productId', getReviewsByProduct);
router.post('/:productId', verifyToken, addReview);

module.exports = router;
