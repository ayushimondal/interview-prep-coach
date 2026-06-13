import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FileDropzone from '../components/FileDropzone'
import { uploadFiles } from '../api/client'
import useSessionStore from '../store/sessionStore'

function Upload() {
  const navigate                  = useNavigate()
  const { setSessionId }          = useSessionStore()
  const [resumeFile, setResumeFile] = useState(null)
  const [jdFile, setJdFile]         = useState(null)
  const [status, setStatus]         = useState('idle')
  const [message, setMessage]       = useState('')

  const handleUpload = async () => {
    if (!resumeFile || !jdFile) {
      setMessage('Please select both files before uploading.')
      setStatus('error')
      return
    }

    setStatus('loading')
    setMessage('')

    try {
      const res = await uploadFiles(resumeFile, jdFile)
      const { session_id } = res.data
      setSessionId(session_id)
      navigate('/interview')
    } catch (err) {
      setStatus('error')
      setMessage(err.response?.data?.error || 'Something went wrong.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-lg">

        <h1 className="text-3xl font-bold mb-1 text-indigo-400">Interview Prep Coach</h1>
        <p className="text-gray-400 mb-8 text-sm">Upload your resume and the job description to get started.</p>

        <div className="flex flex-col gap-4 mb-6">
          <FileDropzone label="Your Resume" file={resumeFile} onFileSelect={setResumeFile} />
          <FileDropzone label="Job Description" file={jdFile} onFileSelect={setJdFile} />
        </div>

        <button
          onClick={handleUpload}
          disabled={status === 'loading'}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all"
        >
          {status === 'loading' ? 'Processing…' : 'Upload & Analyse'}
        </button>

        {message && (
          <p className={`mt-4 text-sm text-center ${status === 'error' ? 'text-red-400' : 'text-green-400'}`}>
            {message}
          </p>
        )}

      </div>
    </div>
  )
}

export default Upload