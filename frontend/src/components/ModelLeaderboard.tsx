import { useEffect, useState } from 'react'
import type { ModelAccuracy } from '../types'

const MEDALS = ['🥇', '🥈', '🥉']

export default function ModelLeaderboard() {
  const [models, setModels] = useState<ModelAccuracy[]>([])

  useEffect(() => {
    fetch('/api/models')
      .then(r => r.json())
      .then(d => setModels(d.models))
  }, [])

  if (!models.length) {
    return (
      <div className="flex items-center justify-center h-32 text-slate-500 text-sm">
        Loading models...
      </div>
    )
  }

  const max = models[0].accuracy

  return (
    <div className="space-y-3">
      {models.map((m, i) => {
        const pct = Math.round(m.accuracy * 100)
        const barWidth = Math.round((m.accuracy / max) * 100)
        return (
          <div key={m.name} className="bg-slate-800/50 rounded-xl px-4 py-3">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-lg w-7 flex-shrink-0">
                {i < 3 ? MEDALS[i] : <span className="text-slate-500 text-sm font-bold">#{i + 1}</span>}
              </span>
              <span className="flex-1 text-sm font-semibold text-slate-200">{m.name}</span>
              <span
                className={`text-sm font-extrabold tabular-nums ${
                  pct >= 80 ? 'text-emerald-400' : pct >= 70 ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                {pct}%
              </span>
            </div>
            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  i === 0 ? 'bg-indigo-500' : 'bg-slate-500'
                }`}
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
