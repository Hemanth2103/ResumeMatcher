// Test the end-to-end resume upload and parsing flow
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5000/api';

async function testResumeUploadFlow() {
  try {
    console.log('='.repeat(80));
    console.log('TESTING RESUME UPLOAD AND PARSING FLOW');
    console.log('='.repeat(80));
    
    // Step 1: Upload resume
    console.log('\n[STEP 1] Uploading resume file...');
    const resumePath = path.join(__dirname, 'server', 'uploads', 'resume-1760846599000-277763005.pdf');
    
    if (!fs.existsSync(resumePath)) {
      console.error('Resume file not found:', resumePath);
      return;
    }
    
    const formData = new FormData();
    formData.append('resume', fs.createReadStream(resumePath));
    formData.append('jobDescription', 'Full Stack Engineer with 5+ years experience in Python, JavaScript, AWS, Docker. Expert in CI/CD, Microservices, DevOps.');
    
    const uploadResponse = await axios.post(`${API_URL}/resume/upload`, formData, {
      headers: formData.getHeaders()
    });
    
    console.log('✅ Resume uploaded successfully');
    console.log('Response:', JSON.stringify(uploadResponse.data, null, 2));
    
    const resumeId = uploadResponse.data.resume?._id || uploadResponse.data._id;
    console.log('Resume ID:', resumeId);
    
    if (!resumeId) {
      console.error('❌ No resume ID returned');
      return;
    }
    
    // Step 2: Wait a moment for processing
    console.log('\n[STEP 2] Waiting for background processing...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Step 3: Fetch the uploaded resume to verify parsing
    console.log('\n[STEP 3] Fetching parsed resume data...');
    const fetchResponse = await axios.get(`${API_URL}/resume/${resumeId}`);
    
    console.log('✅ Resume fetched successfully');
    const parsedResume = fetchResponse.data.resume || fetchResponse.data;
    
    console.log('\nParsed Resume Data:');
    console.log(`  Name: ${parsedResume.name}`);
    console.log(`  Email: ${parsedResume.email}`);
    console.log(`  Phone: ${parsedResume.phone}`);
    console.log(`  Summary Length: ${parsedResume.summary ? parsedResume.summary.length : 0} chars`);
    console.log(`  Skills Count: ${parsedResume.skills ? parsedResume.skills.length : 0}`);
    console.log(`  Experience Count: ${parsedResume.experience ? parsedResume.experience.length : 0}`);
    console.log(`  Education Count: ${parsedResume.education ? parsedResume.education.length : 0}`);
    
    if (parsedResume.summary) {
      console.log(`\n  Summary: ${parsedResume.summary.substring(0, 100)}...`);
    }
    
    if (parsedResume.experience && parsedResume.experience.length > 0) {
      console.log('\n  Experience Entries:');
      parsedResume.experience.forEach((exp, idx) => {
        console.log(`    ${idx + 1}. ${exp.title || 'N/A'} at ${exp.company || 'N/A'} (${exp.duration || 'N/A'})`);
      });
    }
    
    // Step 4: Test analysis if resume ID exists
    console.log('\n[STEP 4] Triggering AI analysis...');
    const analysisPayload = {
      resumeId: resumeId,
      jobDescription: 'Full Stack Engineer with 5+ years experience in Python, JavaScript, AWS, Docker. Expert in CI/CD, Microservices, DevOps.'
    };
    
    console.log('Analysis payload:', JSON.stringify(analysisPayload));
    
    try {
      const analysisResponse = await axios.post(`${API_URL}/analysis/analyze`, analysisPayload);
      console.log('✅ Analysis triggered successfully');
      console.log('Analysis Response:', JSON.stringify(analysisResponse.data, null, 2));
    } catch (error) {
      console.log('⚠️  Analysis failed (may be due to API key):', error.response?.data?.error || error.message);
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('TEST COMPLETED');
    console.log('='.repeat(80));
    
  } catch (error) {
    console.error('❌ Error during testing:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

testResumeUploadFlow();
