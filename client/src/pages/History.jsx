import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { analysisAPI } from '../services/api'
import { Loader, FileText, TrendingUp, Calendar, Eye } from 'lucide-react'

export default function History() {
  const { data: analysesData, isLoading } = useQuery({
    queryKey: ['analyses'],
    queryFn: () => analysisAPI.getUserAnalyses(),
  })

  const analyses = analysesData?.data?.analyses || []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analysis History</h1>
        <p className="text-gray-600 mt-2">
          View all your previous resume analyses and track your improvements.
        </p>
      </div>

      {analyses.length === 0 ? (
        <div className="card text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No analyses yet</h3>
          <p className="text-gray-600 mb-6">
            Upload your first resume to get started with ATS optimization
          </p>
          <Link to="/upload" className="btn-primary inline-block">
            Upload Resume
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {analyses.map((analysis) => (
            <Link
              key={analysis._id}
              to={`/results/${analysis._id}`}
              className="card hover:shadow-lg transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                    <FileText className="w-6 h-6 text-primary-600" />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                      {analysis.resume?.originalFileName || 'Resume Analysis'}
                    </h3>
                    <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(analysis.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="w-4 h-4" />
                        <span>{analysis.suggestions?.length || 0} suggestions</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <div className={`text-3xl font-bold ${getScoreColorClass(analysis.atsScore?.overall)}`}>
                      {analysis.atsScore?.overall || 0}%
                    </div>
                    <div className="text-sm text-gray-600">ATS Score</div>
                  </div>
                  
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                    <Eye className="w-5 h-5 text-gray-600 group-hover:text-primary-600 transition-colors" />
                  </div>
                </div>
              </div>

              {/* Score bars */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-4 gap-3">
                  {analysis.atsScore?.breakdown && Object.entries({
                    'Keywords': analysis.atsScore.breakdown.keywordMatch,
                    'Skills': analysis.atsScore.breakdown.skillsAlignment,
                    'Experience': analysis.atsScore.breakdown.experienceRelevance,
                    'Format': analysis.atsScore.breakdown.formatCompatibility
                  }).map(([label, score]) => (
                    <div key={label}>
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span>{label}</span>
                        <span className="font-medium">{score}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getScoreBarColor(score)}`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function getScoreColorClass(score) {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

function getScoreBarColor(score) {
  if (score >= 80) return 'bg-green-500'
  if (score >= 60) return 'bg-yellow-500'
  return 'bg-red-500'
}
