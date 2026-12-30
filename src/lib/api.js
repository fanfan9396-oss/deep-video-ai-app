const SETTINGS_KEY = 'deepvideo_ai_settings_v1'

export const DEFAULT_SETTINGS = {
  baseUrl: 'https://api.siliconflow.cn/v1',
  apiKey: '',
  model: 'deepseek-ai/DeepSeek-R1',
  imageModel: 'Kwai-Kolors/Kolors',
}

export function loadSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

function normalizeBaseUrl(baseUrl) {
  return (baseUrl || DEFAULT_SETTINGS.baseUrl).replace(/\/+$/, '')
}

export async function streamChat({ messages, settings, onDelta, signal }) {
  const config = { ...DEFAULT_SETTINGS, ...settings }
  if (!config.apiKey) {
    const reply = mockChatResponse(messages)
    for (let index = 0; index < reply.length; index += 3) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
      await new Promise((resolve) => setTimeout(resolve, 18))
      onDelta?.(reply.slice(index, index + 3))
    }
    return reply
  }

  const response = await fetch(`${normalizeBaseUrl(config.baseUrl)}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: true,
      temperature: 0.8,
    }),
    signal,
  })

  if (!response.ok) {
    const message = await response.text().catch(() => '')
    throw new Error(`API 请求失败（${response.status}）${message ? `：${message.slice(0, 120)}` : ''}`)
  }
  if (!response.body) throw new Error('当前浏览器不支持流式响应')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const data = trimmed.slice(5).trim()
      if (!data || data === '[DONE]') continue
      try {
        const json = JSON.parse(data)
        const delta = json.choices?.[0]?.delta?.content || json.choices?.[0]?.message?.content || ''
        if (delta) {
          fullText += delta
          onDelta?.(delta)
        }
      } catch {
        // Ignore non-JSON keepalive chunks.
      }
    }
  }
  return fullText
}

export async function generateImageWithApi({ prompt, settings, size = '1024x1024', count = 1 }) {
  const config = { ...DEFAULT_SETTINGS, ...settings }
  if (!config.apiKey) throw new Error('请先在设置中配置 API Key')
  const response = await fetch(`${normalizeBaseUrl(config.baseUrl)}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.imageModel,
      prompt,
      image_size: size,
      batch_size: count,
      num_inference_steps: 20,
      guidance_scale: 7.5,
    }),
  })
  if (!response.ok) {
    const message = await response.text().catch(() => '')
    throw new Error(`绘图 API 请求失败（${response.status}）${message ? `：${message.slice(0, 120)}` : ''}`)
  }
  const data = await response.json()
  const images = data.images || data.data || []
  return images.map((item) => (typeof item === 'string' ? item : item.url || item.b64_json)).filter(Boolean)
}

export function mockChatResponse(messages) {
  const last = [...messages].reverse().find((message) => message.role === 'user')?.content || ''
  const prompt = last.trim()
  if (/你好|hi|hello/i.test(prompt)) {
    return '你好，我是 Deep 视频生成 AI 的智能助手。你可以让我帮你写短视频脚本、设计分镜、构思画面提示词，或者直接告诉我一句故事种子，我来帮你拆成一段可生成的视频。'
  }
  if (/脚本|分镜|短剧|故事/.test(prompt)) {
    return `可以，先给你一版 15 秒竖屏短片结构：\n\n01｜开场钩子（0-3s）\n镜头从一杯刚放下的咖啡开始，主角抬头看向镜头，字幕：“如果一句话就能成片？”\n\n02｜冲突推进（3-8s）\n快速切三个日常场景，展示灵感来不及记录的瞬间，节奏逐渐加快。\n\n03｜产品/能力出现（8-12s）\n手机界面亮起，输入故事种子，画面自动拆成 4 个分镜，镜头顺滑衔接。\n\n04｜收尾（12-15s）\n成片播放，字幕落点：“灵感不等待，Deep 视频生成 AI。”\n\n如果你告诉我具体产品、受众和平台，我可以把口播文案和 Seedance 分镜提示词一起写完整。`
  }
  if (/提示词|prompt|画面/.test(prompt)) {
    return '给你一组可直接用的画面提示词：\n\n电影感，9:16 竖屏，夜色中的中国城市天台，霓虹灯在雨水中反射，年轻女生穿浅色风衣回头看向镜头，发丝被风轻轻吹起，背后是虚化的城市光斑，低机位，浅景深，真实皮肤质感，冷暖对比，8K，电影级色彩。\n\n如果你想要“更高级、更干净”的版本，可以把“霓虹”和“雨水反射”删掉，改成“清晨薄雾 + 柔和侧光”，画面会更像品牌短片。'
  }
  if (/音乐|BGM|配乐/.test(prompt)) {
    return '可以做。建议用 90 BPM 的轻盈电子氛围：前 4 秒只留低频脉冲和颗粒感，第 5 秒进入主旋律，最后 3 秒用一次上扬的和弦收尾。这样既不会抢口播，也能在成片高潮处给到情绪推力。'
  }
  return `我收到了：「${prompt.slice(0, 60)}${prompt.length > 60 ? '…' : ''}」。\n\n如果把它做成一条 AI 短视频，我建议按这个方向走：\n\n1. 先用一个具体、反常识的画面做 3 秒钩子；\n2. 中段只保留一个核心冲突，不要堆信息；\n3. 结尾用一个可被记住的短句收住。\n\n你可以继续告诉我“产品是什么、发给谁看、想要什么情绪”，我会直接帮你补全脚本、分镜和提示词。`
}

export function enhancePrompt(idea = '') {
  const clean = idea.trim() || '一个人站在夜色中的城市天台'
  const styles = [
    '电影感，9:16 竖屏，浅景深，柔和侧光，真实皮肤质感，冷暖对比，8K',
    '电影级画面，低机位，缓慢推镜，空气中有细微尘埃，体积光，真实质感',
    '高级广告质感，干净构图，柔光，细节丰富，色彩克制，超清画质',
  ]
  const index = clean.length % styles.length
  return `${clean}，${styles[index]}，无文字，无logo`
}
