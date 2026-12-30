const PALETTES = [
  ['#06111d', '#0a3557', '#27c7ff', '#7a5cff'],
  ['#140b18', '#421c48', '#ff7a9e', '#ffb86b'],
  ['#07140f', '#123f32', '#39e0b0', '#9bff81'],
  ['#160d07', '#4a2613', '#ffa45c', '#ff5d5d'],
  ['#0b0d1c', '#29245d', '#7d8dff', '#e46dff'],
  ['#0d1012', '#2e3940', '#9ee7ff', '#f5d49a'],
]

const STYLE_PALETTES = {
  cinematic: [PALETTES[0], PALETTES[5]],
  anime: [PALETTES[1], PALETTES[4]],
  realistic: [PALETTES[5], PALETTES[0]],
  cyber: [PALETTES[4], PALETTES[0]],
  guofeng: [PALETTES[2], PALETTES[3]],
  cute: [PALETTES[1], PALETTES[2]],
}

export function hashString(input = '') {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry32(seed) {
  return function random() {
    let value = (seed += 0x6d2b79f5)
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function pickPalette(prompt = '', style = 'cinematic', extraSeed = 0) {
  const group = STYLE_PALETTES[style] || PALETTES
  return group[(hashString(prompt) + extraSeed) % group.length]
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function ratioSize(ratio = '9:16') {
  if (ratio === '1:1') return [900, 900]
  if (ratio === '16:9') return [1280, 720]
  if (ratio === '3:4') return [810, 1080]
  return [720, 1280]
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

function drawBackground(ctx, width, height, time, palette, seed) {
  const random = mulberry32(seed)
  const [base, mid, accent, accent2] = palette
  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)

  const blobs = [
    { x: 0.2 + Math.sin(time * 0.7) * 0.08, y: 0.18 + Math.cos(time * 0.5) * 0.05, r: 0.68, color: accent },
    { x: 0.82 + Math.cos(time * 0.55) * 0.08, y: 0.68 + Math.sin(time * 0.72) * 0.07, r: 0.75, color: accent2 },
    { x: 0.45 + Math.sin(time * 0.33) * 0.12, y: 0.52, r: 0.55, color: mid },
  ]

  ctx.globalCompositeOperation = 'screen'
  blobs.forEach((blob) => {
    const gradient = ctx.createRadialGradient(
      blob.x * width,
      blob.y * height,
      0,
      blob.x * width,
      blob.y * height,
      blob.r * Math.max(width, height),
    )
    gradient.addColorStop(0, hexToRgba(blob.color, 0.42))
    gradient.addColorStop(0.45, hexToRgba(blob.color, 0.12))
    gradient.addColorStop(1, hexToRgba(blob.color, 0))
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  })

  for (let i = 0; i < 6; i += 1) {
    const x = random() * width
    const widthBeam = (0.03 + random() * 0.09) * width
    const angle = -0.45 + random() * 0.9
    ctx.save()
    ctx.translate(x, height * (random() - 0.2))
    ctx.rotate(angle)
    const beam = ctx.createLinearGradient(0, 0, widthBeam, 0)
    beam.addColorStop(0, 'rgba(255,255,255,0)')
    beam.addColorStop(0.5, `rgba(255,255,255,${0.012 + random() * 0.025})`)
    beam.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = beam
    ctx.fillRect(-widthBeam / 2, -height, widthBeam, height * 3)
    ctx.restore()
  }
  ctx.globalCompositeOperation = 'source-over'

  const vignette = ctx.createRadialGradient(width / 2, height * 0.45, width * 0.2, width / 2, height * 0.5, Math.max(width, height) * 0.75)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(0,0,0,.56)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)
}

function drawParticles(ctx, width, height, time, seed, count = 55) {
  const random = mulberry32(seed)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < count; i += 1) {
    const x = random() * width
    const baseY = random() * height
    const speed = 0.01 + random() * 0.035
    const y = (baseY - time * height * speed + height) % height
    const radius = (0.6 + random() * 2.4) * (width / 720)
    const alpha = 0.15 + random() * 0.55
    const color = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#8ae7ff' : '#b59cff'
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 4)
    glow.addColorStop(0, hexToRgba(color, alpha))
    glow.addColorStop(1, hexToRgba(color, 0))
    ctx.fillStyle = glow
    ctx.fillRect(x - radius * 4, y - radius * 4, radius * 8, radius * 8)
  }
  ctx.restore()
}

function drawImageCover(ctx, image, x, y, width, height, progress, zoomAmount = 0.14) {
  const imageRatio = image.width / image.height
  const boxRatio = width / height
  let drawWidth = width
  let drawHeight = height
  if (imageRatio > boxRatio) {
    drawWidth = height * imageRatio
  } else {
    drawHeight = width / imageRatio
  }
  const zoom = 1.03 + progress * zoomAmount
  drawWidth *= zoom
  drawHeight *= zoom
  const offsetX = x + (width - drawWidth) / 2 + Math.sin(progress * Math.PI) * width * 0.018
  const offsetY = y + (height - drawHeight) / 2 - progress * height * 0.025
  ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight)
}

