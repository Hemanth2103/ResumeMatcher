const express = require('express');
const router = express.Router();
const {
  generateOptimizedResume,
  downloadOptimizedResume
} = require('../controllers/generateController');
const { protect } = require('../middleware/auth');

router.post('/resume', protect, generateOptimizedResume);
router.get('/download/:analysisId', protect, downloadOptimizedResume);

module.exports = router;
