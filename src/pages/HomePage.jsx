import React from 'react'
import { AppHeader, SectionTitle } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'

const tools = [
  {
    title: '图生视频',
    desc: '让照片眨眼、热舞、穿越',
    icon: 'image',
    theme: 'blue',
    onClick: 'video',
  },
  {
    title: '双图互动',
    desc: '两张照片，一秒心动合拍',
    icon: 'heart',
    theme: 'pink',
    onClick: 'video',
  },
  {
    title: '三图融合',
    desc: '三张画面，融合成一个世界',
    icon: 'sparkles',
    theme: 'violet',
    onClick: 'video',
  },
  {
    title: '一键成片',
    desc: '一句故事种子，自动生成短片',
    icon: 'film',
    theme: 'orange',
    onClick: 'oneclick',
  },
]

const moreTools = [
  { title: 'AI 绘图', desc: '一句话生成写真大片', icon: 'wand', route: 'draw', theme: 'cyan' },
  { title: 'AI 音乐', desc: '拥有你的原创旋律', icon: 'music', route: 'music', theme: 'peach' },
  { title: 'AI 口播', desc: '数字人自动播报', icon: 'mic', route: 'talk', theme: 'green' },
  { title: '照片唱歌', desc: '让照片开口唱歌', icon: 'music', route: 'sing', theme: 'pink' },
  { title: '照片跳舞', desc: '照片也能卡点热舞', icon: 'film', route: 'dance', theme: 'orange' },
  { title: 'AI PPT', desc: '一句话生成演示文稿', icon: 'edit', route: 'ppt', theme: 'violet' },
  { title: '智能助手', desc: 'DeepSeek R1 满血版', icon: 'chat', route: 'chat', theme: 'indigo' },
]

const templates = [
  {
    title: '三图穿越·故宫奇遇',
    tag: '三图融合',
    theme: 'palace',
    note: '2.8 万人使用',
  },
  {
    title: '心动合拍·双人互动',
    tag: '双图互动',
    theme: 'couple',
    note: '1.6 万人使用',
  },
  {
    title: '赛博雨夜·电影感',
    tag: '文生视频',
    theme: 'cyber',
    note: '1.2 万人使用',
  },
  {
    title: '照片跳舞·全网舞王',
    tag: '照片跳舞',
    theme: 'dance',
    note: '9860 人使用',
  },
]

export default function HomePage({ navigate, openTab }) {
  return (
    <div className="page home-page">
      <AppHeader
        right={
          <button type="button" className="icon-button soft" aria-label="更多">
            <Icon name="more" size={22} />
          </button>
        }
      />

      <div className="home-greeting">
        <div>
          <div className="greeting-title">晚上好，创作者</div>
          <div className="greeting-sub">今天想让什么灵感成真？</div>
        </div>
        <div className="greeting-badge">
          <span className="live-dot" />
          AI 在线
        </div>
      </div>

      <section className="hero-card">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <Icon name="sparkles" size={14} />
            新一代 AI 视频引擎
          </div>
          <h1>
            让灵感
            <br />
            秒速成真
          </h1>
          <p>AI 视频 · 智能助手 · AI 绘图 · 原创音乐，一站创作。</p>
          <div className="hero-actions">
            <button type="button" className="hero-button" onClick={() => openTab('create')}>
              <Icon name="sparkles" size={17} />
              开始创作
            </button>
            <button type="button" className="hero-button ghost" onClick={() => navigate('oneclick')}>
              一句话成片
            </button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-ring ring-one" />
          <div className="hero-ring ring-two" />
          <div className="hero-orb">
            <span className="hero-play">
              <Icon name="play" size={24} />
            </span>
          </div>
          <span className="hero-spark spark-a">✦</span>
          <span className="hero-spark spark-b">✦</span>
          <div className="hero-chip chip-a">图生视频</div>
          <div className="hero-chip chip-b">AI 成片</div>
        </div>
      </section>

      <div className="stat-strip">
        <div>
          <strong>4.8</strong>
          <span>应用评分</span>
        </div>
        <div>
          <strong>10+</strong>
          <span>AI 创作能力</span>
        </div>
        <div>
          <strong>60s</strong>
          <span>灵感变视频</span>
        </div>
      </div>

      <SectionTitle title="AI 视频制作" action="全部工具" onAction={() => openTab('create')} />
      <div className="tool-grid">
        {tools.map((tool) => (
          <button key={tool.title} type="button" className="tool-card" onClick={() => navigate(tool.onClick)}>
            <span className={`tool-icon theme-${tool.theme}`}>
              <Icon name={tool.icon} size={23} />
            </span>
            <span className="tool-copy">
              <span className="tool-title">{tool.title}</span>
              <span className="tool-desc">{tool.desc}</span>
            </span>
            <span className="tool-arrow">
              <Icon name="chevron" size={14} />
            </span>
          </button>
        ))}
      </div>

      <SectionTitle title="更多创意" action="探索" onAction={() => openTab('create')} />
      <div className="horizontal-scroll more-scroll">
        {moreTools.map((tool) => (
          <button
            key={tool.title}
            type="button"
            className="mini-tool-card"
            onClick={() => (tool.route === 'chat' ? openTab('chat') : navigate(tool.route))}
          >
            <span className={`mini-tool-icon theme-${tool.theme}`}>
              <Icon name={tool.icon} size={20} />
            </span>
            <span className="mini-tool-title">{tool.title}</span>
            <span className="mini-tool-desc">{tool.desc}</span>
          </button>
        ))}
      </div>

      <SectionTitle title="热门模板" action="换一批" />
      <div className="template-grid">
        {templates.map((template, index) => (
          <button
            key={template.title}
            type="button"
            className={`template-card theme-${template.theme}`}
            onClick={() => navigate(index === 1 ? 'video' : index === 2 ? 'video' : index === 3 ? 'video' : 'oneclick')}
          >
            <div className="template-visual">
              <div className="template-shine" />
              <span className="template-play">
                <Icon name="play" size={15} />
              </span>
              <span className="template-tag">{template.tag}</span>
              <div className="template-people" aria-hidden="true">
                <span />
                <span />
              </div>
            </div>
            <div className="template-meta">
              <div className="template-title">{template.title}</div>
              <div className="template-note">{template.note}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="home-footer-note">
        <Icon name="sparkles" size={15} />
        <span>更多灵感正在生成中 · 每天都有新玩法</span>
      </div>
    </div>
  )
}
