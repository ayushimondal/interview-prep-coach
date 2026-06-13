import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useSessionStore from '../store/sessionStore'
import ScorePanel from '../components/ScorePanel'
import api from '../api/client'

function Scorecard() {
  const navigate = useNavigate()
  const {
    sessionId, questions, answers,
    evaluations, setEvaluations, reset
  } = useSessionStore()

  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    if (!sessionId || questions.length === 0) {
      navigate('/')
      return
    }

    // Build the evaluations payload
    const payload = {
      session_id: sessionId,
      evaluations: questions.map((q, i) => ({
        question: q,
        answer:   answers[i] || '',
      }))
    }

    api.post('/evaluate', payload)
      .then((res) => {
        setEvaluations(res.data.results)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Evaluation failed.')
        setLoading(false)
      })
  }, [])

  const handleRetry = () => {
    reset()
    navigate('/')
  }

  const totalScore = evaluations.reduce((sum, e) => sum + (e?.total ?? 0), 0)
  const maxScore   = questions.length * 20

  if (loading) return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-3">
      <p className="text-gray-400 animate-pulse">Evaluating your answers…</p>
      <p className="text-gray-600 text-xs">This may take 30–60 seconds</p>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
      <p className="text-red-400">{error}</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <h1 className="text-3xl font-bold text-indigo-400 mb-1">Scorecard</h1>
        <p className="text-gray-400 text-sm mb-2">Here's how you did.</p>

        {/* Overall score */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Total Score</p>
            <p className={`text-4xl font-bold ${
              totalScore / maxScore >= 0.8 ? "text-green-400"
            : totalScore / maxScore >= 0.5 ? "text-yellow-400"
            : "text-red-400"
            }`}>
              {totalScore} <span className="text-gray-600 text-2xl">/ {maxScore}</span>
            </p>
          </div>
          <p className="text-5xl">
            {totalScore / maxScore >= 0.8 ? "🎯"
           : totalScore / maxScore >= 0.5 ? "📈"
           : "💪"}
          </p>
        </div>

        {/* Per question breakdown */}
        <div className="flex flex-col gap-8">
          {questions.map((question, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <p className="text-xs text-indigo-400 uppercase tracking-widest mb-2">
                Question {i + 1}
              </p>
              <p className="text-white font-medium mb-3">{question}</p>

              <div className="border-t border-gray-800 pt-3 mb-2">
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Your Answer</p>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {answers[i] || <span className="text-gray-600 italic">No answer given</span>}
                </p>
              </div>

              <ScorePanel evaluation={evaluations[i]} />
            </div>
          ))}
        </div>

        <button
          onClick={handleRetry}
          className="mt-10 w-full border border-indigo-600 hover:bg-indigo-600 text-indigo-400 hover:text-white font-semibold py-3 rounded-xl transition-all"
        >
          Start Over
        </button>

      </div>
    </div>
  )
}

export default Scorecard