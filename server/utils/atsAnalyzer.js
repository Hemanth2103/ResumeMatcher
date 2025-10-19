/**
 * Calculate ATS score for a resume against a job description
 */
function calculateATSScore(resume, parsedJD) {
  const scores = {
    keywordMatch: calculateKeywordMatch(resume, parsedJD),
    skillsAlignment: calculateSkillsAlignment(resume, parsedJD),
    experienceRelevance: calculateExperienceRelevance(resume, parsedJD),
    formatCompatibility: calculateFormatCompatibility(resume)
  };

  // Weighted average
  const weights = {
    keywordMatch: 0.40,
    skillsAlignment: 0.30,
    experienceRelevance: 0.20,
    formatCompatibility: 0.10
  };

  const overallScore = Math.round(
    scores.keywordMatch * weights.keywordMatch +
    scores.skillsAlignment * weights.skillsAlignment +
    scores.experienceRelevance * weights.experienceRelevance +
    scores.formatCompatibility * weights.formatCompatibility
  );

  // Extract matched and missing items
  const resumeSkills = resume.parsedData.skills || [];
  const requiredSkills = [...(parsedJD.requiredSkills || []), ...(parsedJD.preferredSkills || [])];
  const matchedSkills = resumeSkills.filter(skill => 
    requiredSkills.some(reqSkill => 
      skill.toLowerCase().includes(reqSkill.toLowerCase()) ||
      reqSkill.toLowerCase().includes(skill.toLowerCase())
    )
  );
  const missingSkills = requiredSkills.filter(reqSkill =>
    !resumeSkills.some(skill => 
      skill.toLowerCase().includes(reqSkill.toLowerCase()) ||
      reqSkill.toLowerCase().includes(skill.toLowerCase())
    )
  );

  const resumeText = resume.extractedText.toLowerCase();
  const matchedKeywords = (parsedJD.keywords || []).filter(kw => 
    resumeText.includes(kw.toLowerCase())
  );
  const missingKeywords = (parsedJD.keywords || []).filter(kw => 
    !resumeText.includes(kw.toLowerCase())
  ).slice(0, 15);

  return {
    overall: overallScore,
    breakdown: scores,
    matchedSkills,
    missingSkills,
    matchedKeywords,
    missingKeywords
  };
}

/**
 * Calculate keyword match score
 */
function calculateKeywordMatch(resume, parsedJD) {
  const resumeText = resume.extractedText.toLowerCase();
  const keywords = parsedJD.keywords || [];
  
  if (keywords.length === 0) return 70; // Default if no keywords

  const matchedCount = keywords.filter(keyword => 
    resumeText.includes(keyword.toLowerCase())
  ).length;

  const score = Math.round((matchedCount / keywords.length) * 100);
  return Math.min(score, 100);
}

/**
 * Calculate skills alignment score
 */
function calculateSkillsAlignment(resume, parsedJD) {
  const resumeSkills = (resume.parsedData.skills || []).map(s => s.toLowerCase());
  const requiredSkills = (parsedJD.requiredSkills || []).map(s => s.toLowerCase());
  const preferredSkills = (parsedJD.preferredSkills || []).map(s => s.toLowerCase());
  
  if (requiredSkills.length === 0 && preferredSkills.length === 0) return 70; // Default

  let score = 0;
  let totalWeight = 0;

  // Required skills have higher weight
  if (requiredSkills.length > 0) {
    const requiredMatches = requiredSkills.filter(reqSkill =>
      resumeSkills.some(skill => 
        skill.includes(reqSkill) || reqSkill.includes(skill)
      )
    ).length;
    score += (requiredMatches / requiredSkills.length) * 70; // 70% weight
    totalWeight += 70;
  }

  // Preferred skills have lower weight
  if (preferredSkills.length > 0) {
    const preferredMatches = preferredSkills.filter(prefSkill =>
      resumeSkills.some(skill => 
        skill.includes(prefSkill) || prefSkill.includes(skill)
      )
    ).length;
    score += (preferredMatches / preferredSkills.length) * 30; // 30% weight
    totalWeight += 30;
  }

  return Math.round(score);
}

/**
 * Calculate experience relevance score
 */
function calculateExperienceRelevance(resume, parsedJD) {
  const resumeExp = resume.parsedData.experience || [];
  const jdKeywords = parsedJD.keywords || [];
  
  if (resumeExp.length === 0) return 50; // Default for no experience
  if (jdKeywords.length === 0) return 70; // Default if no keywords

  // Check how many job descriptions contain JD keywords
  let relevantExpCount = 0;
  resumeExp.forEach(exp => {
    const expText = (exp.description || '').toLowerCase();
    const matchCount = jdKeywords.filter(kw => 
      expText.includes(kw.toLowerCase())
    ).length;
    
    if (matchCount > 2) { // If more than 2 keywords match, consider it relevant
      relevantExpCount++;
    }
  });

  const score = Math.round((relevantExpCount / Math.min(resumeExp.length, 3)) * 100);
  return Math.min(score, 100);
}

