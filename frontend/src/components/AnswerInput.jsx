import { useState } from 'react'

function AnswerInput({ onSubmit, disabled }) {
  const [text, setText] = useState('')

  const handleSubmit = () => {
    if (!text.trim()) return
    onSubmit(text.trim())
    setText('')
  }

  return (
    <div className="flex flex-col gap-3">
      <textarea
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={disabled}
        placeholder="Type your answer here…"
        className="w-full bg-gray-900 border border-gray-700 rounded-xl p-4 text-white placeholder-gray-600 resize-none focus:outline-none focus:border-indigo-500 transition-all"
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !text.trim()}
        className="self-end bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 disabled:cursor-not-allowed text-white font-semibold px-6 py-2 rounded-xl transition-all"
      >
        Submit Answer
      </button>
    </div>
  )
}

export default AnswerInput