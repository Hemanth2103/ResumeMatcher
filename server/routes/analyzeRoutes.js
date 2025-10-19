const express = require('express');
const router = express.Router();
const {
  analyzeResumeWithJD,
  getAnalysis,
  getUserAnalyses,
  deleteAnalysis
} = require('../controllers/analyzeController');
const { protect } = require('../middleware/auth');

router.post('/match', protect, analyzeResumeWithJD);
router.get('/:id', protect, getAnalysis);
router.get('/user/all', protect, getUserAnalyses);
router.delete('/:id', protect, deleteAnalysis);

module.exports = router;
