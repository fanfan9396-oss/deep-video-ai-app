import React, { useEffect } from 'react'
import Icon from './Icon.jsx'

export function Logo({ size = 40 }) {
  return (
    <div className="brand-logo" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id="brandGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#49d4ff" />
            <stop offset="52%" stopColor="#5f8dff" />
            <stop offset="100%" stopColor="#9b5cff" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="14" fill="url(#brandGradient)" />
        <path d="M19.5 14.5 35 24l-15.5 9.5v-19Z" fill="rgba(255,255,255,.96)" />
        <path d="M11 18.5c2.8-1 4.4-.4 5.7 1.1M11 24c2.8-1 4.4-.4 5.7 1.1M11 29.5c2.8-1 4.4-.4 5.7 1.1" stroke="rgba(255,255,255,.55)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  )
}

export function AppHeader({ title = 'Deep视频生成AI', subtitle = '全能AI视频创意工坊', right, showLogo = true }) {
  return (
    <header className="app-header">
      <div className="app-header-left">
        {showLogo && <Logo size={38} />}
        <div className="app-header-copy">
          <div className="app-header-title">{title}</div>
          {subtitle ? <div className="app-header-subtitle">{subtitle}</div> : null}
        </div>
      </div>
      <div className="app-header-right">{right}</div>
    </header>
  )
}

export function PageHeader({ title, subtitle, onBack, right }) {
  return (
    <header className="page-header">
      <button type="button" className="icon-button" onClick={onBack} aria-label="返回">
        <Icon name="left" size={21} />
      </button>
      <div className="page-header-copy">
        <div className="page-header-title">{title}</div>
        {subtitle ? <div className="page-header-subtitle">{subtitle}</div> : null}
      </div>
      <div className="page-header-right">{right}</div>
    </header>
  )
}

export function BottomNav({ active, onChange }) {
  const items = [
    { id: 'home', label: '首页', icon: 'home' },
    { id: 'create', label: '创作', icon: 'sparkles' },
    { id: 'chat', label: '助手', icon: 'chat' },
    { id: 'profile', label: '我的', icon: 'user' },
  ]
  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`bottom-nav-item ${active === item.id ? 'is-active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          <span className="bottom-nav-icon">
            <Icon name={item.icon} size={21} strokeWidth={active === item.id ? 2.2 : 1.8} />
          </span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  )
}

export function Chip({ active, children, onClick, tone = 'default', className = '' }) {
  return (
    <button type="button" className={`chip ${active ? 'is-active' : ''} tone-${tone} ${className}`} onClick={onClick}>
      {children}
    </button>
  )
}

export function Button({ children, variant = 'primary', icon, loading, className = '', ...props }) {
  return (
    <button type="button" className={`button button-${variant} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading ? <span className="spinner" /> : icon ? <Icon name={icon} size={18} /> : null}
      <span>{children}</span>
    </button>
  )
}

export function Sheet({ open, onClose, title, children, className = '' }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="sheet-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`sheet ${className}`}>
        <div className="sheet-handle" />
        {title ? (
          <div className="sheet-header">
            <div className="sheet-title">{title}</div>
            <button type="button" className="icon-button" onClick={onClose} aria-label="关闭">
              <Icon name="close" size={19} />
            </button>
          </div>
        ) : null}
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}

export function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(onClose, 2600)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null
  return (
    <div className="toast">
      <span className={`toast-dot ${toast.type || 'info'}`} />
      <span>{toast.message}</span>
    </div>
  )
}

export function EmptyState({ icon = 'sparkles', title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon name={icon} size={26} />
      </div>
      <div className="empty-state-title">{title}</div>
      {description ? <div className="empty-state-desc">{description}</div> : null}
      {action}
    </div>
  )
}

export function SectionTitle({ title, action, onAction }) {
  return (
    <div className="section-title-row">
      <div className="section-title">{title}</div>
      {action ? (
        <button type="button" className="section-action" onClick={onAction}>
          {action}
          <Icon name="chevron" size={14} />
        </button>
      ) : null}
    </div>
  )
}

export function StatusBar() {
  const [time, setTime] = React.useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="status-bar">
      <span>{time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
      <div className="status-icons">
        <svg width="17" height="12" viewBox="0 0 17 12" fill="none" aria-hidden="true">
          <rect x="0" y="7" width="3" height="5" rx="1" fill="currentColor" />
          <rect x="4.5" y="5" width="3" height="7" rx="1" fill="currentColor" />
          <rect x="9" y="2.5" width="3" height="9.5" rx="1" fill="currentColor" />
          <rect x="13.5" y="0" width="3" height="12" rx="1" fill="currentColor" opacity=".35" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden="true">
          <path d="M1 4.8a10 10 0 0 1 14 0M3.5 7.3a6.4 6.4 0 0 1 9 0M6.2 9.8a2.6 2.6 0 0 1 3.6 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <svg width="23" height="12" viewBox="0 0 23 12" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="19" height="10" rx="3" stroke="currentColor" strokeWidth="1.3" opacity=".65" />
          <rect x="3" y="3" width="14.5" height="6" rx="1.5" fill="currentColor" />
          <path d="M21.5 4v4a2.4 2.4 0 0 0 0-4Z" fill="currentColor" opacity=".65" />
        </svg>
      </div>
    </div>
  )
}
