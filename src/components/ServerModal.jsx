import { useState, useEffect } from 'react'
import { ModalShell } from './RouteModal'

export default function ServerModal({ name, listen, onSave, onClose }) {
  const [serverName, setServerName] = useState(name || '')
  const [listenStr, setListenStr] = useState(listen?.join(', ') || ':80, :443')
  const [error, setError] = useState(null)

  useEffect(() => {
    setServerName(name || '')
    setListenStr(listen?.join(', ') || ':80, :443')
  }, [name, listen])

  const handleSave = () => {
    setError(null)
    const n = serverName.trim()
    if (!n) { setError('Server name is required.'); return }
    if (!listenStr.trim()) { setError('At least one listen address is required.'); return }
    const listenArr = listenStr.split(',').map(s => s.trim()).filter(Boolean)
    onSave({ oldName: name || null, name: n, listen: listenArr })
  }

  const isEdit = !!name

  return (
    <ModalShell title={isEdit ? 'Edit Server' : 'Add Server'} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Server Name</label>
          <input
            className="input-base"
            value={serverName}
            onChange={e => setServerName(e.target.value)}
            placeholder="myserver"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Listen Addresses
            <span className="text-dim font-normal ml-1">— comma-separated, e.g. :80, :443</span>
          </label>
          <input
            className="input-base font-mono"
            value={listenStr}
            onChange={e => setListenStr(e.target.value)}
            placeholder=":80, :443"
          />
        </div>

        {error && (
          <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
            {error}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2 mt-6 pt-5 border-t border-border">
        <button onClick={onClose}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-surface2 border border-border
                     text-slate-300 hover:bg-surface3 transition-all">
          Cancel
        </button>
        <button onClick={handleSave}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-accent text-white
                     hover:bg-accent-hover transition-all">
          {isEdit ? 'Save Changes' : 'Add Server'}
        </button>
      </div>
    </ModalShell>
  )
}
