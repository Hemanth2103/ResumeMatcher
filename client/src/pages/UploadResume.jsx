import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { resumeAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Upload, FileText, CheckCircle, X } from 'lucide-react'

export default function UploadResume() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filePreview, setFilePreview] = useState('')
  const [parsedData, setParsedData] = useState(null)
  const navigate = useNavigate()

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
  })

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first')
      return
    }

    setLoading(true)
    const formData = new FormData()
    formData.append('resume', file)

    try {
      const response = await resumeAPI.upload(formData)
      toast.success('Resume uploaded successfully!')
      setParsedData(response.data.resume.parsedData)
      navigate(`/analyze/${response.data.resume.id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error uploading resume')
    } finally {
      setLoading(false)
    }
  }

  const removeFile = () => {
    setFile(null)
  }

  useEffect(() => {
    if (file && file.type === 'text/plain') {
      const reader = new FileReader()
      reader.onload = (e) => {
        setFilePreview(e.target.result)
      }
      reader.readAsText(file)
    } else {
      setFilePreview('')
    }
  }, [file])

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Upload Resume</h1>
        <p className="text-gray-600 mt-2">
          Upload your resume to start the ATS analysis and optimization process.
        </p>
      </div>

      <div className="card">
        {!file ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <p className="text-lg font-medium text-gray-900">
                  {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume here'}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  or click to browse your files
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-gray-500">
                <span className="px-3 py-1 bg-gray-100 rounded-full">PDF</span>
                <span className="px-3 py-1 bg-gray-100 rounded-full">DOCX</span>
                <span className="px-3 py-1 bg-gray-100 rounded-full">DOC</span>
                <span className="px-3 py-1 bg-gray-100 rounded-full">TXT</span>
              </div>
              <p className="text-xs text-gray-500">Maximum file size: 5MB</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-primary-50 border border-primary-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-600">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={removeFile}
                className="p-2 hover:bg-primary-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="flex items-center space-x-2 text-sm text-green-700 bg-green-50 p-3 rounded-lg">
              <CheckCircle className="w-5 h-5" />
              <span>File ready to upload</span>
            </div>

            {/* Preview Section */}
            <div className="card bg-gray-50 border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">Resume Preview</h3>
              {parsedData ? (
                <div className="space-y-2">
                  <div><span className="font-semibold">Name:</span> {parsedData.name || <span className="text-gray-400">Not found</span>}</div>
                  <div><span className="font-semibold">Email:</span> {parsedData.email || <span className="text-gray-400">Not found</span>}</div>
                  <div><span className="font-semibold">Phone:</span> {parsedData.phone || <span className="text-gray-400">Not found</span>}</div>
                  <div><span className="font-semibold">Summary:</span> {parsedData.summary || <span className="text-gray-400">Not found</span>}</div>
                  <div>
                    <span className="font-semibold">Skills:</span>
                    {parsedData.skills?.length ? (
                      <ul className="list-disc ml-6 text-sm">
                        {parsedData.skills.slice(0, 10).map((skill, idx) => (
                          <li key={idx}>{skill}</li>
                        ))}
                        {parsedData.skills.length > 10 && (
                          <li className="text-gray-500">+{parsedData.skills.length - 10} more</li>
                        )}
                      </ul>
                    ) : <span className="text-gray-400 ml-2">None found</span>}
                  </div>
                  <div>
                    <span className="font-semibold">Experience:</span>
                    {parsedData.experience?.length ? (
                      <ul className="list-disc ml-6 text-sm">
                        {parsedData.experience.map((exp, idx) => (
                          <li key={idx} className="mb-2">
                            <div>
                              <span className="font-semibold">{exp.title}</span>
                              {exp.company && <> at <span className="font-semibold">{exp.company}</span></>}
                              {exp.duration && <> <span className="text-gray-500">({exp.duration})</span></>}
                            </div>
                            {exp.points?.length > 0 && (
                              <ul className="list-disc ml-6 text-xs text-gray-700">
                                {exp.points.map((point, pidx) => (
                                  <li key={pidx}>{point}</li>
                                ))}
                              </ul>
                            )}
                            {exp.keywords?.length > 0 && (
                              <div className="mt-1 text-xs text-blue-600">
                                <span className="font-semibold">Keywords:</span> {exp.keywords.join(', ')}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : <span className="text-gray-400 ml-2">None found</span>}
                  </div>
                  <div>
                    <span className="font-semibold">Projects:</span>
                    {parsedData.projects?.length ? (
                      <ul className="list-disc ml-6 text-sm">
                        {parsedData.projects.map((proj, idx) => (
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
                    {parsedData.education?.length ? (
                      <ul className="list-disc ml-6 text-sm">
                        {parsedData.education.map((edu, idx) => (
                          <li key={idx}>
                            <span className="font-semibold">{edu.degree}</span> - {edu.institution} ({edu.year})
                          </li>
                        ))}
                      </ul>
                    ) : <span className="text-gray-400 ml-2">None found</span>}
                  </div>
                </div>
              ) : file.type === 'text/plain' ? (
                <pre className="text-xs text-gray-700 max-h-64 overflow-auto whitespace-pre-wrap p-2 border rounded bg-white">
                  {filePreview || 'No preview available.'}
                </pre>
              ) : (
                <div className="text-sm text-gray-500">Preview available for .txt files only. For PDF/DOCX, preview will be shown after upload.</div>
              )}
            </div>

            <div className="flex space-x-4">
              <button
                onClick={handleUpload}
                disabled={loading}
                className="flex-1 btn-primary"
              >
                {loading ? 'Uploading...' : 'Upload & Continue'}
              </button>
              <button
                onClick={removeFile}
                disabled={loading}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-3">📝 Tips for Best Results</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Use a clean, well-formatted resume without images or complex layouts</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>PDF format is recommended for best text extraction</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Ensure all text is selectable (not scanned images)</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Include relevant keywords and skills in your experience descriptions</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
