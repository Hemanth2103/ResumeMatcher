const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs').promises;
const { aiParseResume } = require('./aiParser');

/**
 * Extract text from various file formats
 */
async function extractTextFromFile(filePath, mimeType) {
  try {
    if (mimeType === 'application/pdf') {
      return await extractFromPDF(filePath);
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
               mimeType === 'application/msword') {
      return await extractFromDOCX(filePath);
    } else if (mimeType === 'text/plain') {
      return await extractFromTXT(filePath);
    } else {
      throw new Error('Unsupported file type');
    }
  } catch (error) {
    console.error('Error extracting text:', error);
    throw error;
  }
}

/**
 * Extract text from PDF
 */
async function extractFromPDF(filePath) {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

/**
 * Extract text from DOCX
 */
async function extractFromDOCX(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}

/**
 * Extract text from TXT
 */
async function extractFromTXT(filePath) {
  const data = await fs.readFile(filePath, 'utf8');
  return data;
}

/**
 * Parse resume text and extract structured data
 */
async function parseResumeText(text) {
  console.log('Starting resume parsing with text length:', text.length)
  
  const parsedData = {
    name: extractName(text),
    email: extractEmail(text),
    phone: extractPhone(text),
    skills: extractSkills(text),
    experience: extractExperience(text),
    projects: extractProjects(text),
    education: extractEducation(text),
    summary: extractSummary(text)
  };
  
  console.log('Extracted data:', JSON.stringify({
    name: parsedData.name,
    email: parsedData.email,
    phone: parsedData.phone,
    skillsCount: parsedData.skills.length,
    experienceCount: parsedData.experience.length,
    educationCount: parsedData.education.length,
    summaryLength: parsedData.summary ? parsedData.summary.length : 0
  }, null, 2))
  
  // AI-powered entity extraction
  const aiEntities = await aiParseResume(text);
  console.log('AI entities extracted:', JSON.stringify(aiEntities, null, 2))
  parsedData.aiEntities = aiEntities;
  
  return parsedData;
}

/**
 * Extract projects from resume text
 */
function extractProjects(text) {
  const projects = [];
  const lines = text.split('\n');
  let inProjectsSection = false;
  let currentProject = null;

  const projectHeaders = /projects|project experience|personal projects|academic projects/i;
  const experienceHeaders = /experience|work history|employment|professional background/i;
  const educationHeaders = /education|academic|qualification/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (projectHeaders.test(line)) {
      inProjectsSection = true;
      continue;
    }
    if (experienceHeaders.test(line) || educationHeaders.test(line)) {
      inProjectsSection = false;
    }
    if (inProjectsSection && line) {
      // Assume project title is capitalized and short
      if (/^[A-Z][a-zA-Z0-9\s&,-]{3,50}$/.test(line)) {
        if (currentProject) {
          projects.push(currentProject);
        }
        currentProject = {
          title: line,
          description: ''
        };
      } else if (currentProject) {
        currentProject.description += (currentProject.description ? ' ' : '') + line;
      }
    }
  }
  if (currentProject) {
    projects.push(currentProject);
  }
  return projects.slice(0, 5); // Limit to 5 most recent projects
}

/**
 * Extract name from resume text
 */
function extractName(text) {
  const lines = text.split('\n').filter(line => line.trim());
  // Usually name is in the first few lines
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const line = lines[i].trim();
    // Check if line looks like a name (2-4 words, capitalized, no special chars except spaces and hyphens)
    if (/^[A-Z][a-z]+(\s+[A-Z][a-z]+){1,3}$/.test(line)) {
      return line;
    }
  }
  return null;
}

/**
 * Extract email from resume text
 */
function extractEmail(text) {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  const match = text.match(emailRegex);
  return match ? match[0] : null;
}

/**
 * Extract phone number from resume text
 */
function extractPhone(text) {
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
  const match = text.match(phoneRegex);
  return match ? match[0] : null;
}

/**
 * Extract skills from resume text
 */
