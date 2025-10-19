const natural = require('natural');

/**
 * Parse job description and extract key information
 */
function parseJobDescription(jdText) {
  const parsedJD = {
    title: extractJobTitle(jdText),
    company: extractCompany(jdText),
    requiredSkills: extractSkills(jdText, 'required'),
    preferredSkills: extractSkills(jdText, 'preferred'),
    experience: extractExperience(jdText),
    education: extractEducation(jdText),
    keywords: extractKeywords(jdText)
  };

  return parsedJD;
}

/**
 * Extract job title from JD
 */
function extractJobTitle(text) {
  const lines = text.split('\n').filter(line => line.trim());
  
  // Common job title patterns
  const titlePatterns = [
    /^(Senior|Junior|Lead|Principal|Staff)?\s*(Software|Backend|Frontend|Full[ -]?Stack|DevOps|Data|Machine Learning|AI|Cloud)\s*(Engineer|Developer|Architect|Scientist|Analyst)/i,
    /^(Project|Product|Program|Engineering)\s*Manager/i,
    /^(UI|UX|Product)\s*Designer/i
  ];

  for (const line of lines.slice(0, 10)) {
    for (const pattern of titlePatterns) {
      const match = line.match(pattern);
      if (match) {
        return match[0].trim();
      }
    }
  }

  return null;
}

/**
 * Extract company name from JD
 */
function extractCompany(text) {
  const lines = text.split('\n').filter(line => line.trim());
  
  // Look for company indicators
  const companyPatterns = [
    /company:\s*([A-Z][A-Za-z\s&,.-]+)/i,
    /at\s+([A-Z][A-Za-z\s&,.-]+)/i,
    /([A-Z][A-Za-z\s&,.-]+)\s+is\s+(hiring|seeking|looking)/i
  ];

  for (const line of lines.slice(0, 15)) {
    for (const pattern of companyPatterns) {
      const match = line.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
  }

  return null;
}

/**
 * Extract skills from JD
 */
function extractSkills(text, type = 'all') {
  const skills = [];
  const lowerText = text.toLowerCase();

  // Common technical skills
  const technicalSkills = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Go', 'Rust', 'TypeScript',
    'React', 'Angular', 'Vue.js', 'Node.js', 'Express.js', 'Django', 'Flask', 'Spring Boot', 'Laravel', 'Next.js',
    'HTML5', 'CSS3', 'Sass', 'SCSS', 'jQuery', 'Bootstrap', 'Tailwind CSS', 'Material-UI',
    'SQL', 'NoSQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Oracle', 'Redis', 'Elasticsearch', 'DynamoDB',
    'AWS', 'Azure', 'GCP', 'Google Cloud', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'GitHub', 'GitLab',
    'CI/CD', 'Terraform', 'Ansible', 'Linux', 'Unix', 'Bash', 'Shell Scripting',
    'REST API', 'GraphQL', 'gRPC', 'WebSocket', 'Microservices', 'Serverless',
    'Agile', 'Scrum', 'Kanban', 'JIRA', 'Confluence',
    'Machine Learning', 'Deep Learning', 'AI', 'NLP', 'Computer Vision', 'TensorFlow', 'PyTorch', 'Scikit-learn',
    'Data Analysis', 'Data Science', 'Big Data', 'Hadoop', 'Spark', 'Pandas', 'NumPy',
    'Testing', 'Unit Testing', 'Integration Testing', 'Jest', 'Mocha', 'Selenium', 'Cypress', 'JUnit', 'PyTest',
    'OOP', 'Design Patterns', 'Data Structures', 'Algorithms', 'System Design'
  ];

  // Check for each skill
  technicalSkills.forEach(skill => {
    const regex = new RegExp(`\\b${skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lowerText)) {
      skills.push(skill);
    }
  });

  // If type is specified, try to categorize
  if (type === 'required') {
    const requiredSection = extractSection(text, /required|must have|qualifications/i, /preferred|nice to have/i);
    return skills.filter(skill => {
      const regex = new RegExp(`\\b${skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      return requiredSection && regex.test(requiredSection.toLowerCase());
    });
  } else if (type === 'preferred') {
    const preferredSection = extractSection(text, /preferred|nice to have|bonus/i, /responsibilities|duties/i);
    return skills.filter(skill => {
      const regex = new RegExp(`\\b${skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      return preferredSection && regex.test(preferredSection.toLowerCase());
    });
  }

  return [...new Set(skills)]; // Remove duplicates
}

/**
 * Extract experience requirements from JD
 */
function extractExperience(text) {
  const experiencePatterns = [
    /(\d+)\+?\s*years?\s*(of)?\s*experience/i,
    /experience[:\s]+(\d+)\+?\s*years?/i,
    /minimum\s*of\s*(\d+)\s*years?/i
  ];

  for (const pattern of experiencePatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return `${match[1]}+ years`;
    }
  }

  return null;
}

/**
 * Extract education requirements from JD
 */
function extractEducation(text) {
  const education = [];
  const educationPatterns = [
    /(Bachelor'?s?|Master'?s?|PhD|Doctorate)\s*(degree)?\s*in\s*([A-Za-z\s,]+)/gi,
    /(B\.?S\.?|M\.?S\.?|B\.?A\.?|M\.?A\.?)\s*in\s*([A-Za-z\s,]+)/gi
  ];

  educationPatterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      education.push(match[0].trim());
    }
  });

  return [...new Set(education)];
}

/**
 * Extract keywords using NLP
 */
function extractKeywords(text) {
  const tokenizer = new natural.WordTokenizer();
  const tokens = tokenizer.tokenize(text.toLowerCase());
  
  // Remove common words and short words
  const stopwords = ['the', 'is', 'at', 'which', 'on', 'and', 'or', 'to', 'in', 'for', 'of', 'with', 'a', 'an'];
  const filtered = tokens.filter(token => 
    token.length > 3 && 
    !stopwords.includes(token) &&
    /^[a-z]+$/.test(token)
  );

  // Count frequency
  const frequency = {};
  filtered.forEach(word => {
    frequency[word] = (frequency[word] || 0) + 1;
  });

  // Sort by frequency and get top keywords
  const keywords = Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(entry => entry[0]);

  return keywords;
}

/**
 * Extract a section of text between two headers
 */
function extractSection(text, startPattern, endPattern) {
  const lines = text.split('\n');
  let inSection = false;
  let section = '';

  for (const line of lines) {
    if (startPattern.test(line)) {
      inSection = true;
      continue;
    }
    if (endPattern && endPattern.test(line)) {
      break;
    }
    if (inSection) {
      section += line + '\n';
    }
  }

  return section;
}

module.exports = {
  parseJobDescription,
  extractSkills,
  extractKeywords
};
