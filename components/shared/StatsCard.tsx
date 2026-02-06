import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  color?: 'blue' | 'green' | 'amber' | 'red' | 'purple'
  children?: React.ReactNode
}

const theme = {
  blue: {
    iconBg: 'bg-blue-500',
    bubbleBg: 'bg-blue-100',
  },
  green: {
    iconBg: 'bg-emerald-500',
    bubbleBg: 'bg-emerald-100',
  },
  amber: {
    iconBg: 'bg-amber-500',
    bubbleBg: 'bg-amber-100',
  },
  red: {
    iconBg: 'bg-red-500',
    bubbleBg: 'bg-red-100',
  },
  purple: {
    iconBg: 'bg-purple-500',
    bubbleBg: 'bg-purple-100',
  },
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  color = 'blue',
}: StatsCardProps) {
  const t = theme[color]

  return (
    <div
      className="
        group relative overflow-hidden
        bg-white rounded-2xl
        border border-slate-100
        p-5
        transition-all duration-300
        hover:shadow-[0_6px_18px_rgba(0,0,0,0.18)]
      "
    >
      {/* BULETAN BESAR BELAKANG */}
      <div
        className={cn(
          'absolute -right-6 -bottom-6 w-28 h-28 rounded-full opacity-60',
          t.bubbleBg
        )}
      />

      {/* overlay hover tipis hitam */}
      <div
        className="
          pointer-events-none
          absolute inset-0
          bg-black/0
          transition-colors duration-300
          group-hover:bg-black/5
        "
      />

      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-1 text-3xl font-bold text-slate-800">{value}</p>
        </div>

        {/* ICON */}
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md',
            t.iconBg
          )}
        >
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}
