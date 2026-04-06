import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

const HANDLER_TYPES = [
  { value: 'reverse_proxy',   label: 'Reverse Proxy' },
  { value: 'file_server',     label: 'File Server' },
  { value: 'static_response', label: 'Static Response' },
  { value: 'redir',           label: 'Redirect' },
]

const DEFAULT_FORM = {
  matchHosts: '',
  matchPaths: '',
  handlerType: 'reverse_proxy',
  proxyUpstreams: '',
  proxyStripPrefix: '',
  proxyHealthCheck: false,
  fileRoot: '',
  fileBrowse: false,
  staticCode: '200',
  staticBody: '',
  redirTo: '',
  redirCode: '302',
}

function routeToForm(route) {
  if (!route) return DEFAULT_FORM
  const matchers = route.match || []
  const handlers = route.handle || []

  const hosts = [], paths = []
  matchers.forEach(m => {
    if (m.host) hosts.push(...m.host)
    if (m.path) paths.push(...m.path)
  })

  const primary = handlers.find(h => !['subroute', 'rewrite'].includes(h.handler)) || handlers[handlers.length - 1]
  const rewrite  = handlers.find(h => h.handler === 'rewrite')
  const type = primary?.handler || 'reverse_proxy'

  const form = {
    ...DEFAULT_FORM,
    matchHosts: hosts.join(', '),
    matchPaths: paths.join(', '),
    handlerType: type,
  }

  if (type === 'reverse_proxy') {
    form.proxyUpstreams = (primary.upstreams || []).map(u => u.dial).filter(Boolean).join(', ')
    form.proxyStripPrefix = rewrite?.strip_path_prefix || ''
    form.proxyHealthCheck = !!primary.health_checks
  } else if (type === 'file_server') {
    form.fileRoot = primary.root || ''
    form.fileBrowse = !!primary.browse
  } else if (type === 'static_response') {
    form.staticCode = String(primary.status_code || 200)
    form.staticBody = primary.body || ''
  } else if (type === 'redir') {
    form.redirTo = primary.to || ''
    form.redirCode = String(primary.code || 302)
  }

  return form
}

function formToRoute(form) {
  const hosts = form.matchHosts.split(',').map(s => s.trim()).filter(Boolean)
  const paths = form.matchPaths.split(',').map(s => s.trim()).filter(Boolean)

  const matchObj = {}
  if (hosts.length) matchObj.host = hosts
  if (paths.length) matchObj.path = paths
  const match = Object.keys(matchObj).length ? [matchObj] : []

  const handle = []

  if (form.handlerType === 'reverse_proxy') {
    const upstreams = form.proxyUpstreams
      .split(',').map(s => s.trim()).filter(Boolean)
      .map(dial => ({ dial }))
    if (form.proxyStripPrefix) {
      handle.push({ handler: 'rewrite', strip_path_prefix: form.proxyStripPrefix })
    }
    const h = { handler: 'reverse_proxy', upstreams }
    if (form.proxyHealthCheck) h.health_checks = { active: { path: '/health' } }
    handle.push(h)

  } else if (form.handlerType === 'file_server') {
    const h = { handler: 'file_server' }
    if (form.fileRoot) h.root = form.fileRoot
    if (form.fileBrowse) h.browse = {}
    handle.push(h)

  } else if (form.handlerType === 'static_response') {
    const h = { handler: 'static_response', status_code: parseInt(form.staticCode, 10) }
    if (form.staticBody) h.body = form.staticBody
    handle.push(h)

  } else if (form.handlerType === 'redir') {
    handle.push({
      handler: 'redir',
      to: form.redirTo,
      code: parseInt(form.redirCode, 10),
    })
  }

  return { match, handle }
}

