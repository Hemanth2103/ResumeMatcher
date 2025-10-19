import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { resumeAPI, analysisAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Loader, FileText, Sparkles } from 'lucide-react'

export default function AnalyzeResume() {
  const { resumeId } = useParams()
  const navigate = useNavigate()
  const [jobDescription, setJobDescription] = useState('')
  const [analyzing, setAnalyzing] = useState(false)

  const { data: resumeData, isLoading } = useQuery({
    queryKey: ['resume', resumeId],
    queryFn: () => resumeAPI.getResume(resumeId),
  })

  const resume = resumeData?.data?.resume

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please enter a job description')
      return
    }

    if (jobDescription.length < 100) {
      toast.error('Job description is too short. Please provide more details.')
      return
    }

    setAnalyzing(true)
    try {
      const response = await analysisAPI.analyzeResume(resumeId, jobDescription)
      toast.success('Analysis completed successfully!')
      navigate(`/results/${response.data.analysis.id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error analyzing resume')
    } finally {
      setAnalyzing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analyze Resume</h1>
        <p className="text-gray-600 mt-2">
          Enter the job description to compare with your resume and get ATS optimization suggestions.
        </p>
      </div>

      {/* Resume Info */}
      <div className="card bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{resume?.originalFileName}</h3>
            <p className="text-sm text-gray-600">
              Uploaded on {new Date(resume?.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Resume Preview */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Resume Preview</h3>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 max-h-60 overflow-y-auto">
          {resume?.parsedData && (
            <div className="space-y-4 text-sm">
              {resume.parsedData.name && (
                <div>
                  <p className="font-semibold text-gray-900">{resume.parsedData.name}</p>
                  <p className="text-gray-600">{resume.parsedData.email}</p>
                  <p className="text-gray-600">{resume.parsedData.phone}</p>
                </div>
              )}
              
              {resume.parsedData.skills && resume.parsedData.skills.length > 0 && (
                <div>
                  <p className="font-semibold text-gray-900 mb-2">Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {resume.parsedData.skills.slice(0, 10).map((skill, idx) => (
                      <span key={idx} className="badge-info">
                        {skill}
                      </span>
                    ))}
                    {resume.parsedData.skills.length > 10 && (
                      <span className="text-gray-500">
                        +{resume.parsedData.skills.length - 10} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Job Description Input */}
      <div className="card">
        <label className="block font-semibold text-gray-900 mb-3">
          Job Description *
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          className="input-field min-h-[300px] font-mono text-sm"
          placeholder="Paste the complete job description here...

Example:
We are looking for a Senior Software Engineer to join our team...

Requirements:
- 5+ years of experience in software development
- Strong knowledge of React, Node.js, and MongoDB
- Experience with cloud platforms (AWS, Azure, or GCP)
..."
        />
        <p className="mt-2 text-sm text-gray-600">
          {jobDescription.length} characters • Minimum 100 characters required
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-4">
        <button
          onClick={handleAnalyze}
          disabled={analyzing || !jobDescription.trim() || jobDescription.length < 100}
          className="flex-1 btn-primary flex items-center justify-center space-x-2"
        >
          {analyzing ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Analyze with AI</span>
            </>
          )}
        </button>
        <button
          onClick={() => navigate('/upload')}
          disabled={analyzing}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>

      {/* Tips */}
      <div className="card bg-yellow-50 border-yellow-200">
        <h3 className="font-semibold text-gray-900 mb-3">💡 Pro Tips</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Copy the entire job description including requirements and responsibilities</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>More detailed job descriptions lead to better analysis results</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>The AI will identify missing keywords and suggest improvements</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