function drawSingleImage(ctx, image, width, height, progress) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, width, height)
  ctx.clip()
  drawImageCover(ctx, image, 0, 0, width, height, progress, 0.16)
  ctx.restore()
}

function drawDualImages(ctx, images, width, height, progress) {
  const gap = Math.round(width * 0.018)
  const cardWidth = (width - gap * 3) / 2
  const cardHeight = height * 0.76
  const y = (height - cardHeight) / 2
  const slide = Math.min(1, progress * 3) * 22 * (width / 720)
  ctx.save()
  images.slice(0, 2).forEach((image, index) => {
    const x = gap + index * (cardWidth + gap) + (index === 0 ? -slide : slide)
    ctx.save()
    roundRect(ctx, x, y + (index === 0 ? slide * 0.8 : -slide * 0.8), cardWidth, cardHeight, 28 * (width / 720))
    ctx.clip()
    drawImageCover(ctx, image, x, y, cardWidth, cardHeight, progress, 0.12)
    ctx.restore()
    ctx.save()
    roundRect(ctx, x, y + (index === 0 ? slide * 0.8 : -slide * 0.8), cardWidth, cardHeight, 28 * (width / 720))
    ctx.strokeStyle = 'rgba(255,255,255,.24)'
    ctx.lineWidth = Math.max(1, width * 0.002)
    ctx.stroke()
    ctx.restore()
  })
  const centerX = width / 2
  const centerY = height / 2
  const pulse = 0.85 + Math.sin(progress * Math.PI * 5) * 0.12
  const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 62 * pulse * (width / 720))
  glow.addColorStop(0, 'rgba(255,255,255,.95)')
  glow.addColorStop(0.25, 'rgba(255,142,190,.8)')
  glow.addColorStop(1, 'rgba(255,90,160,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(centerX, centerY, 62 * pulse * (width / 720), 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,.94)'
  ctx.font = `600 ${Math.round(28 * (width / 720))}px "PingFang SC", "Microsoft YaHei", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('♥', centerX, centerY + 1)
  ctx.restore()
}

function drawTripleImages(ctx, images, width, height, progress) {
  const gap = Math.round(width * 0.015)
  const slide = Math.min(1, progress * 3)
  const smallWidth = width * 0.42
  const smallHeight = height * 0.4
  const largeWidth = width - gap * 2
  const largeHeight = height * 0.56
  const topY = height * 0.09
  ctx.save()
  roundRect(ctx, gap, topY, largeWidth, largeHeight, 30 * (width / 720))
  ctx.clip()
  drawImageCover(ctx, images[0], gap, topY, largeWidth, largeHeight, progress, 0.15)
  ctx.restore()
  ctx.strokeStyle = 'rgba(255,255,255,.22)'
  ctx.lineWidth = Math.max(1, width * 0.002)
  roundRect(ctx, gap, topY, largeWidth, largeHeight, 30 * (width / 720))
  ctx.stroke()

  const bottomY = topY + largeHeight + gap * 1.2
  const leftX = gap
  const rightX = width - gap - smallWidth
  ;[1, 2].forEach((imageIndex, index) => {
    const x = index === 0 ? leftX - (1 - slide) * 40 : rightX + (1 - slide) * 40
    const y = bottomY + index * 8
    ctx.save()
    roundRect(ctx, x, y, smallWidth, smallHeight, 24 * (width / 720))
    ctx.clip()
    drawImageCover(ctx, images[imageIndex], x, y, smallWidth, smallHeight, progress, 0.1)
    ctx.restore()
    ctx.strokeStyle = 'rgba(255,255,255,.18)'
    ctx.lineWidth = Math.max(1, width * 0.002)
    roundRect(ctx, x, y, smallWidth, smallHeight, 24 * (width / 720))
    ctx.stroke()
  })
  ctx.restore()
}

function drawTextBlock(ctx, width, height, title, subtitle, alpha = 1) {
  const bottom = height * 0.105
  const gradient = ctx.createLinearGradient(0, height * 0.56, 0, height)
  gradient.addColorStop(0, 'rgba(0,0,0,0)')
  gradient.addColorStop(0.55, 'rgba(0,0,0,.38)')
  gradient.addColorStop(1, 'rgba(0,0,0,.78)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, height * 0.52, width, height * 0.48)

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = 'rgba(255,255,255,.94)'
  ctx.font = `600 ${Math.round(width * 0.052)}px "PingFang SC", "Microsoft YaHei", sans-serif`
  const titleLines = wrapText(ctx, title || 'AI 生成画面', width * 0.84, 2)
  titleLines.forEach((line, index) => {
    ctx.fillText(line, width * 0.07, height - bottom + index * width * 0.068)
  })
  if (subtitle) {
    ctx.fillStyle = 'rgba(255,255,255,.55)'
    ctx.font = `400 ${Math.round(width * 0.028)}px "PingFang SC", "Microsoft YaHei", sans-serif`
    ctx.fillText(limitText(subtitle, 38), width * 0.07, height - bottom + titleLines.length * width * 0.068 + width * 0.038)
  }
  ctx.restore()
}

function wrapText(ctx, text, maxWidth, maxLines = 3) {
  if (!text) return ['']
  const characters = Array.from(text)
  const lines = []
  let line = ''
  for (let i = 0; i < characters.length; i += 1) {
    const candidate = line + characters[i]
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line)
      line = characters[i]
      if (lines.length >= maxLines - 1) break
    } else {
      line = candidate
    }
  }
  if (line && lines.length < maxLines) {
    const remaining = characters.slice(lines.join('').length)
    lines.push(lines.length === maxLines - 1 ? limitText(remaining.join(''), remaining.length + 1) : line)
  }
  return lines.length ? lines : ['']
}

function limitText(text, maxLength) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength - 1)}…`
}

