import React, { useRef, useState } from 'react'
import { Button, Chip, PageHeader, Sheet } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'
import { createPerformanceVideo, downloadUrl, fileToDataUrl } from '../lib/media.js'

export default function PhotoMotionPage({ mode = 'dance', onBack, onCreated, showToast }) {
  const isDance = mode === 'dance'
  const title = isDance ? '照片跳舞' : '照片唱歌'
  const fileRef = useRef(null)
  const [image, setImage] = useState(null)
  const [prompt, setPrompt] = useState(
    isDance ? '跟着节奏左右摇摆，舞台灯光闪耀，卡点动作利落' : '跟着旋律自然开口唱歌，温柔微笑，舞台灯光柔和',
  )
  const [mood, setMood] = useState(isDance ? '女团舞' : '甜歌')
  const [duration, setDuration] = useState(8)
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [resultOpen, setResultOpen] = useState(false)

  const moods = isDance ? ['女团舞', 'Hiphop', '复古迪斯科', '卡点变装', '电音派对'] : ['甜歌', '流行', '民谣', '儿歌', '经典老歌']

  const handleFile = async (files) => {
    const file = files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast('请选择图片文件', 'error')
      return
    }
    try {
      setImage(await fileToDataUrl(file))
    } catch {
      showToast('图片读取失败，请重试', 'error')
    }
  }

  const generate = async () => {
    if (!image) {
      showToast('请先上传一张照片', 'error')
      return
    }
    setGenerating(true)
    setProgress(0)
    try {
      const video = await createPerformanceVideo({
        image,
        mode,
        prompt,
        duration,
        style: isDance ? 'cyber' : 'cute',
        onProgress: setProgress,
      })
      setResult(video)
      setResultOpen(true)
      onCreated?.({
        type: mode,
        title: prompt.slice(0, 32),
        poster: video.poster,
        url: video.url,
        meta: `${title} · ${duration}s`,
      })
    } catch (error) {
      console.error(error)
      showToast('生成失败，请换一张正面清晰的照片重试', 'error')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="page photo-motion-page">
      <PageHeader
        title={title}
        subtitle={isDance ? '让照片跟着音乐跳起来' : '让照片开口唱歌'}
        onBack={onBack}
        right={
          <span className="credit-pill">
            <Icon name="sparkles" size={13} />
            30 积分
          </span>
        }
      />

      <div className={`photo-motion-hero ${isDance ? 'dance' : 'sing'}`}>
        <div className="photo-motion-orb" />
        <div className="photo-motion-copy">
          <div className="hero-eyebrow">
            <Icon name={isDance ? 'music' : 'mic'} size={14} />
            {isDance ? 'PHOTO DANCE' : 'PHOTO SING'}
          </div>
          <h2>{isDance ? '一张照片\n跳成全场焦点' : '让照片\n开口唱给你听'}</h2>
          <p>{isDance ? '自动卡点 · 舞台灯光 · 动感节拍' : '自然开口 · 情绪演唱 · 舞台氛围'}</p>
        </div>
        <div className="photo-motion-sticker">
          {isDance ? '♫' : '♪'}
        </div>
      </div>

      <div className="studio-card photo-upload-card">
        <div className="studio-card-title-row">
          <div>
            <div className="studio-card-title">上传照片</div>
            <div className="studio-card-sub">建议使用正面、清晰、无遮挡的人像照片</div>
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => handleFile(event.target.files)} />
        {image ? (
          <div className={`photo-stage-preview ${isDance ? 'is-dancing' : 'is-singing'}`}>
            <img src={image} alt="上传照片" />
            <div className="photo-stage-light" />
            <div className="photo-equalizer">
              {Array.from({ length: 16 }).map((_, index) => (
                <span key={index} style={{ animationDelay: `${index * 0.08}s` }} />
              ))}
            </div>
            <button type="button" className="upload-remove" onClick={() => setImage(null)} aria-label="移除照片">
              <Icon name="close" size={13} />
            </button>
          </div>
        ) : (
          <button type="button" className="photo-upload-empty" onClick={() => fileRef.current?.click()}>
            <span className="upload-icon"><Icon name="plus" size={24} /></span>
            <strong>添加一张照片</strong>
            <small>支持 JPG / PNG / WebP</small>
          </button>
        )}
      </div>

      <div className="field-block">
        <div className="field-title-row">
          <label className="field-title" htmlFor="performancePrompt">{isDance ? '舞蹈描述' : '演唱描述'}</label>
          <span className="field-hint-inline">AI 自动匹配动作</span>
        </div>
        <textarea
          id="performancePrompt"
          className="prompt-textarea"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          maxLength={300}
          placeholder={isDance ? '描述想要的舞蹈风格和氛围…' : '描述想要的声音和演唱氛围…'}
        />
      </div>

      <div className="field-block">
        <div className="field-title-row">
          <div className="field-title">{isDance ? '舞蹈风格' : '歌曲风格'}</div>
          <span className="field-hint-inline">已选 {mood}</span>
        </div>
        <div className="mood-row photo-mood-row">
          {moods.map((item) => (
            <Chip key={item} active={mood === item} onClick={() => setMood(item)}>
              {item}
            </Chip>
          ))}
        </div>
      </div>

      <div className="settings-row">
        <div className="setting-group">
          <div className="setting-label">视频时长</div>
          <div className="setting-options">
            {[5, 8, 12].map((value) => (
              <button type="button" key={value} className={`setting-option ${duration === value ? 'is-active' : ''}`} onClick={() => setDuration(value)}>
                {value}s
              </button>
            ))}
          </div>
        </div>
        <div className="setting-group">
          <div className="setting-label">输出画质</div>
          <div className="setting-options">
            <button type="button" className="setting-option is-active">720p</button>
            <button type="button" className="setting-option">1080p</button>
          </div>
        </div>
      </div>

      <Button variant="primary" className="button-block" icon={isDance ? 'music' : 'mic'} loading={generating} onClick={generate}>
        立即生成{title}
      </Button>
      <p className="generation-note">生成内容为本地动效演示 · 建议使用不超过 15MB 的图片</p>

      {generating ? (
        <div className="generation-overlay">
          <div className="generation-panel">
            <div className="generation-orbit">
              <div className="generation-ring ring-1" />
              <div className="generation-ring ring-2" />
              <div className="generation-core"><Icon name={isDance ? 'music' : 'mic'} size={28} /></div>
            </div>
            <div className="generation-title">正在生成{title}</div>
            <div className="generation-sub">动作建模 · {progress}%</div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
            {image ? <div className="generation-thumbs"><img src={image} alt="" className="gen-thumb" /></div> : null}
          </div>
        </div>
      ) : null}

      <Sheet open={resultOpen && !!result} onClose={() => setResultOpen(false)} title={`${title} · 生成完成`} className="result-sheet">
        {result ? (
          <div className="result-content">
            <div className="result-video-wrap ratio-9-16">
              <video src={result.url} poster={result.poster} autoPlay loop controls playsInline />
              <span className="result-badge"><Icon name="sparkles" size={12} /> AI 生成</span>
            </div>
            <div className="result-title">{prompt}</div>
            <div className="result-meta">{title} · {duration}s · 9:16</div>
            <div className="result-actions">
              <button type="button" className="result-action primary" onClick={() => downloadUrl(result.url, `deep-${mode}-video.webm`)}>
                <Icon name="download" size={18} /> 保存视频
              </button>
              <button type="button" className="result-action" onClick={() => setResultOpen(false)}>
                <Icon name="refresh" size={18} /> 再生成一版
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  )
}
