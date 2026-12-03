import { describe, expect, it } from 'vitest'
import { formatOfflineEmail, formatTestEmail } from '../src/service'

describe('email templates', () => {
  const bot = { uin: '123456', uid: 'u', nick: 'Bot<b>', timestamp: new Date('2026-12-03T06:05:11Z') }

  it('uses the fixed subject, signs with the footer and escapes values in the HTML', () => {
    const mail = formatOfflineEmail(bot, '<script>x</script> & 被踢下线')
    expect(mail.subject).toBe('幸运莉莉娅掉线通知')
    expect(mail.html).toContain('幸运莉莉娅 · NTQQ掉线邮件通知')
    expect(mail.text).toContain('幸运莉莉娅 · NTQQ掉线邮件通知')
    expect(mail.html).toContain('Bot&#60;b&#62;')
    expect(mail.html).toContain('&#60;script&#62;x&#60;/script&#62; &#38; 被踢下线')
    expect(mail.html).not.toContain('<script>')
    expect(mail.text).toContain('原因  <script>x</script> & 被踢下线')
    expect(mail.text).toContain('2026/12/3 14:05:11')
  })

  it('says so when QQ gives no reason, and uses the bare uin without a nickname', () => {
    const mail = formatOfflineEmail({ ...bot, nick: '' }, '  ')
    expect(mail.text).toContain('QQ 没有给出原因')
  })

  it('formats the test email', () => {
    const mail = formatTestEmail('2026/12/3 14:05:11')
    expect(mail.subject).toBe('幸运莉莉娅掉线通知：测试邮件')
    expect(mail.text).toContain('发送时间  2026/12/3 14:05:11')
  })
})
