import { useState } from 'react'
import type { PredictResponse } from '../types'

interface Props {
  result: PredictResponse
}

export default function ResultCard({ result }: Props) {
  const [expanded, setExpanded] = useState(false)
  const { survived, probability, votes_survived, total_models, model_predictions } = result
  const pct = Math.round(probability * 100)

  return (
    <div
      className={`rounded-2xl border p-6 transition-all ${
        survived
          ? 'border-emerald-500/30 bg-emerald-950/40'
          : 'border-rose-500/30 bg-rose-950/40'
      }`}
    >
      {/* Main verdict */}
      <div className="flex items-center gap-4 mb-5">
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl flex-shrink-0 ${
            survived ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
          }`}
        >
          {survived ? '✓' : '✕'}
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-0.5">
            Prediction
          </p>
          <h3
            className={`text-2xl font-extrabold ${
              survived ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {survived ? 'SURVIVED' : 'DID NOT SURVIVE'}
          </h3>
        </div>
      </div>

      {/* Probability bar */}
      <div className="mb-5">
        <div className="flex justify-between text-xs text-slate-400 mb-1.5">
          <span>Survival Probability</span>
          <span className={`font-bold ${survived ? 'text-emerald-400' : 'text-rose-400'}`}>
            {pct}%
          </span>
        </div>
        <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              survived ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Vote summary */}
      <div className="flex gap-3 mb-5">
        <div className="flex-1 bg-slate-800/60 rounded-xl p-3 text-center">
          <p className="text-2xl font-extrabold text-emerald-400">{votes_survived}</p>
          <p className="text-xs text-slate-500 mt-0.5">Models: Survived</p>
        </div>
        <div className="flex-1 bg-slate-800/60 rounded-xl p-3 text-center">
          <p className="text-2xl font-extrabold text-rose-400">{total_models - votes_survived}</p>
          <p className="text-xs text-slate-500 mt-0.5">Models: Perished</p>
        </div>
        <div className="flex-1 bg-slate-800/60 rounded-xl p-3 text-center">
          <p className="text-2xl font-extrabold text-slate-300">{total_models}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total Models</p>
        </div>
      </div>

      {/* Toggle breakdown */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-xs text-slate-400 hover:text-slate-200 font-medium flex items-center justify-center gap-2 py-2 border border-slate-700 rounded-lg hover:border-slate-600 transition-all"
      >
        {expanded ? 'Hide' : 'Show'} all model predictions
        <span className={`transition-transform ${expanded ? 'rotate-180' : ''}`}>▼</span>
      </button>

      {expanded && (
        <div className="mt-4 space-y-2">
          {model_predictions.map(m => (
            <div
              key={m.model}
              className="flex items-center gap-3 bg-slate-800/40 rounded-lg px-3 py-2.5"
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 font-bold ${
                  m.survived ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {m.survived ? '✓' : '✕'}
              </span>
              <span className="flex-1 text-sm text-slate-300 truncate">{m.model}</span>
              <span className="text-xs text-slate-500">{Math.round(m.probability * 100)}%</span>
              <span className="text-xs text-slate-600">acc {Math.round(m.accuracy * 100)}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