function drawWatermark(ctx, width, height) {
  ctx.save()
  ctx.globalAlpha = 0.68
  ctx.fillStyle = 'rgba(255,255,255,.8)'
  ctx.font = `600 ${Math.round(width * 0.023)}px "PingFang SC", "Microsoft YaHei", sans-serif`
  ctx.textAlign = 'left'
  ctx.fillText('DEEP VIDEO AI', width * 0.07, height * 0.06)
  ctx.fillStyle = 'rgba(126,231,255,.9)'
  ctx.fillRect(width * 0.07, height * 0.067, width * 0.078, Math.max(1.5, width * 0.002))
  ctx.restore()
}

function drawScene(ctx, width, height, progress, scene, index, total) {
  const palette = pickPalette(scene.title + scene.narration, scene.style || 'cinematic', index)
  drawBackground(ctx, width, height, progress * 0.35 + index * 0.18, palette, hashString(scene.title + index))
  drawParticles(ctx, width, height, progress * 0.25 + index * 0.11, hashString(scene.narration + index), 36)

  const sceneAlpha = Math.min(1, progress * total * 3)
  ctx.save()
  ctx.globalAlpha = sceneAlpha
  ctx.fillStyle = 'rgba(255,255,255,.14)'
  ctx.font = `700 ${Math.round(width * 0.18)}px "PingFang SC", "Microsoft YaHei", sans-serif`
  ctx.textAlign = 'right'
  ctx.fillText(String(index + 1).padStart(2, '0'), width * 0.9, height * 0.23)
  ctx.restore()

  ctx.save()
  ctx.globalAlpha = sceneAlpha
  ctx.fillStyle = 'rgba(255,255,255,.96)'
  ctx.font = `700 ${Math.round(width * 0.078)}px "PingFang SC", "Microsoft YaHei", sans-serif`
  ctx.textAlign = 'left'
  const titleLines = wrapText(ctx, scene.title, width * 0.72, 2)
  titleLines.forEach((line, lineIndex) => {
    ctx.fillText(line, width * 0.09, height * 0.34 + lineIndex * width * 0.095)
  })
  ctx.fillStyle = 'rgba(255,255,255,.7)'
  ctx.font = `400 ${Math.round(width * 0.034)}px "PingFang SC", "Microsoft YaHei", sans-serif`
  const narrationLines = wrapText(ctx, scene.narration, width * 0.74, 4)
  narrationLines.forEach((line, lineIndex) => {
    ctx.fillText(line, width * 0.09, height * 0.48 + lineIndex * width * 0.06)
  })
  ctx.restore()
  drawWatermark(ctx, width, height)
}

