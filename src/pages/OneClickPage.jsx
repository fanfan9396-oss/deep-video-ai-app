import React, { useState } from 'react'
import { Button, Chip, PageHeader, SectionTitle } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'
import { buildStoryboard, createStoryVideo, downloadUrl } from '../lib/media.js'

const seeds = [
  '一个被闹钟吵醒的清晨，主角发现今天可以重新来过',
  '女孩在旧书店遇见十年前写给自己的信',
  '雨夜，外卖员捡到一只会说话的猫',
]

export default function OneClickPage({ onBack, onCreated, showToast }) {
  const [seed, setSeed] = useState('')
  const [storyboard, setStoryboard] = useState(null)
  const [scriptLoading, setScriptLoading] = useState(false)
  const [videoLoading, setVideoLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [video, setVideo] = useState(null)

  const createScript = () => {
    if (!seed.trim()) {
      showToast('先写一句故事种子吧', 'error')
      return
    }
    setScriptLoading(true)
    setVideo(null)
    setTimeout(() => {
      setStoryboard(buildStoryboard(seed))
      setScriptLoading(false)
    }, 900)
  }

  const createVideo = async () => {
    if (!storyboard) return
    setVideoLoading(true)
    setProgress(0)
    try {
      const result = await createStoryVideo({
        scenes: storyboard.scenes,
        ratio: '9:16',
        onProgress: setProgress,
      })
      setVideo(result)
      setTimeout(() => document.querySelector('.oneclick-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
      onCreated?.({
        type: 'oneclick',
        title: storyboard.title,
        poster: result.poster,
        url: result.url,
        meta: '一键成片 · 12.8s',
      })
      showToast('成片生成完成', 'success')
    } catch (error) {
      console.error(error)
      showToast('合成失败，请重试', 'error')
    } finally {
      setVideoLoading(false)
    }
  }

  return (
    <div className="page oneclick-page">
      <PageHeader
        title="一键成片"
        subtitle="一句故事种子，自动生成完整短片"
        onBack={onBack}
        right={
          <span className="credit-pill">
            <Icon name="sparkles" size={13} />
            60 积分
          </span>
        }
      />

      <div className="oneclick-hero">
        <div className="oneclick-glow" />
        <div className="oneclick-hero-icon">
          <Icon name="film" size={26} />
        </div>
        <div>
          <div className="oneclick-hero-title">从灵感到成片，不超过 1 分钟</div>
          <div className="oneclick-hero-sub">AI 自动完成剧本、分镜、画面与配乐</div>
        </div>
      </div>

      <div className="oneclick-steps">
        <div className={`oneclick-step ${!storyboard ? 'active' : 'done'}`}>
          <span>1</span>
          <div>
            <strong>输入故事</strong>
            <small>一个画面、一句话都可以</small>
          </div>
        </div>
        <div className={`oneclick-step ${storyboard ? 'active' : ''}`}>
          <span>2</span>
          <div>
            <strong>生成分镜</strong>
            <small>自动拆成 4 个镜头</small>
          </div>
        </div>
        <div className={`oneclick-step ${video ? 'done' : ''}`}>
          <span>3</span>
          <div>
            <strong>合成视频</strong>
            <small>配乐 + 字幕 + 转场</small>
          </div>
        </div>
      </div>

      <div className="oneclick-input-card">
        <div className="field-title-row">
          <label className="field-title" htmlFor="storySeed">故事种子</label>
          <span className="field-hint-inline">支持任意脑洞</span>
        </div>
        <textarea
          id="storySeed"
          className="prompt-textarea story-seed-input"
          value={seed}
          onChange={(event) => setSeed(event.target.value)}
          placeholder="比如：一个总在深夜加班的女孩，发现公司电梯可以通往任何想去的地方…"
          maxLength={300}
        />
        <div className="seed-suggestions">
          {seeds.map((item) => (
            <Chip key={item} onClick={() => setSeed(item)}>
              {item.slice(0, 18)}…
            </Chip>
          ))}
        </div>
        <Button variant="primary" className="button-block" icon="sparkles" onClick={createScript} loading={scriptLoading}>
          {storyboard ? '重新生成分镜' : '生成剧本与分镜'}
        </Button>
      </div>

      {storyboard ? (
        <section className="storyboard-section">
          <SectionTitle title="AI 分镜脚本" action="编辑脚本" onAction={() => showToast('演示版暂不支持逐镜头编辑', 'info')} />
          <div className="storyboard-meta">
            <div className="storyboard-title">{storyboard.title}</div>
            <div className="storyboard-logline">{storyboard.logline}</div>
          </div>
          <div className="storyboard-list">
            {storyboard.scenes.map((scene, index) => (
              <article key={scene.title} className="scene-card">
                <div className={`scene-thumb scene-thumb-${index + 1}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <Icon name={index === 2 ? 'sparkles' : index === 3 ? 'heart' : 'film'} size={19} />
                </div>
                <div className="scene-copy">
                  <div className="scene-title-row">
                    <strong>{scene.title}</strong>
                    <span className="scene-shot">{scene.shot}</span>
                  </div>
                  <p>{scene.narration}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="hashtag-row">
            {storyboard.hashtags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="oneclick-generate">
            {videoLoading ? (
              <div className="inline-progress">
                <div className="inline-progress-top">
                  <span>正在合成视频…</span>
                  <strong>{progress}%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            ) : (
              <Button variant="primary" className="button-block" icon="film" onClick={createVideo}>
                合成 12.8 秒成片
              </Button>
            )}
          </div>
        </section>
      ) : null}

      {video ? (
        <section className="oneclick-result">
          <SectionTitle title="成片预览" />
          <div className="result-video-wrap ratio-9-16 oneclick-video">
            <video src={video.url} poster={video.poster} controls autoPlay loop playsInline />
            <span className="result-badge">
              <Icon name="sparkles" size={12} /> 一键成片
            </span>
          </div>
          <div className="result-actions">
            <button type="button" className="result-action primary" onClick={() => downloadUrl(video.url, 'deep-oneclick-video.webm')}>
              <Icon name="download" size={18} /> 保存成片
            </button>
            <button type="button" className="result-action" onClick={() => showToast('已加入作品草稿箱', 'success')}>
              <Icon name="film" size={18} /> 存为草稿
            </button>
          </div>
        </section>
      ) : null}
    </div>
  )
}
