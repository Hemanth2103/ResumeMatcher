const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true
  },
  jobDescription: {
    type: String,
    required: true
  },
  parsedJD: {
    title: String,
    company: String,
    requiredSkills: [String],
    preferredSkills: [String],
    experience: String,
    education: [String],
    keywords: [String]
  },
  atsScore: {
    overall: {
      type: Number,
      min: 0,
      max: 100
    },
    breakdown: {
      keywordMatch: Number,
      skillsAlignment: Number,
      experienceRelevance: Number,
      formatCompatibility: Number
    }
  },
  matching: {
    matchedSkills: [String],
    missingSkills: [String],
    matchedKeywords: [String],
    missingKeywords: [String],
    strengthScore: Number,
    weaknessScore: Number
  },
  suggestions: [{
    type: {
      type: String,
      enum: ['skill', 'keyword', 'format', 'experience', 'education', 'general']
    },
    priority: {
      type: String,
      enum: ['high', 'medium', 'low']
    },
    title: String,
    description: String,
    impact: Number
  }],
  optimizedContent: {
    suggestedSummary: String,
    suggestedSkills: [String],
    suggestedExperience: [{
      original: String,
      improved: String
    }]
  },
  aiOptimizedResume: {
    name: String,
    email: String,
    phone: String,
    skills: [String],
    summary: String,
    experience: [{
      company: String,
      role: String,
      dates: String,
      points: [String]
    }]
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'completed'
  }
}, {
  timestamps: true
});

// Index for faster queries
analysisSchema.index({ user: 1, createdAt: -1 });
analysisSchema.index({ 'atsScore.overall': -1 });

module.exports = mongoose.model('Analysis', analysisSchema);
