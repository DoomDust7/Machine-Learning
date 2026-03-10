import { useState } from 'react'
import type { PredictForm, PredictResponse } from '../types'

const DEFAULT: PredictForm = {
  pclass: 3,
  sex: 'male',
  age: 30,
  sibsp: 0,
  parch: 0,
  fare: 14,
  embarked: 'S',
}

interface Props {
  onResult: (result: PredictResponse) => void
  loading: boolean
  setLoading: (v: boolean) => void
}

export default function PredictionForm({ onResult, loading, setLoading }: Props) {
  const [form, setForm] = useState<PredictForm>(DEFAULT)

  const set = (key: keyof PredictForm, val: string | number) =>
    setForm(prev => ({ ...prev, [key]: val }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data: PredictResponse = await res.json()
      onResult(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Row 1 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Passenger Class
          </label>
          <div className="flex gap-2">
            {([1, 2, 3] as const).map(c => (
              <button
                key={c}
                type="button"
                onClick={() => set('pclass', c)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  form.pclass === c
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {c === 1 ? '1st' : c === 2 ? '2nd' : '3rd'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Sex
          </label>
          <div className="flex gap-2">
            {(['male', 'female'] as const).map(s => (
              <button
                key={s}
                type="button"
                onClick={() => set('sex', s)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                  form.sex === s
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Age slider */}
      <div>
        <label className="flex justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          <span>Age</span>
          <span className="text-indigo-400 font-bold text-sm">{form.age} yrs</span>
        </label>
        <input
          type="range"
          min={0}
          max={80}
          value={form.age}
          onChange={e => set('age', Number(e.target.value))}
          className="w-full accent-indigo-500"
        />
        <div className="flex justify-between text-xs text-slate-600 mt-1">
          <span>0</span><span>80</span>
        </div>
      </div>

      {/* Fare slider */}
      <div>
        <label className="flex justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          <span>Fare Paid</span>
          <span className="text-indigo-400 font-bold text-sm">${form.fare}</span>
        </label>
        <input
          type="range"
          min={0}
          max={512}
          value={form.fare}
          onChange={e => set('fare', Number(e.target.value))}
          className="w-full accent-indigo-500"
        />
        <div className="flex justify-between text-xs text-slate-600 mt-1">
          <span>$0</span><span>$512</span>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Siblings / Spouses
          </label>
          <input
            type="number"
            min={0}
            max={8}
            value={form.sibsp}
            onChange={e => set('sibsp', Number(e.target.value))}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Parents / Children
          </label>
          <input
            type="number"
            min={0}
            max={6}
            value={form.parch}
            onChange={e => set('parch', Number(e.target.value))}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Embarked
          </label>
          <select
            value={form.embarked}
            onChange={e => set('embarked', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
          >
            <option value="S">Southampton</option>
            <option value="C">Cherbourg</option>
            <option value="Q">Queenstown</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 rounded-xl font-bold text-white tracking-wide transition-all shadow-lg shadow-indigo-500/20 text-sm uppercase"
      >
        {loading ? 'Predicting...' : 'Predict Survival'}
      </button>
    </form>
  )
}
