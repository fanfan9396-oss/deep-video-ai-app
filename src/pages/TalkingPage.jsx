import React, { useMemo, useRef, useState } from 'react'
import { Button, Chip, PageHeader } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'

const avatars = [
  { id: 'xiaoshen', name: '小深', tag: '甜酷少女', className: 'avatar-xiaoshen', pitch: 1.18, rate: 1.02, voice: '温柔女声' },
  { id: 'ale', name: '阿乐', tag: '磁性学长', className: 'avatar-ale', pitch: 0.9, rate: 0.96, voice: '磁性男声' },
  { id: 'momo', name: 'MOMO', tag: '元气主播', className: 'avatar-momo', pitch: 1.28, rate: 1.12, voice: '元气少女' },
]

const defaultScript = '大家好，我是你的 AI 数字人搭档。今天想和你分享一个把灵感变成视频的小方法：先写下一句故事种子，再让 AI 帮你拆成四个镜头，最后加上音乐和字幕，一条完整的短片就完成了。'

export default function TalkingPage({ onBack, showToast }) {
  const [avatarId, setAvatarId] = useState('xiaoshen')
  const [script, setScript] = useState(defaultScript)
  const [speaking, setSpeaking] = useState(false)
  const [caption, setCaption] = useState('')
  const utteranceRef = useRef(null)
  const currentAvatar = avatars.find((item) => item.id === avatarId)

  const sentences = useMemo(
    () => script.split(/(?<=[。！？!?])/).map((item) => item.trim()).filter(Boolean),
    [script],
  )

  const start = () => {
    if (!script.trim()) {
      showToast('先输入一段口播文案吧', 'error')
      return
    }
    if (!window.speechSynthesis) {
      showToast('当前浏览器不支持语音播报', 'error')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(script)
    utterance.lang = 'zh-CN'
    utterance.rate = currentAvatar.rate
    utterance.pitch = currentAvatar.pitch
    const voices = window.speechSynthesis.getVoices()
    const chineseVoice = voices.find((voice) => /zh|chinese|mandarin/i.test(`${voice.lang} ${voice.name}`))
    if (chineseVoice) utterance.voice = chineseVoice
    utterance.onstart = () => {
      setSpeaking(true)
      setCaption(sentences[0] || script)
    }
    utterance.onboundary = (event) => {
      if (!sentences.length) return
      let total = 0
      for (const sentence of sentences) {
        total += sentence.length
        if (event.charIndex <= total) {
          setCaption(sentence)
          break
        }
      }
    }
    utterance.onend = () => {
      setSpeaking(false)
      setCaption('')
    }
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  const stop = () => {
    window.speechSynthesis?.cancel()
    setSpeaking(false)
    setCaption('')
  }

  return (
    <div className="page talking-page">
      <PageHeader
        title="AI 口播"
        subtitle="输入文案，数字人自动播报"
        onBack={onBack}
        right={
          <span className="credit-pill">
            <Icon name="sparkles" size={13} />
            30 积分
          </span>
        }
      />

      <div className="talking-preview">
        <div className="talking-scene">
          <div className="talking-bg-glow" />
          <span className="talking-grid" />
          <div className={`talking-avatar ${currentAvatar.className} ${speaking ? 'is-speaking' : ''}`}>
            <span className="avatar-hair" />
            <span className="avatar-face">
              <span className="avatar-eye eye-left" />
              <span className="avatar-eye eye-right" />
              <span className="avatar-nose" />
              <span className="avatar-mouth" />
            </span>
            <span className="avatar-body" />
          </div>
          <div className="talking-caption-area">
            {caption ? <span>{caption}</span> : <span className="caption-ghost">点击下方按钮开始口播</span>}
          </div>
          <div className="talking-watermark">DEEP DIGITAL HUMAN</div>
        </div>
        <div className="talking-status">
          <span className={`live-dot ${speaking ? 'speaking' : ''}`} />
          {speaking ? '正在播报' : '预览待机'}
          <span className="talking-status-right">{currentAvatar.voice}</span>
        </div>
      </div>

      <div className="avatar-picker">
        {avatars.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`avatar-option ${avatarId === item.id ? 'is-active' : ''}`}
            onClick={() => {
              stop()
              setAvatarId(item.id)
            }}
          >
            <span className={`avatar-mini ${item.className}`}>
              <span />
            </span>
            <span className="avatar-option-copy">
              <strong>{item.name}</strong>
              <small>{item.tag}</small>
            </span>
            {avatarId === item.id ? <span className="avatar-check"><Icon name="check" size={10} /></span> : null}
          </button>
        ))}
      </div>

      <div className="talking-script-card">
        <div className="field-title-row">
          <label className="field-title" htmlFor="talkScript">口播文案</label>
          <span className="field-hint-inline">{script.length}/500</span>
        </div>
        <textarea
          id="talkScript"
          className="prompt-textarea talk-textarea"
          value={script}
          onChange={(event) => setScript(event.target.value.slice(0, 500))}
          placeholder="输入想让数字人播报的文案…"
        />
        <div className="talking-tools">
          <Chip onClick={() => setScript(defaultScript)}>示例文案</Chip>
          <Chip onClick={() => setScript(`很多人问，AI 视频到底能做什么？其实答案很简单：把你脑海里的画面，变成别人看得见的现实。`)}>口播风格</Chip>
          <Chip onClick={() => setScript('')}>清空</Chip>
        </div>
        {speaking ? (
          <Button variant="secondary" className="button-block" icon="pause" onClick={stop}>
            停止播报
          </Button>
        ) : (
          <Button variant="primary" className="button-block" icon="mic" onClick={start}>
            开始口播
          </Button>
        )}
      </div>
      <p className="generation-note">使用浏览器原生语音合成 · 建议佩戴耳机试听</p>
    </div>
  )
}
