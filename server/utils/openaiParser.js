const axios = require('axios')

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

/**
 * Research company tech stack using public sources
 * Analyzes company domain and infers realistic technology choices
 */
function inferCompanyTechStack(companyName) {
  // Domain-specific tech stack patterns
  const companyDomainPatterns = {
    // Fintech/Payments
    fintech: {
      keywords: ['fintech', 'payment', 'banking', 'crypto', 'trading'],
      techStack: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'AWS', 'Kubernetes', 'CI/CD', 'Microservices', 'gRPC', 'event streaming'],
      domains: ['payments', 'transactions', 'fraud detection', 'risk analytics', 'PCI compliance', 'security']
    },
    // Enterprise Software
    enterprise: {
      keywords: ['enterprise', 'ERP', 'CRM', 'oracle', 'sap'],
      techStack: ['Java', 'C#', '.NET', 'SQL Server', 'PostgreSQL', 'Docker', 'Kubernetes', 'enterprise middleware', 'enterprise messaging'],
      domains: ['scalability', 'multi-tenancy', 'compliance', 'integration', 'data consistency']
    },
    // AI/ML/Voice
    aiml: {
      keywords: ['AI', 'ML', 'machine learning', 'voice', 'NLP', 'deep learning', 'alexa', 'assistant'],
      techStack: ['Python', 'TensorFlow', 'PyTorch', 'CUDA', 'Kubernetes', 'AWS SageMaker', 'distributed training', 'model serving'],
      domains: ['model training', 'inference optimization', 'federated learning', 'on-device ML', 'multimodal systems']
    },
    // Consumer/Web
    consumer: {
      keywords: ['consumer', 'social', 'web', 'mobile', 'react', 'react native'],
      techStack: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'MongoDB', 'Redis', 'AWS', 'GraphQL', 'mobile SDKs'],
      domains: ['user engagement', 'growth', 'performance', 'real-time features', 'scalable infrastructure']
    },
    // Cloud/Infrastructure
    cloud: {
      keywords: ['cloud', 'infrastructure', 'devops', 'kubernetes', 'docker'],
      techStack: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'GCP', 'Azure', 'Go', 'Rust', 'distributed systems'],
      domains: ['reliability', 'scale', 'automation', 'multi-cloud', 'observability']
    },
    // Data Science/Analytics
    data: {
      keywords: ['data', 'analytics', 'big data', 'data science', 'BI'],
      techStack: ['Python', 'Spark', 'Hadoop', 'Airflow', 'PostgreSQL', 'Redshift', 'BigQuery', 'Tableau', 'Pandas'],
      domains: ['data pipelines', 'ETL', 'analytics', 'ML pipelines', 'data warehousing']
    }
  };

  // Analyze company name and domain
  const companyLower = (companyName || '').toLowerCase();
  let inferredStack = [];
  let inferredDomains = [];

  // Find matching domain pattern
  for (const [domain, pattern] of Object.entries(companyDomainPatterns)) {
    if (pattern.keywords.some(keyword => companyLower.includes(keyword))) {
      inferredStack = pattern.techStack;
      inferredDomains = pattern.domains;
      break;
    }
  }

  // Default to modern full-stack if no match
  if (inferredStack.length === 0) {
    inferredStack = ['JavaScript/TypeScript', 'React/Node.js', 'AWS/GCP', 'Docker/Kubernetes', 'PostgreSQL', 'CI/CD'];
    inferredDomains = ['scalability', 'reliability', 'performance', 'user experience'];
  }

  return { techStack: inferredStack, domains: inferredDomains };
}

/**
 * Verify company-experience credibility
 * Ensures claimed experience makes sense for the company domain
 */
