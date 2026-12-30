import React, { useState } from 'react'
import { AppHeader, Chip, SectionTitle } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'

const tools = [
  {
    title: 'AI 视频生成',
    desc: '上传照片，生成会动的电影画面',
    icon: 'film',
    route: 'video',
    theme: 'blue',
    tag: '热门',
    span: 'wide',
  },
  {
    title: '一键成片',
    desc: '一句故事种子，自动拆剧本、分镜、成片',
    icon: 'sparkles',
    route: 'oneclick',
    theme: 'violet',
    tag: '推荐',
    span: 'wide',
  },
  {
    title: 'AI 绘图',
    desc: '写真、海报、壁纸一句话生成',
    icon: 'wand',
    route: 'draw',
    theme: 'cyan',
  },
  {
    title: 'AI 音乐',
    desc: '专属原创旋律',
    icon: 'music',
    route: 'music',
    theme: 'peach',
  },
  {
    title: 'AI 口播',
    desc: '数字人自动播报',
    icon: 'mic',
    route: 'talk',
    theme: 'green',
  },
  {
    title: '照片唱歌',
    desc: '让照片开口唱情歌',
    icon: 'music',
    route: 'sing',
    theme: 'pink',
  },
  {
    title: '照片跳舞',
    desc: '静态照片卡点热舞',
    icon: 'film',
    route: 'dance',
    theme: 'orange',
  },
  {
    title: 'AI PPT',
    desc: '一句话生成整套演示文稿',
    icon: 'edit',
    route: 'ppt',
    theme: 'cyan',
  },
  {
    title: '智能助手',
    desc: 'DeepSeek R1 满血版',
    icon: 'chat',
    route: 'chat',
    theme: 'indigo',
  },
]

const categories = [
  { id: 'all', label: '全部' },
  { id: 'video', label: '视频' },
  { id: 'image', label: '图片' },
  { id: 'music', label: '音乐' },
  { id: 'talk', label: '口播' },
]

export default function CreatePage({ navigate }) {
  const [category, setCategory] = useState('all')
  const categoryRoutes = {
    video: ['video', 'oneclick', 'dance'],
    image: ['draw'],
    music: ['music', 'sing'],
    talk: ['talk'],
  }
  const visibleTools = tools.filter((tool) => category === 'all' || categoryRoutes[category]?.includes(tool.route))

  return (
    <div className="page create-page">
      <AppHeader
        title="创作中心"
        subtitle="8 大 AI 能力，灵感随时开工"
        right={
          <button type="button" className="icon-button soft" aria-label="搜索">
            <Icon name="search" size={20} />
          </button>
        }
      />
      <div className="create-hero">
        <div className="create-hero-glow" />
        <div className="create-hero-copy">
          <div className="hero-eyebrow">
            <Icon name="magic" size={14} />
            今日灵感
          </div>
          <h2>把脑海里的画面<br />变成 9:16 大片</h2>
          <p>从一张照片、一句话开始。</p>
        </div>
        <div className="create-hero-orb">
          <Icon name="play" size={26} />
        </div>
      </div>

      <div className="category-row">
        {categories.map((item) => (
          <Chip key={item.id} active={category === item.id} onClick={() => setCategory(item.id)}>
            {item.label}
          </Chip>
        ))}
      </div>

      <SectionTitle title="创作工具" action="我的草稿" onAction={() => {}} />
      <div className="create-tool-grid">
        {visibleTools.map((tool) => (
          <button
            key={tool.title}
            type="button"
            className={`create-tool-card theme-${tool.theme} ${tool.span || ''}`}
            onClick={() => navigate(tool.route)}
          >
            {tool.tag ? <span className="create-tag">{tool.tag}</span> : null}
            <span className="create-tool-icon">
              <Icon name={tool.icon} size={25} />
            </span>
            <span className="create-tool-title">{tool.title}</span>
            <span className="create-tool-desc">{tool.desc}</span>
            <span className="create-tool-arrow">
              <Icon name="chevron" size={15} />
            </span>
          </button>
        ))}
      </div>

      <SectionTitle title="最近模板" action="查看更多" />
      <div className="recent-templates">
        {[
          { title: '旧照片动起来', desc: '让记忆重新呼吸', icon: 'image', theme: 'blue', route: 'video' },
          { title: '照片开口唱歌', desc: '宠物也会唱情歌', icon: 'mic', theme: 'pink', route: 'talk' },
          { title: '一句话生成海报', desc: '高级感直接拉满', icon: 'wand', theme: 'violet', route: 'draw' },
        ].map((item) => (
          <button key={item.title} type="button" className="recent-row" onClick={() => navigate(item.route)}>
            <span className={`recent-icon theme-${item.theme}`}>
              <Icon name={item.icon} size={19} />
            </span>
            <span className="recent-copy">
              <span className="recent-title">{item.title}</span>
              <span className="recent-desc">{item.desc}</span>
            </span>
            <Icon name="chevron" size={15} className="muted-icon" />
          </button>
        ))}
      </div>
    </div>
  )
}
