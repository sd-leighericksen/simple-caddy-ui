import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'

const styles = {
  success: { bar: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', Icon: CheckCircle },
  error:   { bar: 'bg-red-500/10 border-red-500/20 text-red-400',             Icon: AlertCircle },
  info:    { bar: 'bg-accent/10 border-accent/20 text-accent-hover',          Icon: Info },
}

export default function StatusBar({ type, msg, onDismiss }) {
  const { bar, Icon } = styles[type] || styles.info
  return (
    <div className={`flex items-center gap-2 px-5 py-2 border-b text-xs font-medium flex-shrink-0 ${bar}`}>
      <Icon size={13} />
      <span className="flex-1">{msg}</span>
      <button onClick={onDismiss} className="opacity-60 hover:opacity-100 transition-opacity">
        <X size={13} />
      </button>
    </div>
  )
}
