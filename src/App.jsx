import { useState, useCallback } from 'react'
import Header from './components/Header'
import VisualEditor from './components/VisualEditor'
import JsonEditor from './components/JsonEditor'
import StatusBar from './components/StatusBar'
import RouteModal from './components/RouteModal'
import ServerModal from './components/ServerModal'
import ConfirmModal from './components/ConfirmModal'

const CADDY_URL_KEY = 'caddy_api_url'

export default function App() {
  const [config, setConfig] = useState({})
  const [activeTab, setActiveTab] = useState('visual')
  const [caddyUrl, setCaddyUrl] = useState(
    () => localStorage.getItem(CADDY_URL_KEY) || 'http://localhost:2019'
  )
  const [status, setStatus] = useState(null) // { type, msg }
  const [activeServer, setActiveServer] = useState(null)

  // Modal state
  const [routeModal, setRouteModal] = useState(null)   // null | { serverName, routeIdx }
  const [serverModal, setServerModal] = useState(null) // null | { name? } (null name = add new)
  const [confirmModal, setConfirmModal] = useState(null) // null | { msg, onConfirm }

  const showStatus = useCallback((type, msg) => {
    setStatus({ type, msg })
    if (type === 'success') setTimeout(() => setStatus(null), 4000)
  }, [])

  const saveCaddyUrl = (url) => {
    setCaddyUrl(url)
    localStorage.setItem(CADDY_URL_KEY, url)
  }

  // ── API calls ────────────────────────────────────────────────
  const loadConfig = async () => {
    showStatus('info', 'Loading config from Caddy…')
    try {
      const res = await fetch('/api/caddy/config/', {
        headers: { 'x-caddy-url': caddyUrl },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
      setConfig(data)
      setActiveServer(null)
      showStatus('success', 'Config loaded successfully.')
    } catch (e) {
      showStatus('error', `Failed to load: ${e.message}`)
    }
  }

  const applyConfig = async (cfg = config) => {
    showStatus('info', 'Applying config to Caddy…')
    try {
      const res = await fetch('/api/caddy/load', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-caddy-url': caddyUrl,
        },
        body: JSON.stringify(cfg),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `HTTP ${res.status}`)
      }
      showStatus('success', 'Config applied to Caddy.')
    } catch (e) {
      showStatus('error', `Failed to apply: ${e.message}`)
    }
  }

  // ── Config helpers ───────────────────────────────────────────
  const getServers = (cfg = config) => cfg?.apps?.http?.servers || {}

  const mutateConfig = (fn) => {
    setConfig(prev => {
      const next = JSON.parse(JSON.stringify(prev))
      fn(next)
      return next
    })
  }

  const ensureHttpApp = (cfg) => {
    if (!cfg.apps) cfg.apps = {}
    if (!cfg.apps.http) cfg.apps.http = {}
    if (!cfg.apps.http.servers) cfg.apps.http.servers = {}
  }

  // ── Server operations ────────────────────────────────────────
  const saveServer = ({ oldName, name, listen }) => {
    mutateConfig(cfg => {
      ensureHttpApp(cfg)
      if (oldName && oldName !== name) {
        const existing = cfg.apps.http.servers[oldName] || { routes: [] }
        cfg.apps.http.servers[name] = { ...existing, listen }
        delete cfg.apps.http.servers[oldName]
        if (activeServer === oldName) setActiveServer(name)
      } else {
        if (!cfg.apps.http.servers[name]) {
          cfg.apps.http.servers[name] = { listen, routes: [] }
        } else {
          cfg.apps.http.servers[name].listen = listen
        }
      }
    })
    setServerModal(null)
    if (!oldName) setActiveServer(name)
    showStatus('success', oldName ? 'Server updated.' : `Server "${name}" added.`)
  }

  const deleteServer = (name) => {
    mutateConfig(cfg => { delete cfg?.apps?.http?.servers?.[name] })
    if (activeServer === name) setActiveServer(null)
    showStatus('success', `Server "${name}" deleted.`)
  }

  // ── Route operations ─────────────────────────────────────────
  const saveRoute = ({ serverName, routeIdx, route }) => {
    mutateConfig(cfg => {
      ensureHttpApp(cfg)
      const srv = cfg.apps.http.servers[serverName]
      if (!srv.routes) srv.routes = []
      if (routeIdx !== null) {
        srv.routes[routeIdx] = route
      } else {
        srv.routes.push(route)
      }
    })
    setRouteModal(null)
    showStatus('success', routeIdx !== null ? 'Route updated.' : 'Route added.')
  }

  const deleteRoute = (serverName, routeIdx) => {
    mutateConfig(cfg => {
      cfg?.apps?.http?.servers?.[serverName]?.routes?.splice(routeIdx, 1)
    })
    showStatus('success', 'Route deleted.')
  }

  const reorderRoutes = (serverName, fromIdx, toIdx) => {
    mutateConfig(cfg => {
      const routes = cfg?.apps?.http?.servers?.[serverName]?.routes
      if (!routes) return
      const [moved] = routes.splice(fromIdx, 1)
      routes.splice(toIdx, 0, moved)
    })
  }

  // ── Tab switch ───────────────────────────────────────────────
  const handleTabSwitch = (tab) => setActiveTab(tab)

  const handleJsonChange = (newConfig) => {
    setConfig(newConfig)
  }

  return (
    <div className="flex flex-col h-full bg-bg text-slate-200 overflow-hidden">
      <Header
        caddyUrl={caddyUrl}
        onCaddyUrlChange={saveCaddyUrl}
        onLoad={loadConfig}
        onApply={() => applyConfig()}
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
      />

      {status && <StatusBar type={status.type} msg={status.msg} onDismiss={() => setStatus(null)} />}

      <div className="flex-1 overflow-hidden">
        {activeTab === 'visual' ? (
          <VisualEditor
            config={config}
            activeServer={activeServer}
            onSelectServer={setActiveServer}
            onAddServer={() => setServerModal({})}
            onEditServer={(name) => setServerModal({ name })}
            onDeleteServer={(name) => setConfirmModal({
              msg: `Delete server "${name}" and all its routes?`,
              onConfirm: () => deleteServer(name),
            })}
            onAddRoute={(serverName) => setRouteModal({ serverName, routeIdx: null })}
            onEditRoute={(serverName, routeIdx) => setRouteModal({ serverName, routeIdx })}
            onDeleteRoute={(serverName, routeIdx) => setConfirmModal({
              msg: 'Delete this route?',
              onConfirm: () => deleteRoute(serverName, routeIdx),
            })}
            onReorderRoutes={reorderRoutes}
          />
        ) : (
          <JsonEditor
            config={config}
            onChange={handleJsonChange}
            onApply={applyConfig}
            onStatusMsg={showStatus}
          />
        )}
      </div>

      {routeModal && (
        <RouteModal
          serverName={routeModal.serverName}
          routeIdx={routeModal.routeIdx}
          route={routeModal.routeIdx !== null
            ? getServers(config)[routeModal.serverName]?.routes?.[routeModal.routeIdx]
            : null}
          onSave={saveRoute}
          onClose={() => setRouteModal(null)}
        />
      )}

      {serverModal !== null && (
        <ServerModal
          name={serverModal.name}
          listen={serverModal.name ? getServers(config)[serverModal.name]?.listen : undefined}
          onSave={saveServer}
          onClose={() => setServerModal(null)}
        />
      )}

      {confirmModal && (
        <ConfirmModal
          msg={confirmModal.msg}
          onConfirm={() => { confirmModal.onConfirm(); setConfirmModal(null) }}
          onClose={() => setConfirmModal(null)}
        />
      )}
    </div>
  )
}
