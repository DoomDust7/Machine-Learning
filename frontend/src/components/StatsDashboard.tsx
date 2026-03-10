import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { StatsResponse } from '../types'

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe']

interface ChartProps {
  title: string
  data: { category: string; rate: number }[]
}

function MiniChart({ title, data }: ChartProps) {
  return (
    <div className="bg-slate-800/50 rounded-2xl p-5">
      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
        {title}
      </h4>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="category"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => `${v}%`}
          />
          <Tooltip
            contentStyle={{
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: 8,
              color: '#e2e8f0',
              fontSize: 12,
            }}
            formatter={(v: number) => [`${v}%`, 'Survival Rate']}
          />
          <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function StatsDashboard() {
  const [stats, setStats] = useState<StatsResponse | null>(null)

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(setStats)
  }, [])

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-32 text-slate-500 text-sm">
        Loading stats...
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/50 rounded-xl p-4 text-center">
          <p className="text-3xl font-extrabold text-indigo-400">{stats.total_passengers}</p>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Total Passengers</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 text-center">
          <p className="text-3xl font-extrabold text-emerald-400">{stats.survival_rate}%</p>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Overall Survival</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <MiniChart title="By Sex" data={stats.by_sex} />
        <MiniChart title="By Passenger Class" data={stats.by_pclass} />
        <MiniChart title="By Age Group" data={stats.by_age} />
        <MiniChart title="By Title" data={stats.by_title} />
      </div>
    </div>
  )
}
