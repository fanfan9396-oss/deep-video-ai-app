import React, { useEffect, useState } from 'react'
import { Button, Chip, PageHeader, Sheet } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'
import { createPosterArt, downloadUrl } from '../lib/media.js'
import { generateImageWithApi } from '../lib/api.js'

const styles = [
  { id: 'realistic', label: '真实写真', theme: 'realistic' },
  { id: 'cyber', label: '赛博霓虹', theme: 'cyber' },
  { id: 'guofeng', label: '国风国潮', theme: 'guofeng' },
  { id: 'anime', label: '日系动漫', theme: 'anime' },
  { id: 'cute', label: '3D 卡通', theme: 'cute' },
]

const prompts = [
  '女孩，长发，黑色礼服，棕色头发，面对镜头，写真级质感',
  '霓虹雨夜的赛博狐狸，城市灯光倒映在湿润的街道上',
  '清晨薄雾中的竹林侠客，青绿山水，电影感构图',
  '漂浮在星海里的透明鲸鱼，梦幻光影，超现实艺术',
]

export default function DrawPage({ onBack, onCreated, showToast, settings }) {
  const [prompt, setPrompt] = useState(prompts[0])
  const [style, setStyle] = useState('realistic')
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    const initial = prompts.slice(0, 4).map((item, index) => ({
      url: createPosterArt(item, styles[index % styles.length].id, index),
      prompt: item,
      style: styles[index % styles.length].label,
    }))
    setImages(initial)
  }, [])

  const generate = async () => {
    if (!prompt.trim()) {
      showToast('先写一句画面描述吧', 'error')
      return
    }
    setLoading(true)
    try {
      let generated = []
      if (settings?.apiKey) {
        try {
          const remote = await generateImageWithApi({ prompt, settings, count: 4, size: '1024x1024' })
          generated = remote.map((url, index) => ({ url, prompt, style: styles.find((item) => item.id === style)?.label }));
        } catch (error) {
          console.warn('Remote image generation failed, using local renderer:', error)
          showToast('在线绘图不可用，已切换为本地灵感渲染', 'info')
        }
      }
      if (!generated.length) {
        generated = [0, 1, 2, 3].map((index) => ({
          url: createPosterArt(prompt, style, index),
          prompt,
          style: styles.find((item) => item.id === style)?.label,
        }))
      }
      setImages(generated)
      onCreated?.({
        type: 'draw',
        title: prompt.slice(0, 32),
        poster: generated[0]?.url,
        meta: `AI 绘图 · ${styles.find((item) => item.id === style)?.label}`,
      })
      showToast('已生成 4 张作品', 'success')
    } catch {
      showToast('生成失败，请重试', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page draw-page">
      <PageHeader
        title="AI 绘图"
        subtitle="一句话生成写真级图片"
        onBack={onBack}
        right={
          <span className="credit-pill">
            <Icon name="sparkles" size={13} />
            20 积分
          </span>
        }
      />

      <div className="draw-hero">
        <div className="draw-hero-art">
          <div className="draw-orb draw-orb-a" />
          <div className="draw-orb draw-orb-b" />
          <div className="draw-frame">
            <Icon name="wand" size={26} />
          </div>
          <span className="draw-spark">✦</span>
        </div>
        <div className="draw-hero-copy">
          <div className="hero-eyebrow">
            <Icon name="sparkles" size={14} />
            AI DRAWING
          </div>
          <h2>把想象<br />画成写真</h2>
          <p>海报、壁纸、角色设定图，一句话出片。</p>
        </div>
      </div>

      <div className="draw-input-card">
        <div className="field-title-row">
          <label className="field-title" htmlFor="drawPrompt">画面描述</label>
          <button
            type="button"
            className="magic-link"
            onClick={() => setPrompt(`${prompt}，超清细节，电影级光影，构图高级，8K`) }
          >
            <Icon name="magic" size={14} />
            润色
          </button>
        </div>
        <textarea
          id="drawPrompt"
          className="prompt-textarea"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="描述你想生成的画面…"
          maxLength={400}
        />
        <div className="draw-style-row">
          {styles.map((item) => (
            <Chip key={item.id} active={style === item.id} onClick={() => setStyle(item.id)}>
              {item.label}
            </Chip>
          ))}
        </div>
        <Button variant="primary" className="button-block" icon="wand" loading={loading} onClick={generate}>
          生成 4 张作品
        </Button>
      </div>

      <div className="draw-gallery-header">
        <div>
          <div className="section-title">灵感作品</div>
          <div className="draw-gallery-sub">AI 生成 · 点击可放大预览</div>
        </div>
        <span className="gallery-count">{images.length} 张</span>
      </div>
      <div className="draw-grid">
        {images.map((image, index) => (
          <button type="button" className="draw-card" key={`${image.url.slice(0, 24)}-${index}`} onClick={() => setPreview(image)}>
            <img src={image.url} alt={image.prompt} />
            <span className="draw-card-shade" />
            <span className="draw-card-style">{image.style}</span>
            <span className="draw-card-download" onClick={(event) => {
              event.stopPropagation()
              downloadUrl(image.url, `deep-ai-drawing-${index + 1}.png`)
            }}>
              <Icon name="download" size={14} />
            </span>
          </button>
        ))}
      </div>

      <Sheet open={!!preview} onClose={() => setPreview(null)} title="作品预览" className="image-preview-sheet">
        {preview ? (
          <div className="image-preview">
            <img src={preview.url} alt={preview.prompt} />
            <p>{preview.prompt}</p>
            <div className="result-actions">
              <button type="button" className="result-action primary" onClick={() => downloadUrl(preview.url, 'deep-ai-drawing.png')}>
                <Icon name="download" size={18} /> 保存图片
              </button>
              <button type="button" className="result-action" onClick={() => setPreview(null)}>
                <Icon name="refresh" size={18} /> 继续创作
              </button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  )
}
