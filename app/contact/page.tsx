import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { ContactSection } from '@/components/contact/contact-section'

export const metadata: Metadata = {
  title: 'Контакты',
  description: 'Свяжитесь со мной — GitHub, Telegram, email или сообщение напрямую через форму.',
}

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Контакты"
        title="Давайте создадим что-то."
        description="Есть проект, идея или просто хотите поздороваться — выберите канал или напишите сообщение ниже."
      />
      <ContactSection />
    </>
  )
}
