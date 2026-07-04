import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { AboutContent } from '@/components/about/about-content'

export const metadata: Metadata = {
  title: 'Обо мне',
  description: 'Fullstack-разработчик, создающий цифровые продукты любой сложности — биография, хронология и философия разработки.',
}

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Обо мне"
        title="Ремесло вместо шаблонов."
        description="Короткая история о том, как я работаю, где я был и что, по-моему, на самом деле значит хороший цифровой продукт."
      />
      <AboutContent />
    </>
  )
}