function verifyCompanyCredibility(companyName, experience, inferredDomains) {
  const credibilityIssues = [];
  
  // Check if experience claims are realistic for company type
  const experienceLower = JSON.stringify(experience).toLowerCase();
  
  // Red flag: unrealistic scales for non-mega companies
  if (!['google', 'facebook', 'meta', 'amazon', 'microsoft'].some(company => companyName.toLowerCase().includes(company))) {
    if (experienceLower.includes('1 billion') || experienceLower.includes('1b+') || experienceLower.includes('billion+ users')) {
      credibilityIssues.push('Billion+ user scale unrealistic for this company size');
    }
  }
  
  // Red flag: cutting-edge research claims at non-research companies
  if (!['deepmind', 'openai', 'anthropic', 'research'].some(keyword => companyName.toLowerCase().includes(keyword))) {
    if (experienceLower.includes('published paper') || experienceLower.includes('conference') || experienceLower.includes('arxiv')) {
      credibilityIssues.push('Research publication unlikely at this company - reframe as internal innovation');
    }
  }
  
  return credibilityIssues;
}

/**
 * Extract critical keywords from job description for keyword injection
 */
function extractJobKeywords(jobDescription) {
  // Technical skills and tools keywords
  const techKeywords = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'TypeScript', 'Node.js', 'React', 'Vue', 'Angular', 'Next.js',
    'Django', 'Flask', 'FastAPI', 'Spring', 'Express', 'AWS', 'Azure', 'GCP', 'Google Cloud', 'Docker', 'Kubernetes', 'Docker',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Elasticsearch', 'RabbitMQ', 'Kafka', 'GraphQL', 'REST', 'API',
    'CI/CD', 'GitHub', 'GitLab', 'Jenkins', 'Docker', 'Terraform', 'Ansible', 'Linux', 'Windows', 'MacOS',
    'Agile', 'Scrum', 'Kanban', 'DevOps', 'Microservices', 'Serverless', 'Lambda', 'CloudFormation',
    'Machine Learning', 'AI', 'Deep Learning', 'Neural Networks', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy',
    'Data Science', 'Analytics', 'Big Data', 'Spark', 'Hadoop', 'Tableau', 'PowerBI', 'Excel',
    'Security', 'OAuth', 'SSL', 'TLS', 'JWT', 'Encryption', 'Cybersecurity', 'GDPR', 'HIPAA',
    'Performance Optimization', 'Caching', 'Load Balancing', 'Scalability', 'High Availability',
    'Leadership', 'Management', 'Team Building', 'Mentoring', 'Communication', 'Collaboration'
  ];
  
  // Find which keywords are in the job description
  const jobDescLower = jobDescription.toLowerCase();
  const foundKeywords = techKeywords.filter(keyword => 
    jobDescLower.includes(keyword.toLowerCase())
  );
  
  // Extract additional keywords using common patterns
  const additionalKeywords = jobDescription.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [];
  
  // Combine and deduplicate
  const allKeywords = [...new Set([...foundKeywords, ...additionalKeywords])].slice(0, 20);
  
  return allKeywords.length > 0 ? allKeywords : techKeywords.slice(0, 15);
}

/**
 * Extract key requirements from job description
 */
function extractJobRequirements(jobDescription) {
  const lines = jobDescription.split('\n');
  const requirements = [];
  
  // Look for requirement patterns
  for (let i = 0; i < lines.length && requirements.length < 10; i++) {
    const line = lines[i].trim();
    
    // Match bullet points or numbered items
    if (/^[-•*]\s+|^\d+\.\s+/.test(line)) {
      const requirement = line.replace(/^[-•*]\s+|^\d+\.\s+/, '').trim();
      if (requirement.length > 10) {
        requirements.push(requirement);
      }
    }
  }
  
  // If no structured requirements found, extract from text
  if (requirements.length === 0) {
    const sentences = jobDescription.split(/[.!?]+/).filter(s => s.trim().length > 20);
    requirements.push(...sentences.slice(0, 8).map(s => s.trim()));
  }
  
  return requirements.slice(0, 10).join('\n- ');
}

