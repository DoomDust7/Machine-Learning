import { useState } from 'react'
import PredictionForm from './components/PredictionForm'
import ResultCard from './components/ResultCard'
import ModelLeaderboard from './components/ModelLeaderboard'
import StatsDashboard from './components/StatsDashboard'
import type { PredictResponse } from './types'

type Tab = 'predict' | 'models' | 'stats'

export default function App() {
  const [tab, setTab] = useState<Tab>('predict')
  const [result, setResult] = useState<PredictResponse | null>(null)
  const [loading, setLoading] = useState(false)

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'predict', label: 'Predict', icon: '⚓' },
    { id: 'models', label: 'Models', icon: '🤖' },
    { id: 'stats', label: 'Statistics', icon: '📊' },
  ]

  return (
    <div className="min-h-screen bg-slate-950 font-sans">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-lg">
              🚢
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 leading-tight">
                Titanic Survival Predictor
              </h1>
              <p className="text-xs text-slate-500">8 ML models · 891 passengers</p>
            </div>
          </div>
          <a
            href="https://github.com/DoomDust7/Machine-Learning"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1.5 border border-slate-700 px-3 py-1.5 rounded-lg hover:border-slate-600"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.09.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.07-.608.07-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.645.35-1.087.636-1.337-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.03-2.682-.103-.253-.447-1.27.098-2.646 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.547 1.376.203 2.393.1 2.646.64.698 1.028 1.59 1.028 2.682 0 3.841-2.337 4.687-4.565 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
            </svg>
            View Source
          </a>
        </div>
      </header>

      {/* Tab nav */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        <div className="flex gap-1 bg-slate-900 rounded-xl p-1 w-fit">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                tab === t.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-6 pb-16">
        {tab === 'predict' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Form column */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-100 mb-1">Passenger Details</h2>
              <p className="text-xs text-slate-500 mb-6">
                Fill in the passenger info to predict survival across 8 classifiers.
              </p>
              <PredictionForm
                onResult={r => { setResult(r); }}
                loading={loading}
                setLoading={setLoading}
              />
            </div>

            {/* Result column */}
            <div className="flex flex-col gap-4">
              {result ? (
                <ResultCard result={result} />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 p-10 text-center">
                  <div className="text-5xl mb-4">🚢</div>
                  <p className="text-slate-500 text-sm">
                    Fill in passenger details and click<br />
                    <span className="text-slate-400 font-semibold">Predict Survival</span> to see results.
                  </p>
                </div>
              )}

              {/* Mini model hint */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-2">
                  Classifiers Used
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Logistic Regression', 'SVM', 'Linear SVC', 'Random Forest',
                    'KNN', 'Naive Bayes', 'Perceptron', 'Decision Tree',
                  ].map(name => (
                    <span
                      key={name}
                      className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'models' && (
          <div className="max-w-2xl">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-100 mb-1">Model Leaderboard</h2>
              <p className="text-xs text-slate-500 mb-6">
                Training accuracy of all 8 classifiers on the Titanic dataset.
              </p>
              <ModelLeaderboard />
            </div>
          </div>
        )}

        {tab === 'stats' && (
          <div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-base font-bold text-slate-100 mb-1">Dataset Statistics</h2>
              <p className="text-xs text-slate-500 mb-6">
                Exploratory data analysis from the original Titanic dataset.
              </p>
              <StatsDashboard />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
