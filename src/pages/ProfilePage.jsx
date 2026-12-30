import React, { useState } from 'react'
import { AppHeader, Sheet } from '../components/UI.jsx'
import Icon from '../components/Icon.jsx'

const plans = [
  { id: 'month', name: '连续月卡', price: '¥39', note: '每月 3000 积分', tag: '' },
  { id: 'year', name: '年度会员', price: '¥198', note: '每月 5000 积分 · 省 ¥270', tag: '最划算' },
  { id: 'life', name: '终身会员', price: '¥398', note: '每月 8000 积分 · 永久有效', tag: '限时' },
]

export default function ProfilePage({ navigate, openSettings, creations, settings, installPrompt, onInstall, showToast }) {
  const [paywall, setPaywall] = useState(false)
  const [activePlan, setActivePlan] = useState('year')
  const recent = creations.slice(0, 4)

  return (
    <div className="page profile-page">
      <AppHeader
        title="我的"
        subtitle="你的创作空间"
        showLogo={false}
        right={
          <button type="button" className="icon-button soft" onClick={openSettings} aria-label="设置">
            <Icon name="settings" size={19} />
          </button>
        }
      />

      <div className="profile-card">
        <div className="profile-avatar">
          <span>D</span>
          <i className="profile-avatar-glow" />
        </div>
        <div className="profile-copy">
          <div className="profile-name">Deep 创作者 <span>Lv.3</span></div>
          <div className="profile-id">ID: 20261229 · 灵感值 860</div>
        </div>
        <button type="button" className="profile-edit" onClick={() => showToast('资料编辑功能即将上线', 'info')}>
          <Icon name="edit" size={15} />
        </button>
      </div>

      <button type="button" className="vip-card" onClick={() => setPaywall(true)}>
        <div className="vip-icon">
          <Icon name="crown" size={23} />
        </div>
        <div className="vip-copy">
          <div className="vip-title">Deep 会员 <span>PRO</span></div>
          <div className="vip-sub">解锁更高清成片、更长时长与专属模型</div>
        </div>
        <span className="vip-action">立即开通 <Icon name="chevron" size={14} /></span>
      </button>

      <div className="profile-stats">
        <button type="button" onClick={() => navigate('history')}>
          <strong>{creations.length}</strong>
          <span>作品</span>
        </button>
        <button type="button" onClick={() => showToast('素材库为空，生成作品后会自动保存', 'info')}>
          <strong>1280</strong>
          <span>积分</span>
        </button>
        <button type="button" onClick={() => showToast('还没有收藏作品', 'info')}>
          <strong>0</strong>
          <span>收藏</span>
        </button>
      </div>

      {recent.length ? (
        <div className="recent-works">
          <div className="recent-works-head">
            <div className="section-title">最近作品</div>
            <button type="button" className="section-action" onClick={() => navigate('history')}>
              全部 <Icon name="chevron" size={13} />
            </button>
          </div>
          <div className="recent-work-row">
            {recent.map((item) => (
              <button type="button" key={item.id} className="recent-work" onClick={() => navigate('history')}>
                {item.poster ? <img src={item.poster} alt={item.title} /> : <span className="recent-work-placeholder"><Icon name="music" size={20} /></span>}
                <span className="recent-work-label">{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="profile-menu">
        <MenuItem icon="film" title="作品记录" desc={creations.length ? `${creations.length} 个作品` : '查看你的创作'} onClick={() => navigate('history')} />
        <MenuItem icon="image" title="我的素材" desc="上传的图片与视频" onClick={() => showToast('素材管理功能即将上线', 'info')} />
        <MenuItem icon="crown" title="会员中心" desc="积分、套餐与订单" onClick={() => setPaywall(true)} />
        <MenuItem icon="settings" title="API 设置" desc={settings.apiKey ? '已连接自定义模型' : '未配置 · 使用本地演示'} onClick={openSettings} />
        <MenuItem icon="download" title="安装到设备" desc={installPrompt ? '当前浏览器支持一键安装' : '可通过浏览器菜单添加到主屏幕'} onClick={onInstall} />
        <MenuItem
          icon="trash"
          title="清理缓存"
          desc="释放本地临时文件"
          onClick={() => {
            localStorage.removeItem('deepvideo_ai_chat_v1')
            showToast('缓存已清理', 'success')
          }}
        />
      </div>

      <div className="profile-footer">
        <span className="profile-footer-logo">DEEP VIDEO AI</span>
        <span>v2.0.0 · 全功能 PWA 版</span>
      </div>

      <Sheet open={paywall} onClose={() => setPaywall(false)} title="Deep 会员" className="paywall-sheet">
        <div className="paywall-hero">
          <div className="paywall-crown"><Icon name="crown" size={30} /></div>
          <div>
            <div className="paywall-title">解锁全部 AI 创作能力</div>
            <div className="paywall-sub">更高清 · 更长时长 · 更快生成</div>
          </div>
        </div>
        <div className="plan-list">
          {plans.map((plan) => (
            <button
              type="button"
              key={plan.id}
              className={`plan-item ${activePlan === plan.id ? 'is-active' : ''}`}
              onClick={() => setActivePlan(plan.id)}
            >
              <span className="plan-radio" />
              <span className="plan-copy">
                <strong>{plan.name}</strong>
                <small>{plan.note}</small>
              </span>
              {plan.tag ? <span className="plan-tag">{plan.tag}</span> : null}
              <span className="plan-price">{plan.price}</span>
            </button>
          ))}
        </div>
        <button type="button" className="button button-primary button-block" onClick={() => {
          setPaywall(false)
          showToast('演示版暂未接入支付，已为你保留体验名额', 'success')
        }}>
          立即开通
        </button>
        <div className="paywall-note">自动续费可随时取消 · 演示环境不产生真实扣款</div>
      </Sheet>
    </div>
  )
}

function MenuItem({ icon, title, desc, onClick }) {
  return (
    <button type="button" className="menu-item" onClick={onClick}>
      <span className="menu-icon">
        <Icon name={icon} size={19} />
      </span>
      <span className="menu-copy">
        <span className="menu-title">{title}</span>
        <span className="menu-desc">{desc}</span>
      </span>
      <Icon name="chevron" size={15} className="muted-icon" />
    </button>
  )
}
