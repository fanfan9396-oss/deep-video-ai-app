import React, { useRef, useState } from 'react'
import { Button, Chip, PageHeader, Sheet, SectionTitle } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'
import { createMotionVideo, downloadUrl, fileToDataUrl } from '../lib/media.js'
import { enhancePrompt } from '../lib/api.js'

const modes = [
  { id: 'single', label: '单图生成', short: '单图', icon: 'image', need: 1 },
  { id: 'dual', label: '双图互动', short: '双图', icon: 'heart', need: 2 },
  { id: 'triple', label: '三图融合', short: '三图', icon: 'sparkles', need: 3 },
  { id: 'text', label: '文生视频', short: '文生', icon: 'film', need: 0 },
]

const styles = [
  { id: 'cinematic', label: '电影质感' },
  { id: 'anime', label: '动漫 2.0' },
  { id: 'realistic', label: '真实写真' },
  { id: 'cyber', label: '赛博朋克' },
  { id: 'guofeng', label: '国风国潮' },
  { id: 'cute', label: '3D 卡通' },
]

const promptIdeas = [
  '让她对着镜头眨眼微笑，发丝随风轻动，电影感暖光',
  '人物走进雨夜霓虹街头，镜头缓慢跟随，赛博朋克质感',
  '照片里的角色转身看向镜头，背景光斑缓缓流动',
]

const stageNames = ['解析画面主体', '生成关键帧', '补间镜头运动', '合成光影与音乐', '导出成片']

function modeTitle(mode) {
  return modes.find((item) => item.id === mode)?.label || 'AI 视频'
}

