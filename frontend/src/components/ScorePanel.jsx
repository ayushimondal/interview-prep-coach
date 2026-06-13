const CRITERIA = ["relevance", "depth", "clarity", "examples"]

const LABELS = {
  relevance: "Relevance",
  depth:     "Depth",
  clarity:   "Clarity",
  examples:  "Examples",
}

function ScoreBar({ score }) {
  const pct = (score / 5) * 100
  const color = score >= 4 ? "bg-green-500"
              : score >= 3 ? "bg-yellow-500"
              : "bg-red-500"

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-800 rounded-full h-1.5">
        <div
          className={`${color} h-1.5 rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-400 w-6 text-right">{score}/5</span>
    </div>
  )
}

function ScorePanel({ evaluation }) {
  if (!evaluation || evaluation.error) {
    return (
      <div className="mt-4 p-4 bg-red-950 border border-red-800 rounded-xl">
        <p className="text-red-400 text-sm">Evaluation failed for this answer.</p>
      </div>
    )
  }

  const { total, summary } = evaluation

  return (
    <div className="mt-4 bg-gray-950 border border-gray-700 rounded-xl p-5">

      {/* Total score */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest">Score</p>
        <span className={`text-lg font-bold ${
          total >= 16 ? "text-green-400"
        : total >= 10 ? "text-yellow-400"
        : "text-red-400"
        }`}>
          {total} / 20
        </span>
      </div>

      {/* Criteria breakdown */}
      <div className="flex flex-col gap-3 mb-4">
        {CRITERIA.map((key) => (
          <div key={key}>
            <div className="flex justify-between mb-1">
              <p className="text-xs text-gray-400">{LABELS[key]}</p>
            </div>
            <ScoreBar score={evaluation[key]?.score ?? 0} />
            <p className="text-xs text-gray-600 mt-1">
              {evaluation[key]?.feedback}
            </p>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="border-t border-gray-800 pt-3">
        <p className="text-xs text-indigo-400 uppercase tracking-widest mb-1">Overall</p>
        <p className="text-sm text-gray-300">{summary}</p>
      </div>

    </div>
  )
}

export default ScorePanel