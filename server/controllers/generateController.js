const Analysis = require('../models/Analysis');
const Resume = require('../models/Resume');

// @desc    Generate optimized resume
// @route   POST /api/generate/resume
// @access  Private
exports.generateOptimizedResume = async (req, res) => {
  try {
    const { analysisId } = req.body;

    if (!analysisId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide analysis ID'
      });
    }

    // Get analysis with populated resume
    const analysis = await Analysis.findById(analysisId).populate('resume');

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

    const resume = analysis.resume;
    
    // Use AI-optimized resume data if available
    const optimizedData = analysis.aiOptimizedResume || resume.parsedData;
    
    // Calculate potential improvement impact
    const highPriorityImpact = analysis.suggestions
      .filter(s => s.priority === 'high')
      .reduce((sum, s) => sum + (s.impact || 0), 0);
    
    const mediumPriorityImpact = analysis.suggestions
      .filter(s => s.priority === 'medium')
      .reduce((sum, s) => sum + (s.impact || 0), 0);
    
    // Calculate estimated optimized score (capped at 95 to be realistic)
    const estimatedOptimizedScore = Math.min(
      95,
      Math.round((analysis.atsScore.overall || 75) + highPriorityImpact + (mediumPriorityImpact * 0.5))
    );
    
    const optimizedResume = {
      contactInfo: {
        name: optimizedData.name || 'Your Name',
        email: optimizedData.email || 'your.email@example.com',
        phone: optimizedData.phone || 'Your Phone'
      },
      summary: optimizedData.summary || analysis.optimizedContent?.suggestedSummary || '',
      skills: optimizedData.skills || analysis.optimizedContent?.suggestedSkills || [],
      experience: (optimizedData.experience || []).map(exp => ({
        ...exp,
        description: (exp.points || []).join(' ')
      })),
      education: resume.parsedData.education || [],
      currentAtsScore: analysis.atsScore.overall || 75,
      optimizedAtsScore: estimatedOptimizedScore,
      scoreImprovement: estimatedOptimizedScore - (analysis.atsScore.overall || 75),
      improvements: analysis.suggestions.filter(s => s.priority === 'high').map(s => s.title)
    };

    res.status(200).json({
      success: true,
      message: 'Optimized resume generated successfully',
      optimizedResume
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating optimized resume',
      error: error.message
    });
  }
};

// @desc    Download optimized resume
// @route   GET /api/generate/download/:analysisId
// @access  Private
exports.downloadOptimizedResume = async (req, res) => {
  try {
    const { analysisId } = req.params;

    // Get analysis with populated resume
    const analysis = await Analysis.findById(analysisId).populate('resume');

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

    const resume = analysis.resume;
    
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Use AI-optimized resume data if available
    const optimizedData = analysis.aiOptimizedResume || resume.parsedData;

    // Generate formatted text resume
    const formattedResume = generateFormattedResume(optimizedData, analysis);

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="optimized_resume_${Date.now()}.txt"`);
    res.send(formattedResume);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading resume',
      error: error.message
    });
  }
};

// Helper function to enhance job description
function enhanceDescription(description, keywords) {
  if (!description) return description;
  
  // Add relevant keywords naturally if they're not already present
  let enhanced = description;
  const lowerDesc = description.toLowerCase();
  
  const relevantKeywords = keywords.filter(kw => 
    !lowerDesc.includes(kw.toLowerCase())
  ).slice(0, 2);

  if (relevantKeywords.length > 0) {
    enhanced += ` Utilized ${relevantKeywords.join(' and ')} to achieve results.`;
  }

  return enhanced;
}

// Helper function to generate formatted resume
function generateFormattedResume(optimizedData, analysis) {
  const sections = [];

  // Header
  sections.push('='.repeat(60));
  sections.push((optimizedData.name || 'YOUR NAME').toUpperCase());
  sections.push('='.repeat(60));
  sections.push(optimizedData.email || 'your.email@example.com');
  sections.push(optimizedData.phone || 'Your Phone Number');
  sections.push('');

  // Professional Summary
  sections.push('PROFESSIONAL SUMMARY');
  sections.push('-'.repeat(60));
  sections.push(optimizedData.summary || 'Not available');
  sections.push('');

  // Skills
  sections.push('TECHNICAL SKILLS');
  sections.push('-'.repeat(60));
  sections.push((optimizedData.skills || []).join(' • '));
  sections.push('');

  // Experience
  if (optimizedData.experience && optimizedData.experience.length > 0) {
    sections.push('PROFESSIONAL EXPERIENCE');
    sections.push('-'.repeat(60));
    optimizedData.experience.forEach(exp => {
      sections.push(`${exp.role || 'Position'} at ${exp.company || 'Company'}`);
      sections.push(exp.dates || '');
      if (exp.points && Array.isArray(exp.points)) {
        exp.points.forEach(point => sections.push(`• ${point}`));
      }
      sections.push('');
    });
  }

  // ATS Score
  sections.push('='.repeat(60));
  sections.push(`ATS Compatibility Score: ${analysis.atsScore?.overall || 75}%`);
  sections.push('='.repeat(60));

  return sections.join('\n');
}
