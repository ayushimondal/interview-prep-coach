import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useSessionStore from '../store/sessionStore'
import QuestionCard from '../components/QuestionCard'
import AnswerInput from '../components/AnswerInput'
import api from '../api/client'

function Interview() {
  const navigate                                    = useNavigate()
  const { sessionId, questions, currentIndex,
          setQuestions, setAnswer, nextQuestion }   = useSessionStore()

  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  useEffect(() => {
    if (!sessionId) {
      navigate('/')
      return
    }

    api.get(`/questions?session_id=${sessionId}`)
      .then((res) => {
        setQuestions(res.data.questions)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Failed to load questions.')
        setLoading(false)
      })
  }, [sessionId])

  const handleAnswer = (answer) => {
    setAnswer(currentIndex, answer)

    if (currentIndex + 1 < questions.length) {
      nextQuestion()
    } else {
      navigate('/scorecard')
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
      <p className="text-gray-400 animate-pulse">Generating your questions…</p>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
      <p className="text-red-400">{error}</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-xl">

        {/* Progress bar */}
        <div className="w-full bg-gray-800 rounded-full h-1.5 mb-10">
          <div
            className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        <QuestionCard
          index={currentIndex}
          total={questions.length}
          question={questions[currentIndex]}
        />

        <AnswerInput onSubmit={handleAnswer} />

      </div>
    </div>
  )
}

export default Interview