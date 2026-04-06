import { Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-react'

const HANDLER_META = {
  reverse_proxy:   { label: 'Reverse Proxy', cls: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/25' },
  file_server:     { label: 'File Server',   cls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25' },
  static_response: { label: 'Static',        cls: 'text-amber-400 bg-amber-500/10 border-amber-500/25' },
  redir:           { label: 'Redirect',      cls: 'text-orange-400 bg-orange-500/10 border-orange-500/25' },
  subroute:        { label: 'Subroute',      cls: 'text-slate-400 bg-slate-500/10 border-slate-500/25' },
}

export default function RouteCard({ route, index, total, onEdit, onDelete, onMoveUp, onMoveDown }) {
  const handlers = route.handle || []
  const matchers = route.match || []

  const primary = handlers.find(h => h.handler !== 'subroute') || handlers[0]
  const handlerType = primary?.handler || 'unknown'
  const meta = HANDLER_META[handlerType] || { label: handlerType, cls: 'text-muted bg-surface3 border-border' }

  // Match description
  const matchParts = []
  matchers.forEach(m => {
    if (m.host?.length)   matchParts.push({ label: 'host', value: m.host.join(', ') })
    if (m.path?.length)   matchParts.push({ label: 'path', value: m.path.join(', ') })
    if (m.method?.length) matchParts.push({ label: 'method', value: m.method.join(', ') })
  })

  // Handler description
  let handlerDesc = ''
  if (handlerType === 'reverse_proxy') {
    const ups = (primary.upstreams || []).map(u => u.dial).filter(Boolean).join(', ')
    handlerDesc = ups ? `→ ${ups}` : 'no upstreams configured'
  } else if (handlerType === 'file_server') {
    handlerDesc = primary.root ? `root: ${primary.root}` : 'serve static files'
    if (primary.browse) handlerDesc += ' (browse enabled)'
  } else if (handlerType === 'static_response') {
    handlerDesc = `${primary.status_code || 200} — ${primary.body ? primary.body.slice(0, 40) : 'empty body'}`
  } else if (handlerType === 'redir') {
    handlerDesc = `${primary.code || 302} → ${primary.to || '?'}`
  }

  return (
    <div className="group bg-surface border border-border rounded-xl px-4 py-3.5 flex items-center gap-3
                    hover:border-border-light transition-all">
      {/* Order controls */}
      <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onMoveUp}
          disabled={!onMoveUp}
          className="p-0.5 rounded text-dim hover:text-muted disabled:opacity-20 disabled:cursor-default transition-colors"
        >
          <ChevronUp size={13} />
        </button>
        <button
          onClick={onMoveDown}
          disabled={!onMoveDown}
          className="p-0.5 rounded text-dim hover:text-muted disabled:opacity-20 disabled:cursor-default transition-colors"
        >
          <ChevronDown size={13} />
        </button>
      </div>

      {/* Index */}
      <span className="text-[11px] font-mono text-dim w-5 text-center flex-shrink-0">{index + 1}</span>

      {/* Handler badge */}
      <span className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-md border flex-shrink-0 min-w-[90px] text-center ${meta.cls}`}>
        {meta.label}
      </span>

      {/* Match info */}
      <div className="flex-1 min-w-0">
        {matchParts.length === 0 ? (
          <span className="text-xs text-dim italic">Match all requests</span>
        ) : (
          <div className="flex flex-wrap gap-2">
            {matchParts.map((p, i) => (
              <span key={i} className="text-xs">
                <span className="text-dim">{p.label}: </span>
                <code className="font-mono text-accent-hover text-[11px]">{p.value}</code>
              </span>
            ))}
          </div>
        )}
        {handlerDesc && (
          <p className="text-xs text-muted mt-0.5 truncate">{handlerDesc}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          className="p-1.5 rounded-md bg-surface2 border border-border text-muted
                     hover:bg-accent/10 hover:border-accent/30 hover:text-accent-hover transition-all"
          title="Edit route"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-md bg-surface2 border border-border text-muted
                     hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 transition-all"
          title="Delete route"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}