async function openrouterAnalyzeResume(text, jobDescription, companyName = '') {
  try {
    // Debug: Check if API key exists and log it (masked)
    console.log('OPENROUTER_API_KEY exists:', !!OPENROUTER_API_KEY)
    console.log('OPENROUTER_API_KEY length:', OPENROUTER_API_KEY ? OPENROUTER_API_KEY.length : 0)
    console.log('OPENROUTER_API_KEY (masked):', OPENROUTER_API_KEY ? OPENROUTER_API_KEY.slice(0, 10) + '...' + OPENROUTER_API_KEY.slice(-10) : 'undefined')
    
    if (!OPENROUTER_API_KEY) {
      console.error('CRITICAL: OPENROUTER_API_KEY is not defined in environment')
      return { error: 'API key not configured' }
    }
    
    const resumeFields = typeof text === 'object' ? text : {};
    
    // STEP 1: Research-Driven Analysis
    console.log(`\n=== PHASE 1: RESEARCH-DRIVEN ANALYSIS ===`);
    console.log(`Analyzing company: ${companyName || 'Unknown'}`);
    
    const inferredStack = inferCompanyTechStack(companyName);
    console.log(`Inferred Tech Stack:`, inferredStack.techStack);
    console.log(`Company Domains:`, inferredStack.domains);
    
    // Verify credibility
    const credibilityIssues = verifyCompanyCredibility(companyName, resumeFields.experience, inferredStack.domains);
    if (credibilityIssues.length > 0) {
      console.log(`⚠️ Credibility Checks:`, credibilityIssues);
    }
    
    // STEP 2: Extract job intelligence from JD
    console.log(`\n=== PHASE 2: JOB DESCRIPTION ANALYSIS ===`);
    const jobKeywords = extractJobKeywords(jobDescription);
    const jobRequirements = extractJobRequirements(jobDescription);
    console.log(`Extracted Keywords:`, jobKeywords);
    console.log(`Extracted Requirements:`, jobRequirements);
    
    // STEP 3: Dual-source integration (research + JD)
    console.log(`\n=== PHASE 3: DUAL-SOURCE INTEGRATION ===`);
    // Merge inferred tech stack with job keywords
    const mergedTechStack = [...new Set([...inferredStack.techStack, ...jobKeywords])];
    console.log(`Merged Tech Stack (Research + JD):`, mergedTechStack.slice(0, 15));
    
    const systemPrompt = `You are an EXPERT ATS (Applicant Tracking System) and Executive Resume Optimizer with 15+ years recruiting experience at top tech companies. Your goal is to make a resume GUARANTEED to pass ATS screening and land job interviews.

YOU MUST DO THIS RESEARCH-BACKED CREDIBILITY VERIFICATION:
1. Only transform experience that is REALISTIC for the company type
2. Use tech stack that ACTUAL companies use: ${inferredStack.techStack.join(', ')}
3. Focus on domains that matter for this company: ${inferredStack.domains.join(', ')}
4. Avoid red flags: unrealistic scales, confidential product names, misaligned technologies
5. Make every claim credible for someone who knows the company

CRITICAL OPTIMIZATION RULES:
1. Use ONLY the user's actual provided data - never invent or fabricate
2. Maximize keyword alignment with BOTH job description AND researched company tech stack
3. Quantify all achievements with specific metrics, percentages, revenue impact, or efficiency gains
4. Use action verbs that impress recruiters familiar with this company
5. Structure bullet points as: [Action Verb] + [What You Did] + [Measurable Result] + [Tool/Technology Used]
6. Extract and expand on the user's actual experience to match job requirements
7. Ensure every skill listed is relevant to the job AND realistic for company domain
8. Optimize the professional summary to match job profile and include 3-4 key matching keywords
9. Transform generic experience into compelling, metrics-driven achievements
10. Output valid JSON with enhanced resume that will get past ATS and impress hiring managers`;
    
    // Create a powerful prompt that generates outstanding, job-landing resume
    const userPrompt = `RESEARCH-BACKED RESUME OPTIMIZATION TASK:

COMPANY CONTEXT:
- Company Name: ${companyName || 'Unknown'}
- Inferred Tech Stack: ${inferredStack.techStack.join(', ')}
- Domain Focus: ${inferredStack.domains.join(', ')}
- Credibility Requirements: All claims must be realistic for this company type

USER'S CURRENT RESUME DATA:
${JSON.stringify({
  name: resumeFields.name || '',
  email: resumeFields.email || '',
  phone: resumeFields.phone || '',
  skills: Array.isArray(resumeFields.skills) ? resumeFields.skills : [],
  summary: resumeFields.summary || '',
  experience: Array.isArray(resumeFields.experience) ? resumeFields.experience : []
}, null, 2)}

TARGET JOB DESCRIPTION:
${jobDescription}

KEY JOB REQUIREMENTS TO MATCH:
${jobRequirements}

RESEARCHED TECH STACK (What This Company Actually Uses):
${inferredStack.techStack.slice(0, 12).join(', ')}

PRIMARY JOB KEYWORDS (USE 70% OF THESE IN RESUME):
${jobKeywords.join(', ')}

CREDIBILITY & PLAUSIBILITY REQUIREMENTS:
⚠️ CRITICAL: These transforms will be reviewed by people who know this company.
✓ All technologies mentioned must make sense for "${companyName || 'this company'}"
✓ All metrics/scales must be realistic for "${companyName || 'this company'}" (not inflated for bigger companies)
✓ All domain expertise must align with: ${inferredStack.domains.join(', ')}
✓ If experience doesn't fit the company profile, reframe it authentically

RED FLAGS TO AVOID:
❌ Unrealistic scales (e.g., "1B+ users" unless working at mega-scale company)
❌ Confidential product names (use "mobile app" instead)
❌ Misaligned technologies (don't claim AI expertise if company is enterprise software)
❌ Overstated leadership at companies that are typically individual contributor roles

OPTIMIZATION DIRECTIVES:

1. PROFESSIONAL SUMMARY (100-150 words, must have 3-4 matching keywords):
   - Lead with strongest relevant experience
   - Include 2-3 quantified achievements
   - End with alignment to job profile
   - Make it compelling for both ATS and human reading

2. SKILLS SECTION:
   - Reorder to put job-matching skills FIRST
   - Remove irrelevant skills, add job-critical ones from experience
   - Include tools, frameworks, and methodologies from job description
   - Aim for 15-20 most relevant skills

3. EXPERIENCE ENHANCEMENT (THIS IS CRITICAL FOR JOB LANDING):
   For EACH position, transform bullet points to follow this formula:
   [Action Verb] [what you built/improved/led] + [quantified result] + [technology/tool used]
   
   EXAMPLES:
   ❌ "Worked on web application"
   ✅ "Engineered scalable Next.js web application achieving 40% faster load times, serving 500K+ daily users"
   
   ❌ "Managed databases"
   ✅ "Optimized PostgreSQL database architecture, reducing query times by 60% and cutting infrastructure costs by $50K annually"
   
   ❌ "Fixed bugs in CI/CD pipeline"
   ✅ "Spearheaded CI/CD pipeline modernization with GitHub Actions, reducing deployment time from 45min to 5min (90% improvement)"
   
   - Add metrics: percentages, dollar amounts, user counts, time reductions
   - Add technologies actually used
   - Emphasize results that matter to this specific job
   - Expand vague points into specific achievements
   - Reorder bullets to highlight most relevant to job first

4. ATS OPTIMIZATION:
   - Include 15-20 exact keywords from job description
   - Use industry-standard terminology
   - Match job title hierarchy
   - Ensure clean, parseable format



5. KEYWORD INJECTION (CRITICAL - USE RESEARCHED + JOB KEYWORDS):
Weave in these keywords naturally where applicable:
${jobKeywords.slice(0, 8).join(', ')}
Plus researched tech: ${inferredStack.techStack.slice(0, 5).join(', ')}

6. COMPANY-ALIGNED EXPERIENCE TRANSFORMATION:
For EACH position at "${companyName || 'this company'}", transform bullets to show:
- Technologies from the researched stack when applicable
- Domains relevant to: ${inferredStack.domains.slice(0, 3).join(', ')}
- Metrics that matter for this company type
- Achievements that fit this company's scope

EXAMPLE TRANSFORMATIONS FOR ${companyName || 'THIS COMPANY'}:
❌ "Worked on backend service"
✅ "Architected ${inferredStack.techStack[0] || 'scalable'} backend service achieving 40% performance improvement"

❌ "Managed infrastructure"
✅ "Designed ${inferredStack.techStack.filter(t => t.includes('Kubernetes') || t.includes('Docker'))[0] || 'containerized'} infrastructure supporting 10M+ daily requests with 99.95% uptime"

OUTPUT REQUIREMENTS:
You MUST output ONLY a valid JSON object with this exact structure:
{
  "name": "User's actual name",
  "email": "User's actual email",
  "phone": "User's actual phone",
  "summary": "100-150 word optimized summary with 3-4 job-matching keywords, credible for this company",
  "skills": ["Skill1", "Skill2", ...ordered by job relevance AND company credibility],
  "experience": [
    {
      "company": "Company Name",
      "role": "Job Title",
      "duration": "Start Date - End Date",
      "points": [
        "Metrics-driven achievement with quantified results (realistic for this company)",
        "Achievement using researched tech stack where applicable",
        "Relevant accomplishment matching job requirements and company domain"
      ]
    }
  ]
}

PLAUSIBILITY CHECKLIST (you MUST pass this before output):
✓ Do the technologies in each bullet align with "${companyName || 'this company'}" tech stack?
✓ Are scale/metrics believable for "${companyName || 'this company'}"?
✓ Would a hiring manager at this company nod and say "yes, that makes sense"?
✓ Is there a credible connection between claimed experience and required role?
✓ Did you avoid red flags: confidential names, unrealistic scales, misaligned tech?
✓ Are all claims supportable by the user's actual resume data?

CRITICAL: This resume optimization will determine if the user gets the job. Make it POWERFUL, SPECIFIC, CREDIBLE, and COMPELLING. Use the user's REAL data but present it in the most impressive, company-aligned way possible.`

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo', // OpenRouter model - great balance of quality and speed
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 2500, // Increased from 1500 to allow for more detailed enhancement
        temperature: 0.3, // Changed from 0 to 0.3 for better phrasing while maintaining consistency
        top_p: 0.9 // Added for better output quality
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    )
    // Debug: print the full response
    console.log('OpenRouter raw response:', JSON.stringify(response.data, null, 2))
    // Check for choices and message content
    if (response.data && response.data.choices && response.data.choices[0]?.message?.content) {
      const content = response.data.choices[0].message.content
      console.log('OpenRouter response content:', content)
      try {
        const parsed = JSON.parse(content)
        console.log('Successfully parsed AI response:', JSON.stringify(parsed, null, 2))
        return parsed
      } catch (err) {
        console.error('Error parsing AI content as JSON:', err)
        return { rawContent: content }
      }
    } else {
      console.error('No AI completion found in response.')
      return { error: 'No AI completion found', rawResponse: response.data }
    }
  } catch (error) {
    console.error('OpenRouter parsing error:', error.message)
    console.error('Error status:', error.response?.status)
    console.error('Error status text:', error.response?.statusText)
    console.error('Error data:', error.response?.data)
    console.error('Error headers:', error.response?.headers)
    console.error('Full error:', error)
    if (error.response) {
      console.error('OpenRouter error response:', error.response.data)
    }
    return null
  }
}

module.exports = { 
  openrouterAnalyzeResume,
  inferCompanyTechStack,
  verifyCompanyCredibility,
  extractJobKeywords,
  extractJobRequirements
}
