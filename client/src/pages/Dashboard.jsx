import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { resumeAPI, analysisAPI } from '../services/api'
import { Upload, FileText, TrendingUp, Award, ArrowRight } from 'lucide-react'

export default function Dashboard() {
  const { data: resumes } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumeAPI.getUserResumes(),
  })

  const { data: analyses } = useQuery({
    queryKey: ['analyses'],
    queryFn: () => analysisAPI.getUserAnalyses(),
  })

  const resumeCount = resumes?.data?.count || 0
  const analysisCount = analyses?.data?.count || 0
  const latestAnalysis = analyses?.data?.analyses?.[0]
  const averageScore = analyses?.data?.analyses?.length
    ? Math.round(
        analyses.data.analyses.reduce((sum, a) => sum + (a.atsScore?.overall || 0), 0) /
          analyses.data.analyses.length
      )
    : 0

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Here's an overview of your resume optimization journey.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Resumes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{resumeCount}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Analyses Done</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{analysisCount}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average ATS Score</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{averageScore}%</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Latest Score</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {latestAnalysis?.atsScore?.overall || 0}%
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            to="/upload"
            className="flex items-center justify-between p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                <Upload className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Upload New Resume</h3>
                <p className="text-sm text-gray-600">Start a new analysis</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
          </Link>

          <Link
            to="/history"
            className="flex items-center justify-between p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                <FileText className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">View History</h3>
                <p className="text-sm text-gray-600">See past analyses</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      {latestAnalysis && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <Link
            to={`/results/${latestAnalysis._id}`}
            className="block p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">
                    {latestAnalysis.resume?.originalFileName || 'Resume Analysis'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {new Date(latestAnalysis.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary-600">
                  {latestAnalysis.atsScore?.overall}%
                </div>
                <p className="text-sm text-gray-600">ATS Score</p>
              </div>
            </div>
          </Link>
        </div>
      )}
    </div>
  )
}