async function createAmbientAudio(duration, seed) {
  const AudioCtor = window.AudioContext || window.webkitAudioContext
  if (!AudioCtor) return null
  const audioContext = new AudioCtor()
  audioContext.resume().catch(() => {})
  const destination = audioContext.createMediaStreamDestination()
  const master = audioContext.createGain()
  master.gain.value = 0.11
  master.connect(destination)

  const random = mulberry32(seed)
  const scales = [
    [261.63, 293.66, 329.63, 392, 440, 523.25],
    [220, 261.63, 293.66, 349.23, 392, 523.25],
    [196, 246.94, 293.66, 369.99, 440, 493.88],
  ]
  const scale = scales[hashString(String(seed)) % scales.length]
  const now = audioContext.currentTime + 0.05
  const noteDuration = 0.42
  const steps = Math.ceil(duration / noteDuration)

  for (let i = 0; i < steps; i += 1) {
    const frequency = scale[Math.floor(random() * scale.length)] * (i % 8 === 0 ? 0.5 : 1)
    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    oscillator.type = i % 4 === 0 ? 'sine' : 'triangle'
    oscillator.frequency.value = frequency
    const start = now + i * noteDuration
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.12, start + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + noteDuration * 1.6)
    oscillator.connect(gain)
    gain.connect(master)
    oscillator.start(start)
    oscillator.stop(start + noteDuration * 1.7)
  }

  const padOsc = audioContext.createOscillator()
  const padGain = audioContext.createGain()
  padOsc.type = 'sine'
  padOsc.frequency.value = scale[0] / 2
  padGain.gain.value = 0.035
  padOsc.connect(padGain)
  padGain.connect(master)
  padOsc.start(now)
  padOsc.stop(now + duration + 0.5)

  return {
    stream: destination.stream,
    close: async () => {
      try {
        padOsc.stop()
      } catch {
        // Already stopped.
      }
      await audioContext.close().catch(() => {})
    },
  }
}

function pickMimeType() {
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ]
  return candidates.find((type) => window.MediaRecorder && MediaRecorder.isTypeSupported(type)) || ''
}

async function recordCanvas(canvas, duration, audioSeed, drawFrame, onProgress) {
  const canvasStream = canvas.captureStream(30)
  let audio = null
  try {
    audio = await createAmbientAudio(duration, audioSeed)
  } catch {
    audio = null
  }
  const tracks = [...canvasStream.getVideoTracks()]
  if (audio) tracks.push(...audio.stream.getAudioTracks())
  const stream = new MediaStream(tracks)
  const mimeType = pickMimeType()
  const recorder = new MediaRecorder(stream, {
    ...(mimeType ? { mimeType } : {}),
    videoBitsPerSecond: 7_000_000,
    audioBitsPerSecond: 128_000,
  })
  const chunks = []
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) chunks.push(event.data)
  }
  const stopped = new Promise((resolve) => {
    recorder.onstop = resolve
  })
  recorder.start(150)
  const start = performance.now()
  const total = duration * 1000

  await new Promise((resolve) => {
    const frame = () => {
      const progress = Math.min(1, (performance.now() - start) / total)
      drawFrame(progress)
      onProgress?.(Math.round(progress * 100))
      if (progress < 1) {
        setTimeout(frame, 33)
      } else {
        setTimeout(resolve, 160)
      }
    }
    frame()
  })

  recorder.stop()
  await stopped
  stream.getTracks().forEach((track) => track.stop())
  if (audio) await audio.close()
  const blob = new Blob(chunks, { type: mimeType || 'video/webm' })
  return { blob, url: URL.createObjectURL(blob), mimeType: mimeType || 'video/webm' }
}

