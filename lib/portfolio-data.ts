export const siteConfig = {
  name: 'jyza.dev',
  role: 'Fullstack-разработчик',
  tagline: 'Создаю премиальные веб-интерфейсы',
  email: 'jyza3063@gmail.com',
  github: 'https://github.com/vadymf0211-ui',
  telegram: 'https://t.me/J_yza',
}

export type Project = {
  slug: string
  index: string
  title: string
  subtitle: string
  description: string
  category: 'Website' | 'Application'
  stack: string[]
  features: string[]
  image: string
  links: {
    demo: string
    github: string
    caseStudy: string
  }
}

export const projects: Project[] = [
  {
    slug: 'novaforge',
    index: '01',
    title: 'NovaForge',
    subtitle: 'Сайт агентства разработки',
    description:
      'Имиджевый сайт агентства, которое «куёт» веб-платформы, SaaS-продукты и ИИ-системы — тёмная тема с циановым акцентом, живые виджеты в hero, интерактивный калькулятор сметы и блог с фильтрацией.',
    category: 'Website',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    features: [
      'Интерактивный калькулятор сметы проекта',
      'Живые виджеты метрик и CI-пайплайна в hero',
      'Поиск по сайту через командную палитру (⌘K)',
      'Блог с категориями и фильтрацией',
    ],
    image: '/images/projects/novaforge.png',
    links: {
      demo: 'https://nova-forge-nu.vercel.app',
      github: 'https://github.com/vadymf0211-ui/nova_forge',
      caseStudy: '#',
    },
  },
  {
    slug: 'aurora-travels',
    index: '02',
    title: 'Aurora Travels',
    subtitle: 'Сайт люксового турагентства',
    description:
      'Сайт люксового турагентства — полноэкранный hero с живой фотографией, редакционная серифная типографика и поиск путешествий с направлениями, датами и количеством гостей.',
    category: 'Website',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    features: [
      'Полноэкранный hero с поиском путешествий',
      'Витрины направлений: Санторини, Киото, Мальдивы',
      'Редакционная серифная типографика',
      'Разделы туров и журнала',
    ],
    image: '/images/projects/aurora-travels.png',
    links: {
      demo: 'https://aurora-tour.vercel.app',
      github: 'https://github.com/vadymf0211-ui/aurora-tour',
      caseStudy: '#',
    },
  },
  {
    slug: 'iron-district',
    index: '03',
    title: 'Iron District',
    subtitle: 'Сайт премиального фитнес-клуба',
    description:
      'Сайт клуба силовой и функциональной подготовки — тяжёлая контурная типографика, оранжевый акцент на чёрном и работающий таймер тренировки (EMOM / Табата / отдых) прямо в hero.',
    category: 'Website',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    features: [
      'Интерактивный таймер тренировки в hero',
      'Тяжёлая контурная типографика',
      'Разделы тренеров, абонементов и расписания',
      'Блок живой статистики клуба',
    ],
    image: '/images/projects/iron-district.png',
    links: {
      demo: 'https://fitness-club-website.vercel.app',
      github: 'https://github.com/vadymf0211-ui/fitness-club-website',
      caseStudy: '#',
    },
  },
  {
    slug: 'flux-finance',
    index: '04',
    title: 'Flux Finance',
    subtitle: 'SaaS-приложение для личных финансов',
    description:
      'SaaS для личных финансов — дашборд с настраиваемыми виджетами, график cash flow, бюджеты, цели и транзакции. Командная палитра, тёмная тема и мультивалютность из коробки.',
    category: 'Application',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Recharts'],
    features: [
      'Дашборд с перетаскиваемыми виджетами',
      'График cash flow и аналитика трат',
      'Бюджеты, цели и предстоящие платежи',
      'Командная палитра (Ctrl+K) и тёмная тема',
    ],
    image: '/images/projects/flux-finance.png',
    links: {
      demo: 'https://flux-finance-saas.vercel.app',
      github: 'https://github.com/vadymf0211-ui/flux-finance-saas',
      caseStudy: '#',
    },
  },
]

export const skillGroups = [
  {
    title: 'Frontend',
    id: '01',
    skills: ['Next.js', 'React', 'TypeScript', 'JavaScript', 'HTML', 'CSS'],
  },
  {
    title: 'Backend',
    id: '02',
    skills: ['Supabase', 'PostgreSQL', 'REST API', 'Server Actions', 'Аутентификация'],
  },
  {
    title: 'UI и анимация',
    id: '03',
    skills: ['Tailwind CSS', 'Framer Motion', 'GSAP', 'Дизайн-системы', 'Figma'],
  },
  {
    title: 'Инструменты',
    id: '04',
    skills: ['Git', 'Vercel', 'AI-разработка', 'CI/CD', 'Тестирование'],
  },
]

export const timeline = [
  {
    year: '2025',
    title: 'Независимый fullstack-разработчик',
    description:
      'Создаю премиальные цифровые продукты для клиентов по всему миру — от сайтов до полноценных сервисов. Использую AI-инструменты, чтобы выпускать быстрее без потери качества.',
  },
  {
    year: '2024',
    title: 'Продуктовая разработка',
    description:
      'Сместил фокус на полный цикл продукта — от дизайн-направления до деплоя. Выпустил Flux Finance — полноценный SaaS для личных финансов.',
  },
  {
    year: '2023',
    title: 'Моушн и дизайн взаимодействий',
    description:
      'Глубоко погрузился в инженерию анимации с Framer Motion и GSAP. Начал относиться к микровзаимодействиям как к части продукта, а не украшению.',
  },
  {
    year: '2022',
    title: 'Основы frontend',
    description:
      'Освоил современную экосистему React — TypeScript, Next.js и компонентную архитектуру. Сделал первые клиентские сайты.',
  },
]
