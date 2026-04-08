import { Github, RefreshCw, Play, Zap } from 'lucide-react'

const GITHUB_REPO = 'https://github.com/sd-leighericksen/simple-caddy-ui'

const tabs = [
  { id: 'visual', label: 'Visual Editor', icon: '🧩' },
  { id: 'json',   label: 'JSON Editor',   icon: '{ }' },
]

export default function Header({ caddyUrl, onCaddyUrlChange, onLoad, onApply, activeTab, onTabChange }) {
  return (
    <header className="flex-shrink-0 bg-surface border-b border-border">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-5 h-14">
        {/* Logo */}
        <div className="flex items-center gap-2 mr-2 flex-shrink-0">
          <div className="w-7 h-7 bg-accent/20 border border-accent/30 rounded-lg flex items-center justify-center flex-shrink-0">
            <Zap size={14} className="text-accent-hover" />
          </div>
          <span className="font-bold text-[15px] tracking-tight text-slate-100 whitespace-nowrap">
            Simple Caddy UI
          </span>
        </div>

        {/* Caddy API URL */}
        <div className="flex items-center gap-2 bg-surface2 border border-border rounded-md px-3 h-8 ml-2">
          <span className="text-xs text-muted whitespace-nowrap">Caddy API</span>
          <input
            type="text"
            value={caddyUrl}
            onChange={e => onCaddyUrlChange(e.target.value)}
            placeholder="http://localhost:2019"
            className="bg-transparent border-none outline-none text-slate-300 font-mono text-xs w-48"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={onLoad}
            className="flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-md
                       bg-surface2 border border-border text-slate-300
                       hover:bg-surface3 hover:border-border-light transition-all"
          >
            <RefreshCw size={13} />
            Load Config
          </button>
          <button
            onClick={onApply}
            className="flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-md
                       bg-accent border border-accent text-white
                       hover:bg-accent-hover hover:border-accent-hover transition-all"
          >
            <Play size={13} />
            Apply Config
          </button>
        </div>

        {/* Credit + GitHub */}
        <div className="flex items-center gap-3 ml-4 pl-4 border-l border-border">
          <span className="text-xs text-muted hidden sm:block">
            By <span className="text-slate-400 font-medium">Leigh Ericksen</span>
          </span>
          <a
            href={GITHUB_REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-8 h-8 rounded-md
                       bg-surface2 border border-border text-muted
                       hover:bg-surface3 hover:border-border-light hover:text-slate-300
                       transition-all"
            title="View on GitHub"
          >
            <Github size={15} />
          </a>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex px-5 gap-1 border-t border-border/60">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-all -mb-px
              ${activeTab === tab.id
                ? 'border-accent text-accent-hover'
                : 'border-transparent text-muted hover:text-slate-300'
              }`}
          >
            <span className="text-sm">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  )
}