export async function createMotionVideo({ images = [], prompt = '', ratio = '9:16', duration = 6, style = 'cinematic', mode = 'single', onProgress }) {
  const [width, height] = ratioSize(ratio)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const loadedImages = await Promise.all(images.map((src) => loadImage(src)))
  const palette = pickPalette(prompt, style, images.length)
  const seed = hashString(`${prompt}-${style}-${mode}`)

  const drawFrame = (progress) => {
    const time = progress * duration
    drawBackground(ctx, width, height, time, palette, seed)
    drawParticles(ctx, width, height, time, seed, 60)
    if (loadedImages.length === 1) {
      drawSingleImage(ctx, loadedImages[0], width, height, progress)
    } else if (loadedImages.length === 2) {
      drawDualImages(ctx, loadedImages, width, height, progress)
    } else if (loadedImages.length >= 3) {
      drawTripleImages(ctx, loadedImages, width, height, progress)
    } else {
      const glow = ctx.createRadialGradient(width / 2, height * 0.36, 0, width / 2, height * 0.36, width * 0.7)
      glow.addColorStop(0, hexToRgba(palette[2], 0.55))
      glow.addColorStop(1, hexToRgba(palette[2], 0))
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)
      ctx.save()
      ctx.fillStyle = 'rgba(255,255,255,.94)'
      ctx.font = `700 ${Math.round(width * 0.09)}px "PingFang SC", "Microsoft YaHei", sans-serif`
      ctx.textAlign = 'center'
      const lines = wrapText(ctx, limitText(prompt || '灵感成片', 20), width * 0.7, 3)
      lines.forEach((line, index) => {
        ctx.fillText(line, width / 2, height * 0.4 + index * width * 0.11)
      })
      ctx.restore()
    }
    drawTextBlock(ctx, width, height, prompt || 'Deep视频生成AI', mode === 'text' ? '由 AI 生成 · 每帧都是灵感' : 'AI 动态生成 · 让照片活起来', Math.min(1, progress * 4))
    drawWatermark(ctx, width, height)
  }

  const result = await recordCanvas(canvas, duration, seed, drawFrame, onProgress)
  return { ...result, width, height, duration, poster: canvas.toDataURL('image/jpeg', 0.8) }
}

export async function createStoryVideo({ scenes = [], ratio = '9:16', onProgress }) {
  const [width, height] = ratioSize(ratio)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const sceneDuration = 3.2
  const duration = sceneDuration * scenes.length
  const seed = hashString(scenes.map((scene) => scene.title + scene.narration).join(''))

  const drawFrame = (progress) => {
    const current = Math.min(scenes.length - 1, Math.floor(progress * scenes.length))
    const localProgress = Math.min(1, progress * scenes.length - current)
    drawScene(ctx, width, height, localProgress, scenes[current], current, scenes.length)
  }

  const result = await recordCanvas(canvas, duration, seed, drawFrame, onProgress)
  return { ...result, width, height, duration, poster: canvas.toDataURL('image/jpeg', 0.8) }
}

