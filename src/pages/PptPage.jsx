import React, { useMemo, useState } from 'react'
import { Button, Chip, PageHeader, SectionTitle } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'
import { downloadUrl } from '../lib/media.js'

const styles = [
  { id: 'business', label: '商务简约', className: 'ppt-business' },
  { id: 'tech', label: '科技未来', className: 'ppt-tech' },
  { id: 'creative', label: '创意活力', className: 'ppt-creative' },
  { id: 'minimal', label: '极简黑白', className: 'ppt-minimal' },
]

function escapeHtml(value = '') {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function buildDeck(topic, style, count) {
  const clean = topic.trim() || 'Deep视频生成AI 产品介绍'
  const short = clean.length > 20 ? `${clean.slice(0, 20)}…` : clean
  const slides = [
    {
      title: short,
      subtitle: 'AI 一键生成 · Deep视频生成AI',
      kicker: 'PRESENTATION',
      bullets: [],
    },
    {
      title: '背景与机会',
      subtitle: '为什么现在值得关注',
      bullets: ['内容创作需求持续增长，视频成为主要表达方式', '传统制作链路长、成本高、门槛高', 'AI 正在把创意到成片的时间压缩到分钟级'],
    },
    {
      title: '核心方案',
      subtitle: `${clean} 的三个关键能力`,
      bullets: ['用一句话或一张图快速启动创作', '自动完成画面、音乐、字幕与节奏', '多风格、多比例、多场景一次覆盖'],
    },
    {
      title: '使用路径',
      subtitle: '从灵感到发布，只需要四步',
      bullets: ['输入想法 / 上传素材', '选择风格与时长', 'AI 自动生成并预览', '导出成片并发布到平台'],
    },
    {
      title: '下一步行动',
      subtitle: '把灵感变成作品',
      bullets: ['明确目标受众与内容主题', '建立可复用的视觉风格', '用 AI 快速测试 3 个版本', '保留表现最好的版本持续迭代'],
    },
  ]
  return slides.slice(0, Math.max(3, Math.min(5, count))).map((slide, index) => ({
    ...slide,
    index: index + 1,
    style,
  }))
}

function buildDeckHtml(topic, deck, style) {
  const slides = deck.map((slide) => `
    <section class="slide ${style}">
      <div class="slide-index">${String(slide.index).padStart(2, '0')}</div>
      <div class="slide-kicker">${escapeHtml(slide.kicker || 'DEEP VIDEO AI')}</div>
      <h2>${escapeHtml(slide.title)}</h2>
      <p class="subtitle">${escapeHtml(slide.subtitle || '')}</p>
      ${slide.bullets.length ? `<ul>${slide.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}
      <div class="slide-footer">Deep视频生成AI · ${escapeHtml(topic)}</div>
    </section>`).join('')
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(topic)}</title><style>
    body{margin:0;background:#080b12;font-family:"Microsoft YaHei",sans-serif;color:#fff}
    .slide{width:1600px;height:900px;box-sizing:border-box;padding:110px 120px;margin:30px auto;position:relative;overflow:hidden;border-radius:8px;background:#101522}
    .slide-index{position:absolute;right:85px;top:70px;font-size:80px;font-weight:800;color:rgba(255,255,255,.1)}
    .slide-kicker{font-size:22px;letter-spacing:6px;color:#7edfff;margin-bottom:38px}
    h2{font-size:76px;line-height:1.16;margin:0;max-width:1100px;letter-spacing:-3px}
    .subtitle{font-size:28px;color:rgba(255,255,255,.55);margin-top:24px}
    ul{margin:75px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:26px 40px;max-width:1250px}
    li{font-size:28px;line-height:1.55;padding-left:34px;position:relative;color:rgba(255,255,255,.8)}
    li:before{content:"";position:absolute;left:0;top:16px;width:12px;height:12px;border-radius:50%;background:#62dfff}
    .slide-footer{position:absolute;bottom:40px;left:120px;font-size:16px;letter-spacing:3px;color:rgba(255,255,255,.3)}
    .ppt-business{background:linear-gradient(135deg,#07132d,#15255a)}
    .ppt-tech{background:radial-gradient(circle at 80% 20%,#214d95,transparent 35%),linear-gradient(135deg,#081121,#22143c)}
    .ppt-creative{background:linear-gradient(135deg,#241326,#5b2a43 55%,#2a193e)}
    .ppt-minimal{background:#f2f2ee;color:#111}
    .ppt-minimal .slide-kicker{color:#666}
    .ppt-minimal .subtitle,.ppt-minimal li{color:#555}
    .ppt-minimal .slide-footer{color:#999}
    .ppt-minimal li:before{background:#111}
    @media print{body{background:#fff}.slide{margin:0;page-break-after:always}}
  </style></head><body>${slides}</body></html>`
}

export default function PptPage({ onBack, onCreated, showToast }) {
  const [topic, setTopic] = useState('')
  const [style, setStyle] = useState('business')
  const [count, setCount] = useState(5)
  const [deck, setDeck] = useState(null)
  const [loading, setLoading] = useState(false)

  const currentStyle = styles.find((item) => item.id === style)
  const html = useMemo(() => (deck ? buildDeckHtml(topic || 'Deep视频生成AI 产品介绍', deck, style) : ''), [deck, topic, style])

  const generate = () => {
    if (!topic.trim()) {
      showToast('先输入一个 PPT 主题吧', 'error')
      return
    }
    setLoading(true)
    setDeck(null)
    setTimeout(() => {
      const nextDeck = buildDeck(topic, style, count)
      setDeck(nextDeck)
      setLoading(false)
      onCreated?.({
        type: 'ppt',
        title: topic,
        meta: `AI PPT · ${nextDeck.length} 页`,
        poster: null,
      })
      showToast('PPT 大纲与页面已生成', 'success')
    }, 800)
  }

  const exportHtml = () => {
    if (!html) return
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    downloadUrl(URL.createObjectURL(blob), `${topic || 'DeepVideoAI'}-PPT.html`)
  }

  const printDeck = () => {
    if (!html) return
    const win = window.open('', '_blank')
    if (!win) {
      showToast('浏览器拦截了打印窗口，请允许弹窗', 'error')
      return
    }
    win.document.write(html)
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 500)
  }

  return (
    <div className="page ppt-page">
      <PageHeader title="AI PPT" subtitle="一句话生成完整演示文稿" onBack={onBack} right={<span className="credit-pill"><Icon name="sparkles" size={13} />40 积分</span>} />

      <div className="ppt-hero">
        <div className="ppt-hero-visual">
          <span className="ppt-line line-1" />
          <span className="ppt-line line-2" />
          <span className="ppt-line line-3" />
          <span className="ppt-slide-label">AI SLIDES</span>
        </div>
        <div className="ppt-hero-copy">
          <div className="hero-eyebrow"><Icon name="sparkles" size={14} /> SMART DECK</div>
          <h2>一句话<br />生成一整套 PPT</h2>
          <p>大纲、逻辑、文案一次生成，支持导出图形化网页与 PDF。</p>
        </div>
      </div>

      <div className="ppt-input-card">
        <div className="field-title-row">
          <label className="field-title" htmlFor="pptTopic">PPT 主题</label>
          <span className="field-hint-inline">{topic.length}/80</span>
        </div>
        <textarea id="pptTopic" className="prompt-textarea ppt-topic-input" value={topic} onChange={(event) => setTopic(event.target.value.slice(0, 80))} placeholder="例如：Deep视频生成AI 产品发布会 / 2026 内容营销方案…" />
        <div className="field-block compact-field">
          <div className="field-title-row"><div className="field-title">演示风格</div><span className="field-hint-inline">已选 {currentStyle?.label}</span></div>
          <div className="ppt-style-row">
            {styles.map((item) => (
              <button type="button" key={item.id} className={`ppt-style-card ${item.className} ${style === item.id ? 'is-active' : ''}`} onClick={() => setStyle(item.id)}>
                <span className="ppt-style-thumb"><i /><i /><i /></span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="field-title-row ppt-count-row">
          <div className="field-title">页数</div>
          <div className="setting-options">{ [3, 4, 5].map((value) => <button type="button" key={value} className={`setting-option ${count === value ? 'is-active' : ''}`} onClick={() => setCount(value)}>{value} 页</button>) }</div>
        </div>
        <Button variant="primary" className="button-block" icon="sparkles" loading={loading} onClick={generate}>生成 PPT</Button>
      </div>

      {deck ? (
        <section className="ppt-output">
          <SectionTitle title="PPT 预览" action="编辑内容" onAction={() => showToast('演示版支持整体重新生成，逐页编辑即将上线', 'info')} />
          <div className="ppt-slide-list">
            {deck.map((slide) => (
              <article key={slide.index} className={`ppt-slide ${currentStyle?.className}`}>
                <span className="ppt-slide-index">{String(slide.index).padStart(2, '0')}</span>
                <div className="ppt-slide-kicker">{slide.kicker || 'DEEP VIDEO AI'}</div>
                <h3>{slide.title}</h3>
                {slide.subtitle ? <p>{slide.subtitle}</p> : null}
                {slide.bullets.length ? <ul>{slide.bullets.map((item) => <li key={item}>{item}</li>)}</ul> : null}
                <span className="ppt-slide-footer">Deep视频生成AI · {topic}</span>
              </article>
            ))}
          </div>
          <div className="result-actions">
            <button type="button" className="result-action primary" onClick={exportHtml}><Icon name="download" size={18} /> 导出网页版</button>
            <button type="button" className="result-action" onClick={printDeck}><Icon name="share" size={18} /> 打印 / PDF</button>
          </div>
        </section>
      ) : (
        <div className="ppt-placeholder">
          <div className="ppt-placeholder-icon"><Icon name="film" size={24} /></div>
          <strong>你的演示文稿会出现在这里</strong>
          <span>支持商务、科技、创意、极简 4 种风格</span>
        </div>
      )}
    </div>
  )
}
