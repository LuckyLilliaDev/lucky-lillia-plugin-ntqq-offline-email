import React, { useState } from 'react'
import { Loader2, Send } from 'lucide-react'
import {
  SchemaSettings, usePluginContext, usePluginStatus, type PluginConfigState, type WebUIPlugin,
} from '@luckylillia-dev/plugin-sdk/webui'
import { GuideDialog } from './GuideDialog'

export const name = '@luckylillia-dev/plugin-ntqq-offline-email'

// The bot fills in the stored password when the form still holds the mask (testRoutes.ts)
const TestButton: React.FC<{ config: PluginConfigState }> = ({ config }) => {
  const ctx = usePluginContext()
  const plugin = usePluginStatus()
  const available = !!plugin && !plugin.disabled && plugin.state === 'active'
  const [sending, setSending] = useState(false)
  const send = async () => {
    setSending(true)
    try {
      await ctx.api('/api/ntqq-offline-email/test', { method: 'POST', body: { config: config.value } })
      ctx.toast('测试邮件发送成功')
    } catch (e) {
      ctx.toast(e instanceof Error ? e.message : '测试邮件发送失败', 'error')
    } finally {
      setSending(false)
    }
  }
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={send} disabled={sending || !config.value || !available} className="btn-glass flex items-center gap-2 flex-shrink-0">
        {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        发送测试邮件
      </button>
      <span className="text-xs text-theme-muted">{available ? '用表单里现在的设置发一封，不用先保存' : '启用本插件后可发送测试邮件，无需登录 QQ'}</span>
    </div>
  )
}

const GUIDE_URL = 'https://luckylillia.com/guide/config_email'

const EmailSettings = () => {
  const [guideOpen, setGuideOpen] = useState(false)
  // The WebUI draws the link next to the title; catching its click here shows the guide in a dialog instead of
  // opening the page. display: contents keeps the wrapper out of the layout.
  const openGuide = (event: React.MouseEvent) => {
    const link = (event.target as Element).closest('a')
    if (link?.getAttribute('href') !== GUIDE_URL) return
    event.preventDefault()
    setGuideOpen(true)
  }
  return (
    <div className="contents" onClickCapture={openGuide}>
      <SchemaSettings links={[{ label: '设置向导', href: GUIDE_URL }]}>
        {(config: PluginConfigState) => <TestButton config={config} />}
      </SchemaSettings>
      {guideOpen && <GuideDialog onClose={() => setGuideOpen(false)} />}
    </div>
  )
}

const apply: WebUIPlugin = (ctx) => {
  // Works before login and with notifications off, so they can be set up first and switched on after
  ctx.page({ id: 'email', title: 'NTQQ掉线邮件通知', icon: 'mail', component: EmailSettings, order: 13, settings: true })
}

export default apply