export async function createPerformanceVideo({
  image,
  mode = 'dance',
  prompt = '',
  duration = 8,
  style = 'cyber',
  onProgress,
}) {
  const [width, height] = ratioSize('9:16')
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const source = await loadImage(image)
  const palette = pickPalette(prompt, style, mode === 'sing' ? 1 : 2)
  const seed = hashString(`${mode}-${prompt}-${style}`)
  const isDance = mode === 'dance'

  const drawFrame = (progress) => {
    const time = progress * duration
    drawBackground(ctx, width, height, time, palette, seed)
    drawParticles(ctx, width, height, time, seed, 54)

    const stageGlow = ctx.createRadialGradient(width / 2, height * 0.36, 0, width / 2, height * 0.36, width * 0.62)
    stageGlow.addColorStop(0, hexToRgba(palette[2], isDance ? 0.42 : 0.32))
    stageGlow.addColorStop(1, hexToRgba(palette[2], 0))
    ctx.fillStyle = stageGlow
    ctx.fillRect(0, 0, width, height)

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 3; i += 1) {
      ctx.save()
      ctx.translate(width * (0.16 + i * 0.34), height * 0.05)
      ctx.rotate(-0.23 + i * 0.23 + Math.sin(time * 0.7 + i) * 0.025)
      const beam = ctx.createLinearGradient(0, 0, 0, height * 0.75)
      beam.addColorStop(0, hexToRgba(i % 2 ? palette[3] : palette[2], 0.16))
      beam.addColorStop(1, hexToRgba(i % 2 ? palette[3] : palette[2], 0))
      ctx.fillStyle = beam
      ctx.fillRect(-width * 0.05, 0, width * 0.12, height * 0.78)
      ctx.restore()
    }
    ctx.restore()

    const bounce = Math.abs(Math.sin(time * Math.PI * 2.15)) * (isDance ? 26 : 10)
    const sway = Math.sin(time * Math.PI * (isDance ? 1.55 : 0.9)) * (isDance ? 17 : 6)
    const rotate = isDance ? Math.sin(time * Math.PI * 1.7) * 0.055 : Math.sin(time * Math.PI * 0.75) * 0.012
    const cardWidth = width * 0.73
    const cardHeight = height * 0.52
    const cardY = height * 0.18 - bounce
    ctx.save()
    ctx.translate(width / 2 + sway, cardY + cardHeight / 2)
    ctx.rotate(rotate)
    ctx.shadowColor = hexToRgba(palette[2], 0.34)
    ctx.shadowBlur = 40 * (width / 720)
    roundRect(ctx, -cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 34 * (width / 720))
    ctx.fillStyle = '#08101b'
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.save()
    roundRect(ctx, -cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 34 * (width / 720))
    ctx.clip()
    drawImageCover(ctx, source, -cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, progress, 0.08)
    ctx.restore()
    ctx.strokeStyle = 'rgba(255,255,255,.24)'
    ctx.lineWidth = Math.max(1.5, width * 0.003)
    roundRect(ctx, -cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 34 * (width / 720))
    ctx.stroke()
    ctx.restore()

    if (!isDance) {
      const mouthGlow = ctx.createRadialGradient(width / 2, cardY + cardHeight * 0.28, 0, width / 2, cardY + cardHeight * 0.28, width * 0.14)
      mouthGlow.addColorStop(0, `rgba(255,255,255,${0.07 + Math.abs(Math.sin(time * 7)) * 0.09})`)
      mouthGlow.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = mouthGlow
      ctx.fillRect(0, 0, width, height)
    }

    const barCount = isDance ? 28 : 22
    const barWidth = width * 0.018
    const gap = width * 0.013
    const totalWidth = barCount * barWidth + (barCount - 1) * gap
    const startX = (width - totalWidth) / 2
    const baseY = height * 0.79
    for (let i = 0; i < barCount; i += 1) {
      const wave = Math.abs(Math.sin(time * (isDance ? 6.2 : 4.8) + i * 0.58))
      const barHeight = (13 + wave * 44) * (width / 720)
      const gradient = ctx.createLinearGradient(0, baseY - barHeight, 0, baseY)
      gradient.addColorStop(0, hexToRgba(palette[2], 0.95))
      gradient.addColorStop(1, hexToRgba(palette[3], 0.25))
      ctx.fillStyle = gradient
      roundRect(ctx, startX + i * (barWidth + gap), baseY - barHeight, barWidth, barHeight, barWidth / 2)
      ctx.fill()
    }

    drawTextBlock(
      ctx,
      width,
      height,
      prompt || (isDance ? '照片跳舞 · 跟着节拍一起摇摆' : '照片唱歌 · 让每一张照片开口唱歌'),
      isDance ? 'PHOTO DANCE · AI MOTION' : 'PHOTO SING · AI VOICE',
      Math.min(1, progress * 4),
    )
    drawWatermark(ctx, width, height)
  }

  const result = await recordCanvas(canvas, duration, seed, drawFrame, onProgress)
  return { ...result, width, height, duration, poster: canvas.toDataURL('image/jpeg', 0.8) }
}

