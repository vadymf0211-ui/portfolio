'use client'

import { timeline } from '@/lib/portfolio-data'
import { Reveal } from '@/components/site/reveal'

const philosophy = [
  {
    id: '01',
    title: 'Деталь — это продукт',
    description:
      'Разница между хорошим и премиальным живёт в последних 10% — кривые анимации, ритм отступов, состояния загрузки и те моменты, о которых никто не просил, но которые все чувствуют.',
  },
  {
    id: '02',
    title: 'Анимация с целью',
    description:
      'Анимация должна объяснять, направлять и вознаграждать — а не украшать ради украшения. Каждый переход либо заслуживает своё место, либо вырезается.',
  },
  {
    id: '03',
    title: 'Производительность — это дизайн',
    description:
      'Красивый интерфейс, который тормозит, — это сломанный интерфейс. Я сначала инженерю скорость, чтобы качество действительно ощущалось.',
  },
  {
    id: '04',
    title: 'AI ускоряет, человек доводит',
    description:
      'Я использую AI-разработку, чтобы быстро проходить повторяемые части — и трачу освободившееся время там, где важны вкус и суждение.',
  },
]

export function AboutContent() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 md:pb-32">
      {/* Bio */}
      <section aria-labelledby="bio-heading" className="grid gap-10 border-t py-16 md:grid-cols-[220px_1fr] md:py-20">
        <Reveal>
          <h2 id="bio-heading" className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Биография
          </h2>
        </Reveal>
        <div className="flex max-w-2xl flex-col gap-5 text-pretty leading-relaxed">
          <Reveal delay={0.05}>
            <p className="text-lg">
              Я fullstack-разработчик, который делает сайты, ощущающиеся дороже, чем они стоили, —
              и приложения, ощущающиеся проще, чем они устроены.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-muted-foreground">
              Моя работа охватывает весь стек — от дизайна интерфейса до серверной логики. Я создаю
              цифровые продукты любой сложности на Next.js, React и TypeScript: Tailwind CSS для
              дизайн-систем, Framer Motion для взаимодействий, а на бэкенде — Supabase, PostgreSQL,
              server actions и REST API.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-muted-foreground">
              Я также работаю с AI-инструментами: использую современный тулинг, чтобы ускорять доставку,
              не снижая планку качества кода, доступности и производительности. Инструменты меняются — стандарт нет.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Timeline */}
      <section aria-labelledby="timeline-heading" className="grid gap-10 border-t py-16 md:grid-cols-[220px_1fr] md:py-20">
        <Reveal>
          <h2 id="timeline-heading" className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Хронология
          </h2>
        </Reveal>
        <ol className="relative flex flex-col gap-12 border-l pl-8">
          {timeline.map((item, i) => (
            <Reveal as="li" key={item.year} delay={i * 0.08} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[2.28rem] top-1.5 size-2.5 rounded-full border-2 border-accent bg-background"
              />
              <p className="font-mono text-sm text-accent">{item.year}</p>
              <h3 className="mt-1.5 text-xl font-medium tracking-tight">{item.title}</h3>
              <p className="mt-2 max-w-xl text-pretty leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Philosophy */}
      <section aria-labelledby="philosophy-heading" className="grid gap-10 border-t py-16 md:grid-cols-[220px_1fr] md:py-20">
        <Reveal>
          <h2 id="philosophy-heading" className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Философия
          </h2>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2">
          {philosophy.map((item, i) => (
            <Reveal key={item.id} delay={i * 0.08}>
              <div className="flex h-full flex-col gap-3 rounded-xl border bg-card p-6 transition-colors hover:border-foreground/20">
                <span className="font-mono text-xs text-accent">{item.id}</span>
                <h3 className="font-medium">{item.title}</h3>
                <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}