export default function RouteModal({ serverName, routeIdx, route, onSave, onClose }) {
  const [form, setForm] = useState(() => routeToForm(route))
  const [error, setError] = useState(null)

  useEffect(() => { setForm(routeToForm(route)) }, [route])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSave = () => {
    setError(null)
    if (form.handlerType === 'reverse_proxy' && !form.proxyUpstreams.trim()) {
      setError('Upstream address is required for reverse proxy.')
      return
    }
    if (form.handlerType === 'redir' && !form.redirTo.trim()) {
      setError('Redirect destination is required.')
      return
    }
    onSave({ serverName, routeIdx, route: formToRoute(form) })
  }

  return (
    <ModalShell title={routeIdx !== null ? 'Edit Route' : 'Add Route'} onClose={onClose} wide>
      <div className="flex flex-col gap-5">
        {/* Match section */}
        <Section title="Match — when to apply this route">
          <Field label="Hosts" hint="comma-separated, e.g. example.com, www.example.com">
            <input className="input-base" value={form.matchHosts}
              onChange={e => set('matchHosts', e.target.value)} placeholder="example.com" />
          </Field>
          <Field label="Paths" hint="comma-separated, e.g. /api/*, /static">
            <input className="input-base" value={form.matchPaths}
              onChange={e => set('matchPaths', e.target.value)} placeholder="/api/*" />
          </Field>
          {!form.matchHosts && !form.matchPaths && (
            <p className="text-xs text-amber-400/80 bg-amber-500/8 border border-amber-500/15 rounded-md px-3 py-2">
              No matchers — this route will match all requests.
            </p>
          )}
        </Section>

        {/* Handler section */}
        <Section title="Handler — what to do">
          <Field label="Handler Type">
            <select className="select-base" value={form.handlerType}
              onChange={e => set('handlerType', e.target.value)}>
              {HANDLER_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </Field>

          {form.handlerType === 'reverse_proxy' && (
            <>
              <Field label="Upstream(s)" hint="comma-separated, e.g. localhost:8080, 10.0.0.2:3000">
                <input className="input-base" value={form.proxyUpstreams}
                  onChange={e => set('proxyUpstreams', e.target.value)}
                  placeholder="localhost:8080" />
              </Field>
              <Field label="Strip Path Prefix" hint="optional, removes prefix before forwarding">
                <input className="input-base" value={form.proxyStripPrefix}
                  onChange={e => set('proxyStripPrefix', e.target.value)}
                  placeholder="/api" />
              </Field>
              <CheckField label="Enable health checks (GET /health)" checked={form.proxyHealthCheck}
                onChange={v => set('proxyHealthCheck', v)} />
            </>
          )}

          {form.handlerType === 'file_server' && (
            <>
              <Field label="Root Directory" hint="optional — defaults to current directory">
                <input className="input-base" value={form.fileRoot}
                  onChange={e => set('fileRoot', e.target.value)}
                  placeholder="/var/www/html" />
              </Field>
              <CheckField label="Enable directory browsing" checked={form.fileBrowse}
                onChange={v => set('fileBrowse', v)} />
            </>
          )}

          {form.handlerType === 'static_response' && (
            <>
              <Field label="Status Code">
                <input className="input-base" type="number" min="100" max="599"
                  value={form.staticCode} onChange={e => set('staticCode', e.target.value)} />
              </Field>
              <Field label="Body">
                <textarea className="input-base resize-none" rows={3}
                  value={form.staticBody} onChange={e => set('staticBody', e.target.value)}
                  placeholder="Hello, World!" />
              </Field>
            </>
          )}

          {form.handlerType === 'redir' && (
            <>
              <Field label="Redirect To">
                <input className="input-base" value={form.redirTo}
                  onChange={e => set('redirTo', e.target.value)}
                  placeholder="https://example.com{uri}" />
              </Field>
              <Field label="Code">
                <select className="select-base" value={form.redirCode}
                  onChange={e => set('redirCode', e.target.value)}>
                  <option value="301">301 — Permanent</option>
                  <option value="302">302 — Temporary</option>
                  <option value="307">307 — Temporary (preserve method)</option>
                  <option value="308">308 — Permanent (preserve method)</option>
                </select>
              </Field>
            </>
          )}
        </Section>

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
          {routeIdx !== null ? 'Save Changes' : 'Add Route'}
        </button>
      </div>
    </ModalShell>
  )
}

// ── Shared modal primitives ──────────────────────────────────────
export function ModalShell({ title, onClose, children, wide }) {
  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className={`bg-surface border border-border-light rounded-2xl shadow-2xl flex flex-col
                        ${wide ? 'w-full max-w-lg' : 'w-full max-w-sm'}
                        max-h-[90vh] overflow-hidden`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          <button onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-md text-muted
                       hover:bg-surface3 hover:text-slate-300 transition-all">
            <X size={16} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 flex-1">
          {children}
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div>
      <h4 className="text-[10px] font-semibold uppercase tracking-widest text-muted mb-3 pb-2 border-b border-border">
        {title}
      </h4>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1.5">
        {label}
        {hint && <span className="text-dim font-normal ml-1">— {hint}</span>}
      </label>
      {children}
    </div>
  )
}

function CheckField({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
      />
      <span className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">{label}</span>
    </label>
  )
}
