import React, { useMemo, useState } from 'react'
import { AppHeader, BottomNav, Logo, PageHeader, Sheet, StatusBar, Toast } from './components/UI.jsx'
import Icon from './components/Icon.jsx'
import HomePage from './pages/HomePage.jsx'
import CreatePage from './pages/CreatePage.jsx'
import VideoStudioPage from './pages/VideoStudioPage.jsx'
import OneClickPage from './pages/OneClickPage.jsx'
import DrawPage from './pages/DrawPage.jsx'
import MusicPage from './pages/MusicPage.jsx'
import TalkingPage from './pages/TalkingPage.jsx'
import PhotoMotionPage from './pages/PhotoMotionPage.jsx'
import PptPage from './pages/PptPage.jsx'
import ChatPage from './pages/ChatPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import { loadSettings, saveSettings } from './lib/api.js'

const TAB_ROUTES = ['home', 'create', 'chat', 'profile']
const ALL_ROUTES = ['home', 'create', 'video', 'oneclick', 'draw', 'music', 'talk', 'sing', 'dance', 'ppt', 'chat', 'profile', 'history']

function routeFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '')
  return ALL_ROUTES.includes(hash) ? hash : 'home'
}

export default function App() {
  const initialRoute = routeFromHash()
  const [stack, setStack] = useState([initialRoute])
  const [activeTab, setActiveTab] = useState(TAB_ROUTES.includes(initialRoute) ? initialRoute : 'home')
  const [toast, setToast] = useState(null)
  const [settings, setSettings] = useState(loadSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [creations, setCreations] = useState([])
  const [installPrompt, setInstallPrompt] = useState(null)
  const route = stack[stack.length - 1]

  React.useEffect(() => {
    const nextHash = `#${route}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }
  }, [route])

  React.useEffect(() => {
    const onHashChange = () => {
      const next = routeFromHash()
      setStack([next])
      setActiveTab(TAB_ROUTES.includes(next) ? next : 'home')
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  React.useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const onInstalled = () => setInstallPrompt(null)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const showToast = (message, type = 'info') => setToast({ message, type, id: Date.now() })

  const openTab = (tab) => {
    setActiveTab(tab)
    setStack([tab])
  }

  const push = (next) => {
    setStack((current) => [...current, next])
  }

  const goBack = () => {
    setStack((current) => (current.length > 1 ? current.slice(0, -1) : [activeTab]))
  }

  const addCreation = (creation) => {
    setCreations((current) => [{ ...creation, id: `${Date.now()}-${Math.random()}` }, ...current].slice(0, 24))
  }

  const updateSettings = (next) => {
    setSettings(next)
    saveSettings(next)
  }

  const page = useMemo(() => {
    switch (route) {
      case 'home':
        return <HomePage navigate={push} openTab={openTab} creations={creations} />
      case 'create':
        return <CreatePage navigate={push} />
      case 'video':
        return <VideoStudioPage onBack={goBack} onCreated={addCreation} showToast={showToast} />
      case 'oneclick':
        return <OneClickPage onBack={goBack} onCreated={addCreation} showToast={showToast} settings={settings} />
      case 'draw':
        return <DrawPage onBack={goBack} onCreated={addCreation} showToast={showToast} settings={settings} />
      case 'music':
        return <MusicPage onBack={goBack} onCreated={addCreation} showToast={showToast} />
      case 'talk':
        return <TalkingPage onBack={goBack} showToast={showToast} />
      case 'sing':
        return <PhotoMotionPage mode="sing" onBack={goBack} onCreated={addCreation} showToast={showToast} />
      case 'dance':
        return <PhotoMotionPage mode="dance" onBack={goBack} onCreated={addCreation} showToast={showToast} />
      case 'ppt':
        return <PptPage onBack={goBack} onCreated={addCreation} showToast={showToast} />
      case 'chat':
        return <ChatPage settings={settings} openSettings={() => setSettingsOpen(true)} showToast={showToast} />
      case 'profile':
        return (
          <ProfilePage
            navigate={push}
            openSettings={() => setSettingsOpen(true)}
            creations={creations}
            settings={settings}
            installPrompt={installPrompt}
            onInstall={async () => {
              if (!installPrompt) {
                showToast('请在浏览器菜单中选择「添加到主屏幕 / 安装应用」', 'info')
                return
              }
              await installPrompt.prompt()
              await installPrompt.userChoice
              setInstallPrompt(null)
              showToast('已发起安装，请在系统提示中确认', 'success')
            }}
            showToast={showToast}
          />
        )
      case 'history':
        return <HistoryPage onBack={goBack} creations={creations} />
      default:
        return <HomePage navigate={push} openTab={openTab} creations={creations} />
    }
  }, [route, creations, settings])

  const isTabRoute = TAB_ROUTES.includes(route)
  const activeNav = TAB_ROUTES.includes(route) ? route : activeTab

  return (
    <div className="site-shell">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <div className="ambient ambient-c" />
      <aside className="desktop-intro">
        <div className="desktop-brand">
          <Logo size={44} />
          <div>
            <div className="desktop-brand-name">Deep视频生成AI</div>
            <div className="desktop-brand-sub">全能AI视频创意工坊</div>
          </div>
        </div>
        <h1>
          一句话，
          <br />
          让灵感
          <br />
          秒速成真。
        </h1>
        <p>AI 视频 · AI 绘图 · AI 音乐 · AI 口播 · 智能助手，一个 App 全部装进口袋。</p>
        <div className="desktop-points">
          <span><Icon name="film" size={17} /> 图生视频</span>
          <span><Icon name="wand" size={17} /> 一键成片</span>
          <span><Icon name="sparkles" size={17} /> 8 大创作能力</span>
        </div>
        <div className="desktop-note">网页演示版 · 无需安装 · 本地生成</div>
      </aside>

      <main className="phone-wrap">
        <div className="phone-frame">
          <div className="phone-notch" />
          <div className="app-shell">
            <StatusBar />
            <div className={`app-screen ${isTabRoute ? 'with-tabs' : ''}`}>
              <div className="route-enter" key={route}>
                {page}
              </div>
            </div>
            {isTabRoute ? <BottomNav active={activeNav} onChange={openTab} /> : null}
          </div>
        </div>
        <div className="phone-caption">
          <span className="caption-dot" />
          可直接体验 · 上传图片生成动态视频
        </div>
      </main>

      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={(next) => {
          updateSettings(next)
          setSettingsOpen(false)
          showToast('设置已保存', 'success')
        }}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}

function SettingsSheet({ open, onClose, settings, onSave }) {
  const [draft, setDraft] = useState(settings)
  React.useEffect(() => {
    if (open) setDraft(settings)
  }, [open, settings])

  return (
    <Sheet open={open} onClose={onClose} title="API 设置" className="settings-sheet">
      <div className="field-group">
        <label className="field-label" htmlFor="baseUrl">接口地址</label>
        <input
          id="baseUrl"
          className="text-input"
          value={draft.baseUrl}
          onChange={(event) => setDraft({ ...draft, baseUrl: event.target.value })}
          placeholder="https://api.siliconflow.cn/v1"
        />
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="apiKey">API Key</label>
        <input
          id="apiKey"
          className="text-input"
          type="password"
          value={draft.apiKey}
          onChange={(event) => setDraft({ ...draft, apiKey: event.target.value })}
          placeholder="sk-..."
        />
        <p className="field-hint">仅保存在本机浏览器 localStorage，不会上传到第三方服务器。</p>
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="model">对话模型</label>
        <input
          id="model"
          className="text-input"
          value={draft.model}
          onChange={(event) => setDraft({ ...draft, model: event.target.value })}
          placeholder="deepseek-ai/DeepSeek-R1"
        />
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="imageModel">绘图模型</label>
        <input
          id="imageModel"
          className="text-input"
          value={draft.imageModel}
          onChange={(event) => setDraft({ ...draft, imageModel: event.target.value })}
          placeholder="Kwai-Kolors/Kolors"
        />
      </div>
      <div className="settings-tip">
        <Icon name="sparkles" size={16} />
        <span>不填 API Key 也可以使用全部本地演示功能；填写后将启用真实 AI 对话与绘图。</span>
      </div>
      <button type="button" className="button button-primary button-block" onClick={() => onSave(draft)}>
        保存设置
      </button>
    </Sheet>
  )
}
