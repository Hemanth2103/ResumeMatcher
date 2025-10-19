const Resume = require('../models/Resume');
const { extractTextFromFile, parseResumeText } = require('../utils/resumeParser');
const fs = require('fs').promises;
const path = require('path');

// @desc    Upload and parse resume
// @route   POST /api/resume/upload
// @access  Private
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    // Extract text from file
    const extractedText = await extractTextFromFile(req.file.path, req.file.mimetype);

    if (!extractedText || extractedText.trim().length === 0) {
      // Clean up uploaded file
      await fs.unlink(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from the file. Please ensure the file is not corrupted.'
      });
    }

    console.log('Extracted text length:', extractedText.length)
    
    // Parse resume data (MUST AWAIT this as it's async)
    const parsedData = await parseResumeText(extractedText);
    
    console.log('Parsed data:', JSON.stringify(parsedData, null, 2))

    // Determine file type
    const fileType = path.extname(req.file.originalname).substring(1).toLowerCase();

    // Create resume record
    const resume = await Resume.create({
      user: req.user.id,
      originalFileName: req.file.originalname,
      filePath: req.file.path,
      fileType: fileType,
      extractedText: extractedText,
      parsedData: parsedData,
      metadata: {
        wordCount: extractedText.split(/\s+/).length,
        pageCount: Math.ceil(extractedText.split(/\s+/).length / 300), // Rough estimate
        uploadedAt: new Date()
      }
    });

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and parsed successfully',
      resume: {
        id: resume._id,
        originalFileName: resume.originalFileName,
        fileType: resume.fileType,
        parsedData: resume.parsedData,
        metadata: resume.metadata,
        createdAt: resume.createdAt
      }
    });
  } catch (error) {
    // Clean up file if there was an error
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error uploading resume',
      error: error.message
    });
  }
};

// @desc    Get resume by ID
// @route   GET /api/resume/:id
// @access  Private
exports.getResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Make sure user owns the resume
    if (resume.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this resume'
      });
    }

    res.status(200).json({
      success: true,
      resume
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching resume',
      error: error.message
    });
  }
};

// @desc    Get all resumes for a user
// @route   GET /api/resume/user/all
// @access  Private
exports.getUserResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select('-extractedText'); // Exclude large text field from list

    res.status(200).json({
      success: true,
      count: resumes.length,
      resumes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching resumes',
      error: error.message
    });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resume/:id
// @access  Private
exports.deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Make sure user owns the resume
    if (resume.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this resume'
      });
    }

    // Delete file from filesystem
    try {
      await fs.unlink(resume.filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
    }

    // Delete resume from database
    await resume.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting resume',
      error: error.message
    });
  }
};
