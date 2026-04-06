import { Plus, Globe, Lock, Server } from 'lucide-react'
import RouteCard from './RouteCard'

export default function VisualEditor({
  config, activeServer, onSelectServer,
  onAddServer, onEditServer, onDeleteServer,
  onAddRoute, onEditRoute, onDeleteRoute, onReorderRoutes,
}) {
  const servers = config?.apps?.http?.servers || {}
  const serverNames = Object.keys(servers)
  const srv = activeServer ? servers[activeServer] : null

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Sidebar ── */}
      <aside className="w-56 flex-shrink-0 bg-surface border-r border-border flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-muted">Servers</span>
          <button
            onClick={onAddServer}
            className="w-5 h-5 flex items-center justify-center rounded border border-border
                       text-muted hover:bg-accent/10 hover:border-accent/40 hover:text-accent-hover
                       transition-all text-base leading-none"
            title="Add server"
          >
            +
          </button>
        </div>
        <ul className="flex-1 overflow-y-auto py-2">
          {serverNames.length === 0 && (
            <li className="px-4 py-3 text-xs text-dim italic">No servers yet</li>
          )}
          {serverNames.map(name => {
            const s = servers[name]
            const listens = (s.listen || []).join(', ')
            const hasHttps = (s.listen || []).some(l => l.includes('443'))
            const isActive = name === activeServer
            return (
              <li key={name}>
                <button
                  onClick={() => onSelectServer(name)}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all border-l-2
                    ${isActive
                      ? 'border-accent bg-accent/8 text-accent-hover'
                      : 'border-transparent text-muted hover:bg-surface2 hover:text-slate-300'
                    }`}
                >
                  {hasHttps
                    ? <Lock size={13} className={isActive ? 'text-accent-hover' : 'text-dim'} />
                    : <Globe size={13} className={isActive ? 'text-accent-hover' : 'text-dim'} />
                  }
                  <span className="flex-1 text-xs font-medium truncate">{name}</span>
                  <span className="font-mono text-[10px] bg-surface3 px-1.5 py-0.5 rounded text-dim">{listens || '?'}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 overflow-y-auto p-6">
        {!srv ? (
          <EmptyState onAddServer={onAddServer} hasServers={serverNames.length > 0} />
        ) : (
          <ServerDetail
            name={activeServer}
            srv={srv}
            onEdit={() => onEditServer(activeServer)}
            onDelete={() => onDeleteServer(activeServer)}
            onAddRoute={() => onAddRoute(activeServer)}
            onEditRoute={(i) => onEditRoute(activeServer, i)}
            onDeleteRoute={(i) => onDeleteRoute(activeServer, i)}
            onReorderRoutes={(from, to) => onReorderRoutes(activeServer, from, to)}
          />
        )}
      </main>
    </div>
  )
}

function EmptyState({ onAddServer, hasServers }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center">
        <Server size={28} className="text-dim" />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-slate-200 mb-1">
          {hasServers ? 'Select a server' : 'No config loaded'}
        </h2>
        <p className="text-sm text-muted max-w-xs leading-relaxed">
          {hasServers
            ? 'Choose a server from the sidebar to view and edit its routes.'
            : 'Click Load Config to fetch from Caddy, or add a server to start fresh.'
          }
        </p>
      </div>
      {!hasServers && (
        <button
          onClick={onAddServer}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg
                     bg-accent text-white hover:bg-accent-hover transition-all"
        >
          <Plus size={15} /> Add Server
        </button>
      )}
    </div>
  )
}

function ServerDetail({ name, srv, onEdit, onDelete, onAddRoute, onEditRoute, onDeleteRoute, onReorderRoutes }) {
  const listens = srv.listen || []
  const routes = srv.routes || []

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      {/* Server header card */}
      <div className="bg-surface border border-border rounded-xl p-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
          <Server size={18} className="text-accent-hover" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold text-slate-100">{name}</h2>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {listens.length === 0 && <span className="text-xs text-dim">No listeners</span>}
            {listens.map(l => (
              <ListenBadge key={l} addr={l} />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={onEdit}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-surface2 border border-border
                       text-slate-300 hover:bg-surface3 hover:border-border-light transition-all"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-1.5 text-xs font-medium rounded-md
                       bg-red-500/10 border border-red-500/20 text-red-400
                       hover:bg-red-500 hover:text-white hover:border-red-500 transition-all"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Routes section */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted">
            Routes ({routes.length})
          </h3>
          <button
            onClick={onAddRoute}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md
                       bg-accent text-white hover:bg-accent-hover transition-all"
          >
            <Plus size={13} /> Add Route
          </button>
        </div>

        {routes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-3
                          bg-surface border border-dashed border-border rounded-xl text-center">
            <p className="text-sm text-muted">No routes yet</p>
            <button
              onClick={onAddRoute}
              className="text-xs text-accent-hover hover:underline"
            >
              Add your first route →
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {routes.map((route, i) => (
              <RouteCard
                key={i}
                route={route}
                index={i}
                total={routes.length}
                onEdit={() => onEditRoute(i)}
                onDelete={() => onDeleteRoute(i)}
                onMoveUp={i > 0 ? () => onReorderRoutes(i, i - 1) : null}
                onMoveDown={i < routes.length - 1 ? () => onReorderRoutes(i, i + 1) : null}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ListenBadge({ addr }) {
  const isHttps = addr.includes('443')
  const isHttp = addr.includes('80') && !addr.includes('443')
  return (
    <span className={`font-mono text-[11px] px-2 py-0.5 rounded border
      ${isHttps ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
      : isHttp  ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
      : 'text-muted bg-surface3 border-border'}`}
    >
      {addr}
    </span>
  )
}
