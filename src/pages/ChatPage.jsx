import React, { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { Logo } from '../components/UI.jsx'
import { streamChat } from '../lib/api.js'

const initialMessage = {
  id: 'hello',
  role: 'assistant',
  content: '你好，我是 Deep 视频生成 AI 的智能助手。\n\n我可以帮你写短视频脚本、拆分镜、构思画面提示词，也能直接回答问题。你想先创作点什么？',
}

const suggestions = ['帮我写一条 15 秒短视频脚本', '给我一组电影感画面提示词', '怎么做一条爆款产品短片？']

function Message({ message }) {
  const isUser = message.role === 'user'
  return (
    <div className={`chat-message ${isUser ? 'is-user' : 'is-assistant'}`}>
      {!isUser ? (
        <span className="chat-avatar">
          <Logo size={30} />
        </span>
      ) : null}
      <div className="chat-bubble-wrap">
        {!isUser && message.thinking ? (
          <details className="thinking-block">
            <summary>
              <Icon name="sparkles" size={13} />
              已完成深度思考
              <Icon name="chevron" size={12} />
            </summary>
            <p>先理解你的目标，再把答案整理成可以直接执行的步骤。</p>
          </details>
        ) : null}
        <div className={`chat-bubble ${isUser ? 'user-bubble' : 'assistant-bubble'} ${message.streaming ? 'is-streaming' : ''}`}>
          {message.content || (message.streaming ? '正在思考…' : '')}
          {message.streaming ? <span className="typing-caret" /> : null}
        </div>
      </div>
      {isUser ? <span className="user-avatar">我</span> : null}
    </div>
  )
}

export default function ChatPage({ settings, openSettings, showToast }) {
  const [messages, setMessages] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('deepvideo_ai_chat_v1') || 'null')
      if (Array.isArray(stored) && stored.length) {
        return stored.map((message) => ({ ...message, streaming: false }))
      }
    } catch {
      // Ignore invalid local history.
    }
    return [initialMessage]
  })
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [deepThink, setDeepThink] = useState(true)
  const [webSearch, setWebSearch] = useState(false)
  const inputRef = useRef(null)
  const messagesRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    localStorage.setItem('deepvideo_ai_chat_v1', JSON.stringify(messages.filter((message) => !message.streaming)))
  }, [messages])

  const send = async (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text || sending) return
    setInput('')
    const userMessage = { id: `user-${Date.now()}`, role: 'user', content: text }
    const assistantId = `assistant-${Date.now()}`
    const assistantMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      thinking: deepThink,
      streaming: true,
    }
    const nextMessages = [...messages, userMessage]
    setMessages([...nextMessages, assistantMessage])
    setSending(true)
    const controller = new AbortController()
    abortRef.current = controller

    const system = {
      role: 'system',
      content: `你是 Deep 视频生成 AI 的智能助手，擅长短视频脚本、分镜、AI 画面提示词和内容创意。请用简体中文回答，简洁、有行动感。${deepThink ? '回答前先在心里完成深度思考，不要输出思考过程。' : ''}${webSearch ? '必要时提醒用户联网搜索信息。' : ''}`,
    }

    try {
      await streamChat({
        messages: [system, ...nextMessages.map(({ role, content }) => ({ role, content }))],
        settings,
        signal: controller.signal,
        onDelta: (delta) => {
          setMessages((current) => current.map((message) => (
            message.id === assistantId ? { ...message, content: message.content + delta } : message
          )))
        },
      })
    } catch (error) {
      if (error?.name === 'AbortError') {
        setMessages((current) => current.map((message) => (
          message.id === assistantId ? { ...message, content: `${message.content}\n\n（已停止生成）`, streaming: false } : message
        )))
      } else {
        setMessages((current) => current.map((message) => (
          message.id === assistantId ? { ...message, content: error?.message || '请求失败，请检查 API 设置后重试。', streaming: false } : message
        )))
        showToast(error?.message || '对话请求失败', 'error')
      }
    } finally {
      setMessages((current) => current.map((message) => (
        message.id === assistantId ? { ...message, streaming: false } : message
      )))
      setSending(false)
      abortRef.current = null
    }
  }

  const stop = () => {
    abortRef.current?.abort()
  }

  return (
    <div className="page chat-page">
      <header className="chat-header">
        <div className="chat-header-left">
          <span className="chat-ai-avatar">
            <Icon name="sparkles" size={19} />
          </span>
          <div>
            <div className="chat-header-title">
              智能助理
              <span className="verified-badge">PRO</span>
            </div>
            <div className="chat-header-sub">
              <span className="online-dot" /> DeepSeek R1 满血版
            </div>
          </div>
        </div>
        <div className="chat-header-actions">
          <button type="button" className="icon-button soft" onClick={() => showToast('新建对话已就绪', 'success')} aria-label="新建对话">
            <Icon name="plus" size={19} />
          </button>
          <button type="button" className="icon-button soft" onClick={openSettings} aria-label="设置">
            <Icon name="settings" size={19} />
          </button>
        </div>
      </header>

      <div className="chat-mode-row">
        <button type="button" className={`chat-mode-chip ${deepThink ? 'is-active' : ''}`} onClick={() => setDeepThink(!deepThink)}>
          <Icon name="sparkles" size={13} />
          深度思考 (R1)
        </button>
        <button type="button" className={`chat-mode-chip ${webSearch ? 'is-active' : ''}`} onClick={() => setWebSearch(!webSearch)}>
          <Icon name="search" size={13} />
          联网搜索
        </button>
        <span className="chat-mode-note">{settings.apiKey ? '已连接 API' : '本地演示'}</span>
      </div>

      <div className="chat-messages" ref={messagesRef}>
        <div className="chat-day">今天</div>
        {messages.map((message) => <Message key={message.id} message={message} />)}
        {messages.length === 1 ? (
          <div className="chat-suggestions">
            {suggestions.map((suggestion) => (
              <button type="button" key={suggestion} onClick={() => send(suggestion)}>
                {suggestion}
                <Icon name="chevron" size={13} />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {sending ? (
        <button type="button" className="chat-stop" onClick={stop}>
          <span className="stop-square" />
          停止生成
        </button>
      ) : null}

      <div className="chat-composer">
        <button type="button" className="composer-plus" onClick={() => inputRef.current?.focus()} aria-label="添加">
          <Icon name="plus" size={20} />
        </button>
        <div className="composer-input-wrap">
          <input
            ref={inputRef}
            className="composer-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                send()
              }
            }}
            placeholder="有什么问题尽管问我…"
          />
          <button type="button" className="composer-send" onClick={() => send()} disabled={!input.trim() || sending} aria-label="发送">
            <Icon name="right" size={18} />
          </button>
        </div>
      </div>
      <div className="chat-footer-space" />
    </div>
  )
}