/**
 * Calculate format compatibility score
 */
function calculateFormatCompatibility(resume) {
  let score = 100;

  // Check for parsed data completeness
  const pd = resume.parsedData;
  
  if (!pd.name) score -= 10;
  if (!pd.email) score -= 10;
  if (!pd.phone) score -= 5;
  if (!pd.skills || pd.skills.length === 0) score -= 20;
  if (!pd.experience || pd.experience.length === 0) score -= 15;
  if (!pd.education || pd.education.length === 0) score -= 10;

  // Check file type - PDF is most compatible
  if (resume.fileType === 'pdf') {
    score += 5;
  } else if (resume.fileType === 'txt') {
    score -= 5;
  }

  // Check word count - ideal range is 400-800 words
  const wordCount = resume.metadata.wordCount || 0;
  if (wordCount < 300) {
    score -= 10;
  } else if (wordCount > 1000) {
    score -= 5;
  }

  return Math.max(0, Math.min(score, 100));
}

/**
 * Generate improvement suggestions based on ATS score
 */
function generateSuggestions(resume, parsedJD, atsScore) {
  const suggestions = [];

  // Keyword suggestions
  if (atsScore.breakdown.keywordMatch < 60) {
    suggestions.push({
      type: 'keyword',
      priority: 'high',
      title: 'Add Missing Keywords',
      description: `Your resume is missing ${atsScore.missingKeywords.length} important keywords from the job description. Consider incorporating: ${atsScore.missingKeywords.slice(0, 5).join(', ')}`,
      impact: 40
    });
  }

  // Skills suggestions
  if (atsScore.breakdown.skillsAlignment < 60) {
    suggestions.push({
      type: 'skill',
      priority: 'high',
      title: 'Highlight Required Skills',
      description: `Add or emphasize these missing skills: ${atsScore.missingSkills.slice(0, 5).join(', ')}`,
      impact: 30
    });
  }

  // Experience suggestions
  if (atsScore.breakdown.experienceRelevance < 60) {
    suggestions.push({
      type: 'experience',
      priority: 'high',
      title: 'Enhance Experience Descriptions',
      description: 'Your experience descriptions could better match the job requirements. Use more relevant keywords and quantify your achievements.',
      impact: 20
    });
  }

  // Format suggestions
  if (atsScore.breakdown.formatCompatibility < 80) {
    const formatIssues = [];
    const pd = resume.parsedData;
    
    if (!pd.name) formatIssues.push('name');
    if (!pd.email) formatIssues.push('email');
    if (!pd.phone) formatIssues.push('phone number');
    if (!pd.skills || pd.skills.length === 0) formatIssues.push('skills section');
    
    if (formatIssues.length > 0) {
      suggestions.push({
        type: 'format',
        priority: 'medium',
        title: 'Improve Resume Format',
        description: `Ensure your resume includes: ${formatIssues.join(', ')}`,
        impact: 10
      });
    }
  }

  // Additional suggestions based on best practices
  if ((resume.parsedData.skills || []).length < 8) {
    suggestions.push({
      type: 'skill',
      priority: 'medium',
      title: 'Expand Skills Section',
      description: 'Include more relevant technical and soft skills. Aim for 8-15 skills that match the job description.',
      impact: 15
    });
  }

  if (!resume.parsedData.summary) {
    suggestions.push({
      type: 'general',
      priority: 'medium',
      title: 'Add Professional Summary',
      description: 'Include a professional summary at the top of your resume highlighting your key qualifications and career objectives.',
      impact: 10
    });
  }

  // Action verbs suggestion
  const actionVerbs = ['developed', 'implemented', 'managed', 'led', 'created', 'designed', 'optimized', 'achieved'];
  const hasActionVerbs = actionVerbs.some(verb => 
    resume.extractedText.toLowerCase().includes(verb)
  );
  
  if (!hasActionVerbs) {
    suggestions.push({
      type: 'experience',
      priority: 'low',
      title: 'Use Strong Action Verbs',
      description: 'Start bullet points with action verbs like: developed, implemented, led, optimized, achieved.',
      impact: 5
    });
  }

  // Quantification suggestion
  const hasNumbers = /\d+%|\d+\+|\$\d+/.test(resume.extractedText);
  if (!hasNumbers) {
    suggestions.push({
      type: 'experience',
      priority: 'medium',
      title: 'Quantify Your Achievements',
      description: 'Include numbers, percentages, or metrics to demonstrate the impact of your work.',
      impact: 15
    });
  }

  // Sort by priority and impact
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => {
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return b.impact - a.impact;
  });

  return suggestions;
}

module.exports = {
  calculateATSScore,
  generateSuggestions
};
