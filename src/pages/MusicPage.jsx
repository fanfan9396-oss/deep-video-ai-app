import React, { useEffect, useRef, useState } from 'react'
import { Button, Chip, PageHeader } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'
import { createMusicTrack, downloadUrl } from '../lib/media.js'

const moods = ['治愈', '燃', '电子', '古风', '电影']

export default function MusicPage({ onBack, onCreated, showToast }) {
  const [prompt, setPrompt] = useState('')
  const [mood, setMood] = useState('治愈')
  const [loading, setLoading] = useState(false)
  const [track, setTrack] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const audioRef = useRef(null)

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [])

  const generate = async () => {
    const finalPrompt = prompt.trim() || '一段适合夜晚散步的轻盈旋律'
    setLoading(true)
    setTrack(null)
    try {
      const result = await createMusicTrack(finalPrompt, mood, 16)
      setTrack(result)
      setCurrentTime(0)
      setPlaying(false)
      onCreated?.({
        type: 'music',
        title: finalPrompt.slice(0, 30),
        meta: `AI 音乐 · ${mood}`,
        poster: null,
      })
      showToast('原创音乐生成完成', 'success')
    } catch (error) {
      console.error(error)
      showToast('音乐生成失败，请重试', 'error')
    } finally {
      setLoading(false)
    }
  }

  const togglePlay = async () => {
    if (!track) return
    if (!audioRef.current) {
      audioRef.current = new Audio(track.url)
      audioRef.current.addEventListener('timeupdate', () => {
        setCurrentTime(audioRef.current?.currentTime || 0)
      })
      audioRef.current.addEventListener('ended', () => setPlaying(false))
    }
    if (playing) {
      audioRef.current.pause()
      setPlaying(false)
    } else {
      await audioRef.current.play()
      setPlaying(true)
    }
  }

  const progress = track ? Math.min(1, currentTime / track.duration) : 0

  return (
    <div className="page music-page">
      <PageHeader
        title="AI 音乐"
        subtitle="一句话，拥有专属原创旋律"
        onBack={onBack}
        right={
          <span className="credit-pill">
            <Icon name="sparkles" size={13} />
            25 积分
          </span>
        }
      />

      <div className={`music-hero mood-${mood}`}>
        <div className="music-disc">
          <span className="music-disc-center" />
          <span className="music-disc-hole" />
        </div>
        <div className="music-wave" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, index) => (
            <span key={index} style={{ height: `${18 + ((index * 13) % 38)}px`, animationDelay: `${index * 0.08}s` }} />
          ))}
        </div>
        <div className="music-hero-copy">
          <div className="hero-eyebrow">
            <Icon name="music" size={14} />
            AI MUSIC
          </div>
          <h2>{mood}旋律<br />为你而生</h2>
        </div>
      </div>

      <div className="music-card">
        <div className="field-title-row">
          <label className="field-title" htmlFor="musicPrompt">描述你的音乐</label>
          <span className="field-hint-inline">一句话即可</span>
        </div>
        <textarea
          id="musicPrompt"
          className="prompt-textarea"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="比如：一段适合清晨咖啡店的轻快钢琴曲，带一点阳光感…"
          maxLength={300}
        />
        <div className="mood-row">
          {moods.map((item) => (
            <Chip key={item} active={mood === item} onClick={() => setMood(item)}>
              {item}
            </Chip>
          ))}
        </div>
        <Button variant="primary" className="button-block" icon="music" loading={loading} onClick={generate}>
          生成原创音乐
        </Button>
      </div>

      {track ? (
        <div className="music-result">
          <div className={`music-cover mood-${mood}`}>
            <div className="music-cover-noise" />
            <span className="music-cover-label">AI ORIGINAL</span>
            <div className="music-cover-disc">
              <span />
            </div>
            <div className="music-cover-title">{prompt || '深夜散步'}</div>
          </div>
          <div className="music-player">
            <button type="button" className="music-play" onClick={togglePlay}>
              <Icon name={playing ? 'pause' : 'play'} size={19} />
            </button>
            <div className="music-player-body">
              <div className="music-player-head">
                <span>{mood} · AI 原创</span>
                <small>{Math.floor(currentTime)}s / {track.duration}s</small>
              </div>
              <div className="waveform" onClick={(event) => {
                if (!audioRef.current) return
                const rect = event.currentTarget.getBoundingClientRect()
                const ratio = (event.clientX - rect.left) / rect.width
                audioRef.current.currentTime = ratio * track.duration
                setCurrentTime(audioRef.current.currentTime)
              }}>
                {track.waveform.map((value, index) => (
                  <span
                    key={index}
                    className={index / track.waveform.length < progress ? 'played' : ''}
                    style={{ height: `${Math.max(10, value * 42)}px` }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="result-actions">
            <button type="button" className="result-action primary" onClick={() => downloadUrl(track.url, 'deep-ai-music.wav')}>
              <Icon name="download" size={18} /> 保存音频
            </button>
            <button type="button" className="result-action" onClick={generate}>
              <Icon name="refresh" size={18} /> 再生成一版
            </button>
          </div>
        </div>
      ) : (
        <div className="music-placeholder">
          <div className="music-placeholder-icon">
            <Icon name="music" size={24} />
          </div>
          <div>
            <strong>你的专属旋律会出现在这里</strong>
            <span>支持 WAV 无损导出，可用于短视频配乐</span>
          </div>
        </div>
      )}
    </div>
  )
}
