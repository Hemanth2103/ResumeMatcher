const express = require('express');
const router = express.Router();
const {
  uploadResume,
  getResume,
  getUserResumes,
  deleteResume
} = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/upload', protect, upload.single('resume'), uploadResume);
router.get('/:id', protect, getResume);
router.get('/user/all', protect, getUserResumes);
router.delete('/:id', protect, deleteResume);

module.exports = router;
