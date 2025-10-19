const { openrouterAnalyzeResume } = require('../utils/openaiParser');
const Analysis = require('../models/Analysis');
const Resume = require('../models/Resume');
const { parseJobDescription } = require('../utils/jdParser');
const { calculateATSScore, generateSuggestions } = require('../utils/atsAnalyzer');

// @desc    Analyze resume against job description
// @route   POST /api/analyze/match
// @access  Private
exports.analyzeResumeWithJD = async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;

    if (!resumeId || !jobDescription) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both resume ID and job description'
      });
    }

    // Get resume
    const resume = await Resume.findById(resumeId);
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
        message: 'Not authorized to analyze this resume'
      });
    }

    // Debug: Log the resume data being sent to OpenRouter
    console.log('Resume data to be sent to OpenRouter:', JSON.stringify(resume.parsedData, null, 2))
    
    // Extract company name from job description (search for company mentions)
    const companyNameMatch = jobDescription.match(/(?:at|for|with|company|employer):\s*([A-Za-z\s&]+?)(?:\n|,|$)/i) || 
                            jobDescription.match(/^([A-Za-z\s&]+)\s+(?:is hiring|is looking|seeks|needs)/i);
    const companyName = companyNameMatch ? companyNameMatch[1].trim() : 'Unknown Company';
    console.log(`Extracted Company Name: ${companyName}`);
    
    // Use OpenRouter to analyze resume and JD with full parsed data + company research
    const aiResult = await openrouterAnalyzeResume(resume.parsedData, jobDescription, companyName);
    
    console.log('AI Result received:', JSON.stringify(aiResult, null, 2))

    if (!aiResult) {
      return res.status(500).json({
        success: false,
        message: 'OpenRouter analysis failed'
      });
    }

    // Extract optimized resume data from AI result
    const optimizedResume = aiResult.suggested_optimized_resume || aiResult.suggestedOptimizedResume || aiResult.suggested_optimized_resume || {};
    
    // Save analysis with OpenRouter results
    const analysis = await Analysis.create({
      user: req.user.id,
      resume: resumeId,
      jobDescription: jobDescription,
      parsedJD: { keywords: Array.isArray(aiResult.skills) ? aiResult.skills : [] },
      atsScore: { overall: 75, breakdown: { keywordMatch: 75, skillsAlignment: 75, experienceRelevance: 75, formatCompatibility: 75 } },
      matching: { matchedSkills: aiResult.skills || [], missingSkills: [] },
      suggestions: [],
      optimizedContent: {
        suggestedSummary: optimizedResume.summary || aiResult.summary || '',
        suggestedSkills: optimizedResume.skills || aiResult.skills || [],
        suggestedExperience: (optimizedResume.experience || aiResult.experience || []).map(exp => ({
          original: exp.role || '',
          improved: (exp.points || []).join(' ')
        }))
      },
      aiOptimizedResume: {
        name: optimizedResume.name || aiResult.name || resume.parsedData?.name || '',
        email: optimizedResume.email || aiResult.email || resume.parsedData?.email || '',
        phone: optimizedResume.phone || aiResult.phone || resume.parsedData?.phone || '',
        skills: optimizedResume.skills || aiResult.skills || [],
        experience: optimizedResume.experience || aiResult.experience || [],
        summary: optimizedResume.summary || aiResult.summary || ''
      },
      status: 'completed'
    });

    res.status(201).json({
      success: true,
      message: 'Analysis completed successfully',
      analysis: {
        id: analysis._id,
        atsScore: analysis.atsScore,
        matching: analysis.matching,
        suggestions: analysis.suggestions,
        optimizedContent: analysis.optimizedContent,
        createdAt: analysis.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error analyzing resume',
      error: error.message
    });
    // Enhanced error logging
    console.error('Full error object:', error);
    if (error.response) {
      console.error('Error response data:', error.response.data);
      console.error('Error response status:', error.response.status);
      console.error('Error response headers:', error.response.headers);
    }
  }
};

// @desc    Get analysis by ID
// @route   GET /api/analyze/:id
// @access  Private
exports.getAnalysis = async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id)
      .populate('resume', 'originalFileName fileType parsedData');

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    // Make sure user owns the analysis
    if (analysis.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this analysis'
      });
    }

    res.status(200).json({
      success: true,
      analysis
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching analysis',
      error: error.message
    });
  }
};

// @desc    Get all analyses for a user
// @route   GET /api/analyze/user/all
// @access  Private
exports.getUserAnalyses = async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.user.id })
      .populate('resume', 'originalFileName fileType')
      .sort({ createdAt: -1 })
      .select('-jobDescription'); // Exclude large text field from list

    res.status(200).json({
      success: true,
      count: analyses.length,
      analyses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching analyses',
      error: error.message
    });
  }
};

// @desc    Delete analysis
// @route   DELETE /api/analyze/:id
// @access  Private
exports.deleteAnalysis = async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id);

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    // Make sure user owns the analysis
    if (analysis.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this analysis'
      });
    }

    await analysis.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Analysis deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting analysis',
      error: error.message
    });
  }
};
