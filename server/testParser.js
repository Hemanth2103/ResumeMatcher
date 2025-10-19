// Quick test to verify resume parser improvements
const { extractTextFromFile, parseResumeText } = require('./utils/resumeParser');
const path = require('path');

async function testParser() {
  try {
    // Use the most recent resume file
    const resumePath = path.join(__dirname, 'uploads', 'resume-1760846599000-277763005.pdf');
    
    console.log('Testing resume parser with:', resumePath);
    console.log('='.repeat(80));
    
    // Extract text
    const text = await extractTextFromFile(resumePath, 'application/pdf');
    console.log('Extracted text length:', text.length);
    console.log('First 500 chars:');
    console.log(text.substring(0, 500));
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Parse resume
    const parsed = await parseResumeText(text);
    
    console.log('PARSED RESUME DATA:');
    console.log(JSON.stringify(parsed, null, 2));
    console.log('\n' + '='.repeat(80) + '\n');
    
    console.log('SUMMARY OF EXTRACTED DATA:');
    console.log(`Name: ${parsed.name}`);
    console.log(`Email: ${parsed.email}`);
    console.log(`Phone: ${parsed.phone}`);
    console.log(`Summary Length: ${parsed.summary ? parsed.summary.length : 0} chars`);
    console.log(`Skills Count: ${parsed.skills.length}`);
    console.log(`Experience Count: ${parsed.experience.length}`);
    console.log(`Education Count: ${parsed.education.length}`);
    console.log(`Projects Count: ${parsed.projects.length}`);
    
    if (parsed.summary) {
      console.log(`\nExtracted Summary:\n${parsed.summary}\n`);
    }
    
    if (parsed.experience.length > 0) {
      console.log('\nExtracted Experience:');
      parsed.experience.forEach((exp, idx) => {
        console.log(`\n${idx + 1}. ${exp.title || 'N/A'}`);
        console.log(`   Company: ${exp.company || 'N/A'}`);
        console.log(`   Duration: ${exp.duration || 'N/A'}`);
        if (exp.points && exp.points.length > 0) {
          console.log(`   Points: ${exp.points.length}`);
          exp.points.slice(0, 3).forEach(p => console.log(`     - ${p.substring(0, 80)}`));
        }
      });
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error(error.stack);
  }
}

testParser();