function drawPosterFigure(ctx, width, height, prompt, palette, seed) {
  const random = mulberry32(seed)
  const text = prompt || ''
  const keywords = `${text}`
  if (/赛博|霓虹|城市|未来|机甲/.test(keywords)) {
    ctx.save()
    for (let i = 0; i < 24; i += 1) {
      const buildingWidth = width * (0.03 + random() * 0.06)
      const buildingHeight = height * (0.18 + random() * 0.55)
      const x = random() * width
      const y = height - buildingHeight
      ctx.fillStyle = `rgba(4, 8, 18, ${0.35 + random() * 0.35})`
      ctx.fillRect(x, y, buildingWidth, buildingHeight)
      for (let j = 0; j < 4; j += 1) {
        ctx.fillStyle = random() > 0.55 ? hexToRgba(palette[2], 0.38 + random() * 0.45) : hexToRgba(palette[3], 0.2)
        ctx.fillRect(x + buildingWidth * 0.2, y + buildingHeight * (0.1 + j * 0.17), buildingWidth * 0.16, buildingWidth * 0.08)
      }
    }
    ctx.restore()
  } else if (/女孩|女生|人像|写真|肖像|少年|男孩/.test(keywords)) {
    ctx.save()
    ctx.translate(width * 0.5, height * 0.5)
    const halo = ctx.createRadialGradient(0, -height * 0.08, 0, 0, -height * 0.08, width * 0.4)
    halo.addColorStop(0, hexToRgba(palette[2], 0.32))
    halo.addColorStop(1, hexToRgba(palette[2], 0))
    ctx.fillStyle = halo
    ctx.fillRect(-width, -height, width * 2, height * 2)
    ctx.fillStyle = hexToRgba(palette[0], 0.6)
    ctx.beginPath()
    ctx.ellipse(0, height * 0.11, width * 0.19, height * 0.28, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = hexToRgba(palette[1], 0.55)
    ctx.beginPath()
    ctx.arc(0, -height * 0.12, width * 0.12, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = hexToRgba(palette[2], 0.68)
    ctx.lineWidth = width * 0.008
    ctx.beginPath()
    ctx.arc(0, -height * 0.12, width * 0.15, -2.5, 0.6)
    ctx.stroke()
    ctx.restore()
  } else if (/山|森林|古风|江湖|雾|竹/.test(keywords)) {
    ctx.save()
    for (let layer = 0; layer < 4; layer += 1) {
      const base = height * (0.55 + layer * 0.1)
      ctx.fillStyle = hexToRgba(palette[0], 0.2 + layer * 0.14)
      ctx.beginPath()
      ctx.moveTo(0, height)
      for (let x = 0; x <= width; x += width / 8) {
        const peak = height * (0.14 + random() * 0.18) * (1 - layer * 0.13)
        ctx.lineTo(x, base - Math.sin((x / width) * Math.PI * (1 + layer * 0.45) + random()) * peak)
      }
      ctx.lineTo(width, height)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  } else {
    ctx.save()
    ctx.translate(width / 2, height * 0.42)
    for (let i = 0; i < 7; i += 1) {
      ctx.strokeStyle = hexToRgba(i % 2 ? palette[2] : palette[3], 0.16 + i * 0.035)
      ctx.lineWidth = Math.max(1, width * 0.004)
      ctx.beginPath()
      ctx.ellipse(0, 0, width * (0.08 + i * 0.06), height * (0.03 + i * 0.042), i * 0.35, 0, Math.PI * 2)
      ctx.stroke()
    }
    const orb = ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.3)
    orb.addColorStop(0, hexToRgba(palette[2], 0.66))
    orb.addColorStop(1, hexToRgba(palette[2], 0))
    ctx.fillStyle = orb
    ctx.fillRect(-width, -height, width * 2, height * 2)
    ctx.restore()
  }
}

export function createPosterArt(prompt = '', style = 'realistic', variant = 0) {
  const width = 720
  const height = 960
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const palette = pickPalette(prompt, style, variant)
  const seed = hashString(`${prompt}-${style}-${variant}`)
  drawBackground(ctx, width, height, variant * 0.12, palette, seed)
  drawParticles(ctx, width, height, variant * 0.1, seed, 38)
  drawPosterFigure(ctx, width, height, prompt, palette, seed)

  const vignette = ctx.createRadialGradient(width / 2, height * 0.45, width * 0.15, width / 2, height * 0.5, height * 0.75)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(0,0,0,.46)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)

  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,.94)'
  ctx.font = '600 28px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'left'
  const titleLines = wrapText(ctx, prompt || 'AI 灵感作品', width * 0.8, 2)
  titleLines.forEach((line, index) => {
    ctx.fillText(line, width * 0.08, height * 0.88 + index * 38)
  })
  ctx.fillStyle = 'rgba(255,255,255,.45)'
  ctx.font = '400 18px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText('DEEP VIDEO AI · AI DRAWING', width * 0.08, height * 0.94)
  ctx.restore()

  return canvas.toDataURL('image/png')
}

