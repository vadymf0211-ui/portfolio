import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { ProjectShowcase } from '@/components/projects/project-showcase'

export const metadata: Metadata = {
  title: 'Проекты',
  description: 'Избранные проекты — премиальные цифровые продукты на Next.js, TypeScript и анимации.',
}

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Избранные работы"
        title="Проекты как кейсы."
        description="Каждый проект здесь создавался как продукт — спроектирован осознанно, оптимизирован по производительности и доведён анимацией."
      />
      <ProjectShowcase />
    </>
  )
}
