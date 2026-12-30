import React, { useState } from 'react'
import { Chip, EmptyState, PageHeader, Sheet } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'
import { downloadUrl } from '../lib/media.js'

const filters = [
  { id: 'all', label: '全部' },
  { id: 'video', label: '视频' },
  { id: 'oneclick', label: '成片' },
  { id: 'draw', label: '图片' },
  { id: 'music', label: '音乐' },
  { id: 'sing', label: '唱歌' },
  { id: 'dance', label: '跳舞' },
  { id: 'ppt', label: 'PPT' },
]

const typeLabels = {
  video: '视频',
  oneclick: '成片',
  draw: '图片',
  music: '音乐',
  sing: '唱歌',
  dance: '跳舞',
  talk: '口播',
  ppt: 'PPT',
}

export default function HistoryPage({ onBack, creations }) {
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const items = creations.filter((item) => filter === 'all' || item.type === filter)

  return (
    <div className="page history-page">
      <PageHeader title="作品记录" subtitle="你的每一次灵感都有迹可循" onBack={onBack} />
      <div className="category-row">
        {filters.map((item) => (
          <Chip key={item.id} active={filter === item.id} onClick={() => setFilter(item.id)}>
            {item.label}
          </Chip>
        ))}
      </div>
      {items.length ? (
        <div className="history-grid">
          {items.map((item) => (
            <button type="button" key={item.id} className="history-card" onClick={() => setSelected(item)}>
              {item.poster ? (
                <img src={item.poster} alt={item.title} />
              ) : (
                <span className="history-placeholder">
                  <Icon name={item.type === 'music' ? 'music' : 'sparkles'} size={26} />
                </span>
              )}
              <span className="history-shade" />
              <span className="history-type">
                {typeLabels[item.type] || '作品'}
              </span>
              <span className="history-title">{item.title}</span>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="film"
          title="还没有作品"
          description="去创作中心生成第一条 AI 短片吧"
        />
      )}

      <Sheet open={!!selected} onClose={() => setSelected(null)} title="作品详情" className="history-sheet">
        {selected ? (
          <div className="history-detail">
            {selected.url && selected.type !== 'draw' && selected.type !== 'music' ? (
              <video src={selected.url} poster={selected.poster} controls autoPlay loop playsInline className="history-video" />
            ) : selected.poster ? (
              <img src={selected.poster} alt={selected.title} className="history-image" />
            ) : (
              <div className="history-audio"><Icon name="music" size={34} /><span>AI 音乐作品</span></div>
            )}
            <div className="history-detail-title">{selected.title}</div>
            <div className="history-detail-meta">{selected.meta}</div>
            {selected.url ? (
              <div className="result-actions">
                <button
                  type="button"
                  className="result-action primary"
                  onClick={() => downloadUrl(selected.url, selected.type === 'music' ? 'deep-ai-music.wav' : 'deep-video-ai.webm')}
                >
                  <Icon name="download" size={18} /> 保存作品
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </Sheet>
    </div>
  )
}
