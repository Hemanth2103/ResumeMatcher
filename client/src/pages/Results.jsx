import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { analysisAPI, generateAPI } from '../services/api'
import toast from 'react-hot-toast'
import { 
  Loader, Download, TrendingUp, AlertCircle, 
  CheckCircle, XCircle, Lightbulb, Award, Upload, Sparkles
} from 'lucide-react'
import {
  RadialBarChart, RadialBar, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'

export default function Results() {
  const { analysisId } = useParams()

  const { data: analysisData, isLoading } = useQuery({
    queryKey: ['analysis', analysisId],
    queryFn: () => analysisAPI.getAnalysis(analysisId),
  })

  // Fetch optimized resume data to show potential score
  const { data: optimizedData } = useQuery({
    queryKey: ['optimized', analysisId],
    queryFn: () => generateAPI.generateOptimizedResume(analysisId),
    enabled: !!analysisId,
  })

  const analysis = analysisData?.data?.analysis
  const optimizedResume = optimizedData?.data?.optimizedResume

  const handleDownload = async () => {
    try {
      toast.loading('Generating optimized resume...')
      const response = await generateAPI.downloadOptimizedResume(analysisId)
      
      // Create blob and download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `optimized_resume_${Date.now()}.txt`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      
      toast.dismiss()
      toast.success('✨ Optimized resume downloaded successfully!')
    } catch (error) {
      toast.dismiss()
      console.error('Download error:', error)
      toast.error(error.response?.data?.message || 'Error downloading resume. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  const scoreData = [
    {
      name: 'ATS Score',
      value: analysis?.atsScore?.overall || 0,
      fill: getScoreColor(analysis?.atsScore?.overall || 0),
    },
  ]

  const breakdownData = analysis?.atsScore?.breakdown ? [
    { name: 'Keywords', score: analysis.atsScore.breakdown.keywordMatch },
    { name: 'Skills', score: analysis.atsScore.breakdown.skillsAlignment },
    { name: 'Experience', score: analysis.atsScore.breakdown.experienceRelevance },
    { name: 'Format', score: analysis.atsScore.breakdown.formatCompatibility },
  ] : []

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header with Action Buttons */}
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analysis Results</h1>
          <p className="text-gray-600 mt-2">
            Analyzed on {new Date(analysis?.createdAt).toLocaleDateString()}
          </p>
        </div>
        
        {/* Prominent Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={handleDownload} 
            className="btn-primary flex items-center justify-center space-x-2 py-4 text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
          >
            <Download className="w-6 h-6" />
            <span>Download Optimized Resume</span>
          </button>
          
          <Link 
            to="/upload" 
            className="btn-secondary flex items-center justify-center space-x-2 py-4 text-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
          >
            <Upload className="w-6 h-6" />
            <span>Analyze Another Resume</span>
          </Link>
          
          <Link 
            to="/history" 
            className="btn-secondary flex items-center justify-center space-x-2 py-4 text-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
          >
            <TrendingUp className="w-6 h-6" />
            <span>View History</span>
          </Link>
        </div>
      </div>

      {/* ATS Score Card */}
      <div className="card bg-gradient-to-br from-primary-500 to-primary-700 text-white">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col justify-center">
            <div className="flex items-center space-x-3 mb-4">
              <Award className="w-8 h-8" />
              <h2 className="text-2xl font-bold">Current ATS Score</h2>
            </div>
            <div className="text-6xl font-bold mb-2">
              {analysis?.atsScore?.overall || 0}%
            </div>
            <p className="text-primary-100 text-lg">
              {getScoreMessage(analysis?.atsScore?.overall || 0)}
            </p>
          </div>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="60%"
                outerRadius="100%"
                barSize={20}
                data={scoreData}
                startAngle={180}
                endAngle={0}
              >
                <RadialBar
                  minAngle={15}
                  background
                  clockWise
                  dataKey="value"
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Optimized Score Comparison */}
      {optimizedResume && (
        <div className="card bg-gradient-to-br from-green-500 to-emerald-700 text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col justify-center">
              <div className="flex items-center space-x-2 mb-3">
                <Sparkles className="w-6 h-6" />
                <h3 className="text-xl font-bold">After Optimization</h3>
              </div>
              <div className="text-5xl font-bold mb-2">
                {optimizedResume.optimizedAtsScore}%
              </div>
              <p className="text-green-100">Estimated optimized score</p>
            </div>
            
            <div className="flex flex-col justify-center items-center border-l border-r border-green-400/30 px-6">
              <div className="text-3xl font-bold mb-2">
                +{optimizedResume.scoreImprovement}%
              </div>
              <p className="text-green-100 text-center">Score Improvement</p>
            </div>
            
            <div className="flex flex-col justify-center">
              <h4 className="font-semibold mb-3 flex items-center space-x-2">
                <CheckCircle className="w-5 h-5" />
                <span>Key Improvements</span>
              </h4>
              <ul className="space-y-2 text-sm text-green-100">
                {optimizedResume.improvements?.slice(0, 3).map((imp, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-green-300">•</span>
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Score Breakdown */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Score Breakdown</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={breakdownData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="score" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Skills Match */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-gray-900">Matched Skills</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis?.matching?.matchedSkills?.map((skill, idx) => (
              <span key={idx} className="badge-success">
                {skill}
              </span>
            ))}
            {(!analysis?.matching?.matchedSkills || analysis.matching.matchedSkills.length === 0) && (
              <p className="text-sm text-gray-500">No matched skills found</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-2 mb-4">
            <XCircle className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-gray-900">Missing Skills</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis?.matching?.missingSkills?.slice(0, 10).map((skill, idx) => (
              <span key={idx} className="badge-error">
                {skill}
              </span>
            ))}
            {(!analysis?.matching?.missingSkills || analysis.matching.missingSkills.length === 0) && (
              <p className="text-sm text-gray-500">No missing skills</p>
            )}
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-6">
          <Lightbulb className="w-6 h-6 text-yellow-600" />
          <h3 className="text-xl font-semibold text-gray-900">Improvement Suggestions</h3>
        </div>
        <div className="space-y-4">
          {analysis?.suggestions?.map((suggestion, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-lg border-l-4 ${
                suggestion.priority === 'high'
                  ? 'bg-red-50 border-red-500'
                  : suggestion.priority === 'medium'
                  ? 'bg-yellow-50 border-yellow-500'
                  : 'bg-blue-50 border-blue-500'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${
                        suggestion.priority === 'high'
                          ? 'bg-red-200 text-red-800'
                          : suggestion.priority === 'medium'
                          ? 'bg-yellow-200 text-yellow-800'
                          : 'bg-blue-200 text-blue-800'
                      }`}
                    >
                      {suggestion.priority.toUpperCase()}
                    </span>
                    <h4 className="font-semibold text-gray-900">{suggestion.title}</h4>
                  </div>
                  <p className="text-sm text-gray-700">{suggestion.description}</p>
                </div>
                <div className="ml-4 text-right">
                  <div className="text-sm font-semibold text-gray-900">+{suggestion.impact}%</div>
                  <div className="text-xs text-gray-500">Impact</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions Summary */}
      <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center space-x-3 mb-4">
          <Sparkles className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-900">Next Steps</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <Download className="w-8 h-8 text-primary-600 mb-2" />
            <h4 className="font-semibold text-gray-900 mb-1">Download Optimized</h4>
            <p className="text-sm text-gray-600">Get your ATS-optimized resume with incorporated keywords and improvements</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <Upload className="w-8 h-8 text-green-600 mb-2" />
            <h4 className="font-semibold text-gray-900 mb-1">Try Another Resume</h4>
            <p className="text-sm text-gray-600">Test different resume versions or target different job descriptions</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <TrendingUp className="w-8 h-8 text-purple-600 mb-2" />
            <h4 className="font-semibold text-gray-900 mb-1">Track Progress</h4>
            <p className="text-sm text-gray-600">View your analysis history and see how your scores improve over time</p>
          </div>
        </div>
      </div>

      {/* Resume Content Preview */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">AI-Optimized Resume Preview</h3>
        <div className="space-y-4">
          <div><span className="font-semibold text-gray-900">Name:</span> <span className="text-gray-700">{analysis?.aiOptimizedResume?.name || analysis?.resume?.parsedData?.name || 'Not found'}</span></div>
          <div><span className="font-semibold text-gray-900">Email:</span> <span className="text-gray-700">{analysis?.aiOptimizedResume?.email || analysis?.resume?.parsedData?.email || 'Not found'}</span></div>
          <div><span className="font-semibold text-gray-900">Phone:</span> <span className="text-gray-700">{analysis?.aiOptimizedResume?.phone || analysis?.resume?.parsedData?.phone || 'Not found'}</span></div>
          <div>
            <span className="font-semibold text-gray-900">Professional Summary:</span>
            <p className="text-gray-700 mt-2 p-3 bg-gray-50 rounded">{analysis?.aiOptimizedResume?.summary || analysis?.optimizedContent?.suggestedSummary || 'Not available'}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-900">Skills:</span>
            {(analysis?.aiOptimizedResume?.skills?.length || analysis?.optimizedContent?.suggestedSkills?.length) ? (
              <div className="flex flex-wrap gap-2 mt-2">
                {(analysis?.aiOptimizedResume?.skills || analysis?.optimizedContent?.suggestedSkills || []).map((skill, idx) => (
                  <span key={idx} className="badge-primary">
                    {skill}
                  </span>
                ))}
              </div>
            ) : <span className="text-gray-400 ml-2">None found</span>}
          </div>
          <div>
            <span className="font-semibold text-gray-900 block mb-2">Experience:</span>
            {(analysis?.aiOptimizedResume?.experience?.length) ? (
              <div className="space-y-3">
                {analysis.aiOptimizedResume.experience.map((exp, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded">
                    <div className="font-semibold text-gray-900">{exp.role}</div>
                    <div className="text-sm text-gray-600">{exp.company} | {exp.dates}</div>
                    {exp.points && exp.points.length > 0 && (
                      <ul className="list-disc ml-4 text-sm text-gray-700 mt-1">
                        {exp.points.map((point, pidx) => (
                          <li key={pidx}>{point}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            ) : <span className="text-gray-400 ml-2">None found</span>}
          </div>
        </div>
      </div>

      {/* Original Extracted Resume Preview */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Original Extracted Resume</h3>
        <div className="space-y-2">
          <div><span className="font-semibold">Name:</span> {analysis?.resume?.parsedData?.name || <span className="text-gray-400">Not found</span>}</div>
          <div><span className="font-semibold">Email:</span> {analysis?.resume?.parsedData?.email || <span className="text-gray-400">Not found</span>}</div>
          <div><span className="font-semibold">Phone:</span> {analysis?.resume?.parsedData?.phone || <span className="text-gray-400">Not found</span>}</div>
          <div><span className="font-semibold">Summary:</span> {analysis?.resume?.parsedData?.summary || <span className="text-gray-400">Not found</span>}</div>
          <div>
            <span className="font-semibold">Skills:</span>
            {analysis?.resume?.parsedData?.skills?.length ? (
              <ul className="list-disc ml-6 text-sm">
                {analysis.resume.parsedData.skills.map((skill, idx) => (
                  <li key={idx}>{skill}</li>
                ))}
              </ul>
            ) : <span className="text-gray-400 ml-2">None found</span>}
          </div>
          <div>
            <span className="font-semibold">Experience:</span>
            {analysis?.resume?.parsedData?.experience?.length ? (
              <ul className="list-disc ml-6 text-sm">
                {analysis.resume.parsedData.experience.map((exp, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{exp.title}</span> at {exp.company} ({exp.duration})<br />
                    <span className="text-gray-700">{exp.description}</span>
                  </li>
                ))}
              </ul>
            ) : <span className="text-gray-400 ml-2">None found</span>}
          </div>
          <div>
            <span className="font-semibold">Projects:</span>
            {analysis?.resume?.parsedData?.projects?.length ? (
              <ul className="list-disc ml-6 text-sm">
                {analysis.resume.parsedData.projects.map((proj, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{proj.title}</span><br />
                    <span className="text-gray-700">{proj.description}</span>
                  </li>
                ))}
              </ul>
            ) : <span className="text-gray-400 ml-2">None found</span>}
          </div>
          <div>
            <span className="font-semibold">Education:</span>
            {analysis?.resume?.parsedData?.education?.length ? (
              <ul className="list-disc ml-6 text-sm">
                {analysis.resume.parsedData.education.map((edu, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{edu.degree}</span> - {edu.institution} ({edu.year})
                  </li>
                ))}
              </ul>
            ) : <span className="text-gray-400 ml-2">None found</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

function getScoreColor(score) {
  if (score >= 80) return '#10b981'
  if (score >= 60) return '#f59e0b'
  return '#ef4444'
}

function getScoreMessage(score) {
  if (score >= 80) return 'Excellent! Your resume is highly optimized for ATS'
  if (score >= 60) return 'Good! Some improvements recommended'
  if (score >= 40) return 'Fair. Significant improvements needed'
  return 'Needs work. Follow suggestions to improve'
}
