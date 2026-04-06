import { ModalShell } from './RouteModal'
import { AlertTriangle } from 'lucide-react'

export default function ConfirmModal({ msg, onConfirm, onClose }) {
  return (
    <ModalShell title="Confirm" onClose={onClose}>
      <div className="flex gap-3 mb-6">
        <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-full bg-red-500/10">
          <AlertTriangle size={17} className="text-red-400" />
        </div>
        <p className="text-sm text-slate-300 leading-relaxed pt-1">{msg}</p>
      </div>
      <div className="flex justify-end gap-2 pt-5 border-t border-border">
        <button onClick={onClose}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-surface2 border border-border
                     text-slate-300 hover:bg-surface3 transition-all">
          Cancel
        </button>
        <button onClick={onConfirm}
          className="px-4 py-2 text-sm font-medium rounded-lg
                     bg-red-500/15 border border-red-500/25 text-red-400
                     hover:bg-red-500 hover:text-white hover:border-red-500 transition-all">
          Delete
        </button>
      </div>
    </ModalShell>
  )
}