function extractSkills(text) {
  const skills = [];
  const skillKeywords = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Go', 'Rust',
    'React', 'Angular', 'Vue', 'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'Laravel',
    'HTML', 'CSS', 'Sass', 'TypeScript', 'jQuery', 'Bootstrap', 'Tailwind',
    'SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Oracle', 'Redis', 'Elasticsearch',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'CI/CD',
    'Machine Learning', 'Deep Learning', 'AI', 'Data Science', 'TensorFlow', 'PyTorch',
    'REST API', 'GraphQL', 'Microservices', 'Agile', 'Scrum', 'DevOps',
    'Linux', 'Windows', 'MacOS', 'Bash', 'PowerShell',
    'Testing', 'Jest', 'Mocha', 'Selenium', 'JUnit', 'PyTest'
  ];

  const lowerText = text.toLowerCase();
  skillKeywords.forEach(skill => {
    // Check for whole word matches
    const regex = new RegExp(`\\b${skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lowerText)) {
      skills.push(skill);
    }
  });

  return [...new Set(skills)]; // Remove duplicates
}

/**
 * Extract experience from resume text - ROBUST SECTION-BASED APPROACH
 */
function extractExperience(text) {
  const experience = [];
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  
  let inExperienceSection = false;
  let currentExp = null;
  
  const experienceHeaders = /^\s*(professional\s+)?experience|work\s+history|employment|career\s+history\s*$/i;
  const otherSectionHeaders = /^\s*(education|skills|projects|certifications|awards|languages|references|technical|summary|objective|profile|about)\s*$/i;
  const datePattern = /(\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*.?\s+\d{4}\b|\b\d{1,2}\/\d{1,2}\/\d{4}\b|\b\d{4}\s*[-–]\s*\d{4}\b|\b\d{4}\s*[-–]\s*(Present|Current|Now)\b)/i;
  const bulletPattern = /^[-•*]\s+(.+)/;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Check for experience section header
    if (experienceHeaders.test(line)) {
      inExperienceSection = true;
      continue;
    }
    
    // Check for other section headers
    if (otherSectionHeaders.test(line)) {
      inExperienceSection = false;
      if (currentExp && (currentExp.title || currentExp.company)) {
        experience.push(currentExp);
        currentExp = null;
      }
      continue;
    }
    
    if (!inExperienceSection) continue;
    
    // Skip empty lines
    if (!line || line.length === 0) continue;
    
    // Pattern: "Company, Location | Job Title Date- Date"
    // e.g., "PayPal, Phoenix, AZ | Software Developer Nov 2023- Mar 2025"
    // Need to handle variable spaces and ensure we capture full job title
    const jobHeaderPattern = /^([^|]+?)\s*\|\s*(.+?)\s+(\d{4}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec).*([-–]).*/;
    const match = line.match(jobHeaderPattern);
    
    if (match) {
      // Save previous experience
      if (currentExp && (currentExp.title || currentExp.company)) {
        experience.push(currentExp);
      }
      
      const companyPart = match[1].trim();  // "Company, Location"
      const titleAndDate = line.substring(line.indexOf('|') + 1).trim(); // Everything after |
      
      // Extract the job title and dates more intelligently
      // The pattern is: "Job Title Date1- Date2" or "Job Title Month Year- Month Year"
      // Extract dates from the end
      const dateAndTimePattern = /\s+([A-Za-z]{3}\s*\d{4}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[^•]*?([-–])[^•]*/;
      const dateMatch = titleAndDate.match(dateAndTimePattern);
      
      let titlePart = titleAndDate;
      let datePart = '';
      
      if (dateMatch) {
        // Find where dates start
        const dateStartIndex = titleAndDate.search(/\s+([A-Za-z]{3}\s*\d{4}|Current|Present)/);
        if (dateStartIndex !== -1) {
          titlePart = titleAndDate.substring(0, dateStartIndex).trim();
          datePart = titleAndDate.substring(dateStartIndex).trim();
        }
      }
      
      currentExp = {
        title: titlePart || '',
        company: companyPart || '',
        duration: datePart || '',
        description: '',
        points: []
      };
    } else if (currentExp !== null) {
      // We're in an experience entry, collect bullet points and descriptions
      const bulletMatch = line.match(bulletPattern);
      
      if (bulletMatch) {
        // It's a bullet point
        const point = bulletMatch[1].trim();
        currentExp.points.push(point);
      } else if (line.length > 10 && !otherSectionHeaders.test(line)) {
        // Treat as description or continuation of bullet point
        // Check if it's likely a continuation of previous bullet
        if (currentExp.points.length > 0 && line.length > 20 && !/^[A-Z][a-z]/.test(line)) {
          // Likely continuation of previous bullet
          const lastPoint = currentExp.points[currentExp.points.length - 1];
          currentExp.points[currentExp.points.length - 1] = lastPoint + ' ' + line;
        } else if (!line.match(jobHeaderPattern)) {
          // Could be a description line
          if (currentExp.description) {
            currentExp.description += ' ' + line;
          } else {
            currentExp.description = line;
          }
        }
      }
    }
  }
  
  // Don't forget the last experience
  if (currentExp && (currentExp.title || currentExp.company)) {
    experience.push(currentExp);
  }
  
  // Clean up merged lines in points (fix line wrapping artifacts)
  experience.forEach(exp => {
    exp.points = exp.points.map(p => p.replace(/\s+/g, ' ').trim());
  });
  
  return experience.slice(0, 10); // Return up to 10 experiences
}

/**
 * Extract education from resume text
 */
function extractEducation(text) {
  const education = [];
  const lines = text.split('\n');
  
  let inEducationSection = false;
  let currentEdu = null;

  const educationHeaders = /education|academic|qualification/i;
  const degreePattern = /(bachelor|master|phd|doctorate|associate|diploma|degree|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?)/i;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (educationHeaders.test(line)) {
      inEducationSection = true;
      continue;
    }
    
    if (inEducationSection && line) {
      if (degreePattern.test(line)) {
        if (currentEdu) {
          education.push(currentEdu);
        }
        currentEdu = {
          degree: line,
          institution: '',
          year: ''
        };
      } else if (currentEdu) {
        if (/\d{4}/.test(line) && line.length < 20) {
          currentEdu.year = line;
        } else if (!currentEdu.institution) {
          currentEdu.institution = line;
        }
      }
    }
  }
  
  if (currentEdu) {
    education.push(currentEdu);
  }

  return education;
}

/**
 * Extract summary from resume text
 */
function extractSummary(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const summaryHeaders = /^\s*(professional\s+)?summary|objective|professional\s+profile|about\s+(me|myself)|executive\s+summary\s*$/i;
  const sectionHeaders = /^\s*(experience|education|skills|projects|certifications|awards|languages|references)\s*$/i;
  
  let summary = '';
  let inSummarySection = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Check for summary header
    if (summaryHeaders.test(line)) {
      inSummarySection = true;
      continue;
    }
    
    // Check for other section headers
    if (sectionHeaders.test(line)) {
      if (inSummarySection && summary) break; // End of summary section
      inSummarySection = false;
    }
    
    // Collect summary lines
    if (inSummarySection && line && line.length > 5) {
      // Skip lines that look like headers or are too short
      if (!/^[A-Z]{2,}[A-Z\s]*$/.test(line) || line.length < 20) {
        summary += (summary ? ' ' : '') + line;
      }
    }
    
    // Stop if we have enough content
    if (summary.length > 500) break;
  }
  
  // If no summary section found, try to extract first paragraph as summary
  if (!summary) {
    let para = [];
    for (let i = 0; i < lines.length && para.join(' ').length < 300; i++) {
      const line = lines[i];
      if (sectionHeaders.test(line)) break; // Stop at first section
      if (line.length > 10 && !summaryHeaders.test(line)) {
        para.push(line);
      }
    }
    summary = para.join(' ');
  }
  
  // Clean up and return
  summary = summary.replace(/\s+/g, ' ').trim();
  return summary && summary.length > 20 ? summary : null;
}

module.exports = {
  extractTextFromFile,
  parseResumeText
};
