import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { SkillsGrid } from '@/components/skills/skills-grid'
import { SkillsGadgets } from '@/components/skills/skills-gadgets'

export const metadata: Metadata = {
  title: 'Навыки',
  description: 'Frontend, backend, UI и инструменты — стек, стоящий за премиальными цифровыми продуктами.',
}

export default function SkillsPage() {
  return (
    <div className="relative">
      <SkillsGadgets />
      <PageHeader
        eyebrow="Компетенции"
        title="Стек, собранный для качества."
        description="Сгруппировано по дисциплинам — технологии, к которым я обращаюсь, когда проект должен ощущаться и работать премиально."
      />
      <SkillsGrid />
    </div>
  )
}
