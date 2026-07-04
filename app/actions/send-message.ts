'use server'

import { Resend } from 'resend'

type SendResult = { ok: true } | { ok: false; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function sendMessage(formData: FormData): Promise<SendResult> {
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()

  // Server-side validation — never trust the client
  if (!name || name.length > 100) {
    return { ok: false, error: 'Укажите имя (до 100 символов)' }
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return { ok: false, error: 'Укажите корректный email' }
  }
  if (!message || message.length > 5000) {
    return { ok: false, error: 'Сообщение должно быть от 1 до 5000 символов' }
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    return { ok: false, error: 'Отправка временно недоступна' }
  }

  const resend = new Resend(apiKey)

  // Escape user input before embedding into HTML
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  const { error } = await resend.emails.send({
    // onboarding@resend.dev works without domain verification.
    // NOTE: without a verified domain Resend only delivers to the
    // account owner's address — the key belongs to jyza3063@gmail.com.
    from: 'Портфолио <onboarding@resend.dev>',
    to: 'jyza3063@gmail.com',
    replyTo: email,
    subject: `Новое сообщение с портфолио — ${name}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px">
        <h2 style="margin:0 0 16px">Новое сообщение с сайта</h2>
        <p style="margin:0 0 4px"><strong>Имя:</strong> ${esc(name)}</p>
        <p style="margin:0 0 16px"><strong>Email:</strong> ${esc(email)}</p>
        <div style="padding:16px;background:#f4f4f4;border-radius:8px;white-space:pre-wrap">${esc(message)}</div>
      </div>
    `,
  })

  if (error) {
    console.error('[contact] Resend error:', error.message)
    return { ok: false, error: 'Не удалось отправить сообщение, попробуйте позже' }
  }

  return { ok: true }
}