export async function createMusicTrack(prompt = '', mood = '治愈', duration = 14) {
  const sampleRate = 44100
  const AudioCtor = window.OfflineAudioContext || window.webkitOfflineAudioContext
  if (!AudioCtor) throw new Error('当前浏览器不支持离线音频生成')
  const context = new AudioCtor(2, Math.ceil(sampleRate * duration), sampleRate)
  const seed = hashString(`${prompt}-${mood}`)
  const random = mulberry32(seed)
  const moodScales = {
    治愈: [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33],
    燃: [196, 220, 261.63, 293.66, 349.23, 392, 523.25],
    电子: [130.81, 164.81, 196, 261.63, 329.63, 392, 523.25],
    古风: [220, 246.94, 293.66, 329.63, 440, 493.88, 587.33],
    电影: [174.61, 196, 233.08, 261.63, 349.23, 392, 466.16],
  }
  const scale = moodScales[mood] || moodScales.治愈
  const master = context.createGain()
  master.gain.value = 0.7
  const compressor = context.createDynamicsCompressor()
  master.connect(compressor)
  compressor.connect(context.destination)

  const delay = context.createDelay(1)
  delay.delayTime.value = 0.36
  const feedback = context.createGain()
  feedback.gain.value = 0.22
  const wet = context.createGain()
  wet.gain.value = 0.2
  delay.connect(feedback)
  feedback.connect(delay)
  delay.connect(wet)
  wet.connect(master)

  const beat = 0.34
  const steps = Math.ceil(duration / beat)
  for (let step = 0; step < steps; step += 1) {
    const frequency = scale[Math.floor(random() * scale.length)] * (step % 8 === 0 ? 0.5 : 1)
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = mood === '燃' ? 'sawtooth' : 'triangle'
    oscillator.frequency.setValueAtTime(frequency, 0)
    const start = step * beat
    const noteLength = mood === '电影' ? beat * 2.2 : beat * 1.1
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(step % 4 === 0 ? 0.18 : 0.1, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, start + noteLength)
    oscillator.connect(gain)
    gain.connect(master)
    gain.connect(delay)
    oscillator.start(start)
    oscillator.stop(start + noteLength + 0.05)
  }

  const bass = context.createOscillator()
  const bassGain = context.createGain()
  bass.type = 'sine'
  bass.frequency.value = scale[0] / 2
  bassGain.gain.value = 0.07
  bass.connect(bassGain)
  bassGain.connect(master)
  bass.start(0)
  bass.stop(duration)

  const buffer = await context.startRendering()
  const wavBlob = encodeWav(buffer)
  const waveform = []
  const channel = buffer.getChannelData(0)
  const sampleCount = 180
  const block = Math.floor(channel.length / sampleCount)
  for (let i = 0; i < sampleCount; i += 1) {
    let sum = 0
    for (let j = 0; j < block; j += 1) sum += Math.abs(channel[i * block + j])
    waveform.push(Math.min(1, (sum / block) * 4))
  }
  return { url: URL.createObjectURL(wavBlob), blob: wavBlob, waveform, duration }
}

function encodeWav(buffer) {
  const channels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const samples = buffer.length
  const bytesPerSample = 2
  const blockAlign = channels * bytesPerSample
  const arrayBuffer = new ArrayBuffer(44 + samples * blockAlign)
  const view = new DataView(arrayBuffer)
  const writeString = (offset, value) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i))
  }
  writeString(0, 'RIFF')
  view.setUint32(4, 36 + samples * blockAlign, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, channels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, 16, true)
  writeString(36, 'data')
  view.setUint32(40, samples * blockAlign, true)
  const channelData = []
  for (let channel = 0; channel < channels; channel += 1) channelData.push(buffer.getChannelData(channel))
  let offset = 44
  for (let i = 0; i < samples; i += 1) {
    for (let channel = 0; channel < channels; channel += 1) {
      const sample = Math.max(-1, Math.min(1, channelData[channel][i]))
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
      offset += 2
    }
  }
  return new Blob([arrayBuffer], { type: 'audio/wav' })
}

export function buildStoryboard(seed = '') {
  const cleanSeed = (seed || '一个关于勇气与想象力的故事').trim().replace(/\s+/g, ' ')
  const subject = cleanSeed.length > 18 ? `${cleanSeed.slice(0, 18)}…` : cleanSeed
  const scenes = [
    {
      title: '开场 · 一眼入戏',
      narration: `镜头从一个安静的细节推进，${subject}在画面中缓缓出现，三秒内抛出悬念。`,
      shot: '低机位跟拍 / 电影感景深',
    },
    {
      title: '冲突 · 情绪拉扯',
      narration: `节奏加快，主角遇到意想不到的阻碍。近景捕捉眼神与呼吸，让观众产生代入。`,
      shot: '手持中景 / 快切特写',
    },
    {
      title: '转折 · 高光时刻',
      narration: `一束光穿过画面，关键元素登场，所有铺垫在此刻翻转，视觉与情绪同时达到峰值。`,
      shot: '环绕运镜 / 慢动作高光',
    },
    {
      title: '收尾 · 余韵留白',
      narration: `镜头缓慢拉远，留下一个有记忆点的画面。字幕落在画面中央：灵感，从不等待。`,
      shot: '广角拉远 / 暖光收尾',
    },
  ]
  return {
    title: `《${subject}》`,
    logline: `一句话故事种子：${cleanSeed}`,
    scenes,
    hashtags: ['#AI视频', '#Deep视频生成AI', '#灵感成片', '#一键成片'],
  }
}

export function downloadUrl(url, filename) {
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}

export function randomId(prefix = 'item') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}