export default function VideoStudioPage({ onBack, onCreated, showToast }) {
  const [mode, setMode] = useState('single')
  const [images, setImages] = useState([])
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState('cinematic')
  const [ratio, setRatio] = useState('9:16')
  const [duration, setDuration] = useState(6)
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [resultOpen, setResultOpen] = useState(false)
  const fileInputs = [useRef(null), useRef(null), useRef(null)]

  const currentMode = modes.find((item) => item.id === mode)
  const need = currentMode?.need || 0

  const handleFiles = async (files, index) => {
    const file = files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast('请选择图片文件', 'error')
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      showToast('图片不能超过 15MB', 'error')
      return
    }
    try {
      const src = await fileToDataUrl(file)
      setImages((current) => {
        const next = [...current]
        next[index] = { src, name: file.name }
        return next
      })
    } catch {
      showToast('图片读取失败，请重试', 'error')
    }
  }

  const removeImage = (index) => {
    setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))
  }

  const generate = async () => {
    if (need > 0 && images.filter(Boolean).length < need) {
      showToast(`请先上传 ${need} 张图片`, 'error')
      return
    }
    const finalPrompt = prompt.trim() || (mode === 'text' ? '一座漂浮在云海中的未来城市，电影感，缓慢推进镜头' : '让画面自然流动，电影级光影')
    if (!prompt.trim()) setPrompt(finalPrompt)
    setGenerating(true)
    setProgress(0)
    try {
      const video = await createMotionVideo({
        images: images.slice(0, need).map((item) => item.src),
        prompt: finalPrompt,
        ratio,
        duration,
        style,
        mode,
        onProgress: (value) => setProgress(value),
      })
      setResult(video)
      setResultOpen(true)
      onCreated?.({
        type: 'video',
        title: finalPrompt.slice(0, 34),
        poster: video.poster,
        url: video.url,
        meta: `${modeTitle(mode)} · ${duration}s`,
      })
    } catch (error) {
      console.error(error)
      showToast(error?.message || '生成失败，请换一张图片重试', 'error')
    } finally {
      setGenerating(false)
    }
  }

  const stageIndex = Math.min(stageNames.length - 1, Math.floor((progress / 100) * stageNames.length))

  return (
    <div className="page studio-page">
      <PageHeader
        title="AI 视频生成"
        subtitle="上传图片，让画面动起来"
        onBack={onBack}
        right={
          <button type="button" className="icon-button soft" onClick={() => showToast('生成记录已为你保留在当前会话', 'info')} aria-label="历史">
            <Icon name="clock" size={19} />
          </button>
        }
      />

      <div className="mode-tabs">
        {modes.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`mode-tab ${mode === item.id ? 'is-active' : ''}`}
            onClick={() => {
              setMode(item.id)
              setImages([])
            }}
          >
            <Icon name={item.icon} size={16} />
            {item.short}
          </button>
        ))}
      </div>

      <div className="studio-card">
        <div className="studio-card-title-row">
          <div>
            <div className="studio-card-title">{modeTitle(mode)}</div>
            <div className="studio-card-sub">
              {need === 0 ? '输入画面描述，AI 直接生成短片' : `上传 ${need} 张照片，AI 自动融合并生成动态视频`}
            </div>
          </div>
          <span className="credit-pill">
            <Icon name="sparkles" size={13} />
            30 积分
          </span>
        </div>

        {need > 0 ? (
          <div className={`upload-grid upload-${need}`}>
            {Array.from({ length: need }).map((_, index) => {
              const image = images[index]
              return (
                <div key={index} className={`upload-slot ${image ? 'has-image' : ''}`}>
                  <input
                    ref={fileInputs[index]}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => handleFiles(event.target.files, index)}
                  />
                  {image ? (
                    <>
                      <img src={image.src} alt={`上传素材 ${index + 1}`} />
                      <button
                        type="button"
                        className="upload-remove"
                        onClick={() => removeImage(index)}
                        aria-label="移除图片"
                      >
                        <Icon name="close" size={13} />
                      </button>
                      <span className="upload-index">0{index + 1}</span>
                    </>
                  ) : (
                    <button type="button" className="upload-placeholder" onClick={() => fileInputs[index].current?.click()}>
                      <span className="upload-icon">
                        <Icon name="plus" size={23} />
                      </span>
                      <span>{index === 0 ? '添加图片' : `素材 ${index + 1}`}</span>
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-video-preview">
            <div className="text-video-orbit orbit-a" />
            <div className="text-video-orbit orbit-b" />
            <div className="text-video-core">
              <Icon name="film" size={28} />
            </div>
            <span>文生视频 · 直接描述你想要的画面</span>
          </div>
        )}
      </div>

      <div className="field-block">
        <div className="field-title-row">
          <label className="field-title" htmlFor="videoPrompt">画面描述</label>
          <button
            type="button"
            className="magic-link"
            onClick={() => setPrompt(enhancePrompt(prompt || (need ? '照片里的主角缓缓转头' : '未来城市天际线')))}
          >
            <Icon name="magic" size={14} />
            AI 帮我写
          </button>
        </div>
        <textarea
          id="videoPrompt"
          className="prompt-textarea"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          maxLength={500}
          placeholder={need ? '描述希望画面如何运动，例如：让她眨眼微笑，发丝被风轻轻吹动，镜头缓慢推进…' : '描述你想要的视频画面，例如：雨夜霓虹街头，女孩回头看向镜头，电影质感…'}
        />
        <div className="prompt-footer">
          <div className="prompt-ideas">
            {promptIdeas.slice(0, 2).map((idea) => (
              <button type="button" key={idea} className="prompt-pill" onClick={() => setPrompt(idea)}>
                {idea.slice(0, 12)}…
              </button>
            ))}
          </div>
          <span className="char-count">{prompt.length}/500</span>
        </div>
      </div>

      <div className="field-block">
        <div className="field-title-row">
          <div className="field-title">画面风格</div>
          <span className="field-hint-inline">已选 {styles.find((item) => item.id === style)?.label}</span>
        </div>
        <div className="style-grid">
          {styles.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`style-card style-${item.id} ${style === item.id ? 'is-active' : ''}`}
              onClick={() => setStyle(item.id)}
            >
              <span className="style-preview" />
              <span>{item.label}</span>
              {style === item.id ? (
                <span className="style-check">
                  <Icon name="check" size={10} />
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-row">
        <div className="setting-group">
          <div className="setting-label">画幅</div>
          <div className="setting-options">
            {['9:16', '1:1', '16:9'].map((value) => (
              <button type="button" key={value} className={`setting-option ${ratio === value ? 'is-active' : ''}`} onClick={() => setRatio(value)}>
                {value}
              </button>
            ))}
          </div>
        </div>
        <div className="setting-group">
          <div className="setting-label">时长</div>
          <div className="setting-options">
            {[5, 8, 12].map((value) => (
              <button type="button" key={value} className={`setting-option ${duration === value ? 'is-active' : ''}`} onClick={() => setDuration(value)}>
                {value}s
              </button>
            ))}
          </div>
        </div>
      </div>

      <Button variant="primary" className="button-block generate-button" icon="sparkles" onClick={generate} disabled={generating}>
        立即生成
      </Button>
      <p className="generation-note">生成内容仅用于演示 · 所有处理均在本地浏览器完成</p>

      {generating ? (
        <div className="generation-overlay">
          <div className="generation-panel">
            <div className="generation-orbit">
              <div className="generation-ring ring-1" />
              <div className="generation-ring ring-2" />
              <div className="generation-core">
                <Icon name="sparkles" size={28} />
              </div>
            </div>
            <div className="generation-title">正在生成你的视频</div>
            <div className="generation-sub">{stageNames[stageIndex]} · {progress}%</div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="stage-list">
              {stageNames.map((stage, index) => (
                <div key={stage} className={`stage-item ${index < stageIndex ? 'done' : index === stageIndex ? 'active' : ''}`}>
                  <span>{index < stageIndex ? <Icon name="check" size={11} /> : index + 1}</span>
                  {stage}
                </div>
              ))}
            </div>
            <div className="generation-thumbs">
              {images.slice(0, need).map((image, index) => (
                <img key={index} src={image.src} alt="" className={`gen-thumb thumb-${index}`} />
              ))}
              {need === 0 ? <div className="gen-thumb gen-thumb-glow"><Icon name="film" size={18} /></div> : null}
            </div>
          </div>
        </div>
      ) : null}

      <Sheet open={resultOpen && !!result} onClose={() => setResultOpen(false)} title="生成完成" className="result-sheet">
        {result ? (
          <div className="result-content">
            <div className={`result-video-wrap ratio-${ratio.replace(':', '-')}`}>
              <video src={result.url} poster={result.poster} autoPlay loop controls playsInline />
              <span className="result-badge">
                <Icon name="sparkles" size={12} /> AI 生成
              </span>
            </div>
            <div className="result-title">{prompt || 'Deep视频生成AI'}</div>
            <div className="result-meta">{modeTitle(mode)} · {duration}s · {ratio}</div>
            <div className="result-actions">
              <button
                type="button"
                className="result-action primary"
                onClick={() => downloadUrl(result.url, result.mimeType?.includes('mp4') ? 'deep-video-ai.mp4' : 'deep-video-ai.webm')}
              >
                <Icon name="download" size={18} />
                保存作品
              </button>
              <button
                type="button"
                className="result-action"
                onClick={() => {
                  setResultOpen(false)
                  setTimeout(() => showToast('已回到编辑，可继续调整画面', 'info'), 100)
                }}
              >
                <Icon name="refresh" size={18} />
                再生成一版
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  )
}
