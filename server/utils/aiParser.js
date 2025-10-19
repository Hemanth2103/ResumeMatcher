const axios = require('axios')

/**
 * Use Hugging Face Inference API for Named Entity Recognition (NER)
 * This is free for testing and works well for resumes
 */
async function aiParseResume(text) {
  try {
    const response = await axios.post(
      'https://api-inference.huggingface.co/models/dbmdz/bert-large-cased-finetuned-conll03-english',
      { inputs: text },
      {
        headers: {
          'Authorization': '', // No token needed for free tier
          'Content-Type': 'application/json'
        }
      }
    )
    // Response contains entities: { entity_group, score, word, start, end }
    return response.data
  } catch (error) {
    console.error('AI parsing error:', error.message)
    return []
  }
}

module.exports = { aiParseResume }
