function QuestionCard({ index, total, question }) {
    return (
      <div className="mb-6">
        <p className="text-xs text-indigo-400 font-medium mb-2 uppercase tracking-widest">
          Question {index + 1} of {total}
        </p>
        <h2 className="text-xl font-semibold text-white leading-snug">
          {question}
        </h2>
      </div>
    )
  }
  
  export default QuestionCard