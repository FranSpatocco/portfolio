// Contenido del CV en ES y EN. Todo dato pendiente va como TODO("...")
// y aparece resaltado en el borrador; mientras quede alguno, el script
// no publica los PDF en public/cv/.
export const TODO = (text) => ({ todo: text });

const contact = {
  email: "fspatocco02@gmail.com",
  linkedin: {
    href: "https://www.linkedin.com/in/franco-spatocco/",
    text: "linkedin.com/in/franco-spatocco",
  },
  github: { href: "https://github.com/FranSpatocco", text: "github.com/FranSpatocco" },
  site: { href: "https://franco-spatocco.vercel.app", text: "franco-spatocco.vercel.app" },
};

export const cv = {
  es: {
    lang: "es",
    name: "Franco Spatocco",
    role: "Desarrollador Frontend + IA · React, TypeScript, Next.js",
    location: "Mar del Plata, Argentina · Remoto (UTC-3)",
    phone: "+54 9 223 687 8118",
    contact,
    sections: {
      profile: "Perfil",
      projects: "Proyectos",
      experience: "Experiencia",
      education: "Educación",
      skills: "Aptitudes",
      languages: "Idiomas",
      courses: "Cursos",
    },
    profile:
      "Analista de Sistemas que desarrolla apps web con IA integrada. Armo proyectos de punta a punta, del diseño al deploy, y trabajo todos los días con herramientas agénticas (Claude Code con servidores MCP y archivos de contexto del proyecto), entendiendo cada línea que subo. Hoy estoy sumando Python y RAG para crecer hacia AI Engineering.",
    projects: [
      {
        name: "Grano & Co. — panel de gestión con IA para una cafetería",
        meta: "2026",
        links: [
          { href: "https://grano-co-dashboard.vercel.app", text: "demo" },
          { href: "https://github.com/FranSpatocco/grano-co-dashboard", text: "código" },
        ],
        stack: "Next.js, TypeScript, Firebase, API de Claude",
        bullets: [
          "Panel de ventas, stock y pedidos con alertas de stock bajo y mapa de horas pico. En uso en una cafetería de Mar del Plata (nombre cambiado a pedido del cliente); demo pública con datos de ejemplo.",
          "Resumen semanal generado con la API de Claude desde el servidor, con validación de la respuesta (Zod), caché, límites de uso y un plan B por reglas si la IA falla.",
          "Hecho con Claude Code (CLAUDE.md, servidores MCP como context7) y Playwright para verificar en el navegador.",
          "Tests con Vitest, CSP, 100 de accesibilidad en Lighthouse; CI con GitHub Actions y deploy en Vercel.",
        ],
      },
      {
        name: "Laufen — app de running",
        meta: "2026",
        links: [
          { href: "https://laufen-app.web.app", text: "demo" },
          { href: "https://github.com/FranSpatocco/laufen", text: "código" },
        ],
        stack: "Flutter, Firebase",
        bullets: [
          "App para Android y web: mapa en vivo, parciales por km, intervalos y récords personales; se puede usar sin registrarse.",
        ],
      },
      {
        name: "Portfolio personal",
        meta: "2026",
        links: [contact.site, { href: "https://github.com/FranSpatocco/portfolio", text: "código" }],
        stack: "Next.js, TypeScript, Tailwind CSS, API de Claude",
        bullets: [
          "Sitio bilingüe (ES/EN) estático, con SEO técnico y deploy continuo, y un asistente con IA (API de Claude, salida validada con Zod, topes en Redis) que responde sobre mi perfil citando fuentes, a menos de US$ 0,001 por respuesta.",
        ],
      },
    ],
    experience: [
      {
        role: "Desarrollador Frontend freelance",
        org: "Proyectos independientes, remoto",
        meta: "Ago 2026 – Actualidad",
        bullets: [
          "Asistente IA en producción (portfolio) — Responde preguntas de visitantes con la API de Claude. Respondió 433 preguntas en sus primeras 24 h (17% desde un banco de respuestas fijas a costo cero; el resto a US$0,0002 por respuesta, US$0,08 en total), con límites por visitante y diarios. Recibió 38 intentos de prompt injection, extracción de instrucciones y pedidos fuera de tema, y se mantuvo en su rol. Las preguntas más repetidas pasaron al banco de respuestas fijas, así que ahora se responden gratis y el costo baja con el uso.",
          "Diseño y desarrollo apps web y mobile completas, desde la interfaz hasta el deploy (Grano & Co., Laufen, portfolio).",
        ],
      },
      {
        pdf: false, // el CV en español muestra sólo la experiencia más reciente
        role: "Encargado de depósito",
        org: "Zoom Bazar, Mar del Plata",
        meta: "Oct 2025 – Jul 2026",
        bullets: ["Reorganicé el depósito y el circuito de reposición para agilizar el trabajo del equipo."],
      },
    ],
    education: [
      {
        title: "Analista de Sistemas",
        org: "Instituto Superior de la Empresa, HILET",
        meta: "2024",
      },
      {
        title: "Tecnicatura Superior en Mantenimiento Industrial",
        org: "ISFP N° 196",
        meta: "2025 – en curso",
      },
      { title: "Claude Academy: Claude Code 101", org: "", meta: "" },
    ],
    skills: [
      {
        label: "IA",
        value:
          "API de Claude, Claude Code, MCP, ingeniería de prompts, validación de salidas estructuradas (Zod), desarrollo asistido por IA.",
      },
      {
        label: "Frontend",
        value: "JavaScript, TypeScript, React, Next.js, HTML5, CSS3, Tailwind CSS, GSAP, accesibilidad (WCAG).",
      },
      {
        label: "Backend y herramientas",
        value:
          "Node.js, integración de APIs REST, Firebase, Flutter, Git, GitHub Actions, Vercel, Vitest, Playwright. Aprendiendo: Python, FastAPI, PostgreSQL.",
      },
    ],
    languages: [
      { label: "Español", value: "Nativo" },
      { label: "Inglés", value: "Intermedio (B1 certificado por Hilet)" },
    ],
    courses: [],
  },

  en: {
    lang: "en",
    name: "Franco Spatocco",
    role: "Front-End Developer · Applied AI · React, TypeScript, Next.js",
    location: "Mar del Plata, Argentina · Remote (UTC-3)",
    phone: "+54 9 223 687 8118",
    contact,
    sections: {
      profile: "Profile",
      projects: "Projects",
      experience: "Experience",
      education: "Education",
      skills: "Skills",
      languages: "Languages",
      courses: "Courses",
    },
    profile:
      "Systems Analyst building web apps with integrated AI. I ship projects end to end, from design to deploy, and use agentic tools (Claude Code with MCP servers and project context files) every day as part of my workflow, while understanding every line I commit. Currently adding Python and RAG to grow toward AI engineering.",
    projects: [
      {
        name: "Grano & Co. — AI-powered coffee shop dashboard",
        meta: "2026",
        links: [
          { href: "https://grano-co-dashboard.vercel.app", text: "demo" },
          { href: "https://github.com/FranSpatocco/grano-co-dashboard", text: "source" },
        ],
        stack: "Next.js, TypeScript, Firebase, Claude API",
        bullets: [
          "Sales, stock and orders dashboard with low-stock alerts and peak-hours map. In use at a Mar del Plata coffee shop (name changed at client's request); public demo with sample data.",
          "Weekly AI summary via Claude API, server-side: Zod validation, caching, usage limits, rule-based fallback.",
          "Built with Claude Code (CLAUDE.md, MCP servers like context7) and Playwright for browser checks.",
          "Vitest tests, CSP, 100 Lighthouse accessibility; CI with GitHub Actions, deployed on Vercel.",
        ],
      },
      {
        name: "Laufen — running app",
        meta: "2026",
        links: [
          { href: "https://laufen-app.web.app", text: "demo" },
          { href: "https://github.com/FranSpatocco/laufen", text: "source" },
        ],
        stack: "Flutter, Firebase",
        bullets: [
          "Running app for Android and web: live map, per-km splits, intervals and personal records; usable without signing up.",
        ],
      },
      {
        name: "Personal portfolio",
        meta: "2026",
        links: [contact.site, { href: "https://github.com/FranSpatocco/portfolio", text: "source" }],
        stack: "Next.js, TypeScript, Tailwind CSS, Claude API",
        bullets: [
          "Bilingual static site with technical SEO and an AI assistant (Claude API, Zod, Redis caps) citing sources.",
        ],
      },
    ],
    experience: [
      {
        role: "Freelance Front-End Developer",
        org: "Independent projects, remote",
        meta: "Aug 2026 – Present",
        bullets: [
          "AI assistant in production (portfolio) — Answers visitor questions with the Claude API. Answered 433 questions in its first 24 hours (17% from a zero-cost FAQ bank, the rest at ~US$0.0002 each, US$0.08 total), with per-visitor and daily limits. Stayed in role through 38 prompt-injection, instruction-extraction and off-topic attempts. The most frequent questions were moved into the FAQ bank, so they are now answered for free and the cost drops as usage grows.",
          "Design and build complete web and mobile apps, from the interface to deploy (Grano & Co., Laufen, portfolio).",
        ],
      },
      {
        role: "Warehouse Lead",
        org: "Zoom Bazar, Mar del Plata",
        meta: "Oct 2025 – Jul 2026",
        bullets: ["Reorganized the warehouse and restocking flow to speed up the team's daily work."],
      },
    ],
    education: [
      {
        title: "Systems Analyst",
        org: "Instituto Superior de la Empresa, HILET",
        meta: "2024",
      },
      {
        title: "Higher Technical Degree in Industrial Maintenance",
        org: "ISFP N° 196",
        meta: "2025 – ongoing",
      },
      { title: "Claude Academy: Claude Code 101", org: "", meta: "" },
    ],
    skills: [
      {
        label: "AI",
        value:
          "Claude API, Claude Code, MCP, prompt engineering, Zod output validation, AI-assisted development.",
      },
      {
        label: "Front-end",
        value: "JavaScript, TypeScript, React, Next.js, HTML5, CSS3, Tailwind CSS, GSAP, accessibility (WCAG).",
      },
      {
        label: "Back-end & tools",
        value:
          "Node.js, REST API integration, Firebase, Flutter, Git, GitHub Actions, Vercel, Vitest, Playwright. Learning: Python, FastAPI, PostgreSQL.",
      },
    ],
    languages: [
      { label: "Spanish", value: "Native" },
      { label: "English", value: "Intermediate (B1 certified by Hilet)" },
    ],
    courses: [],
  },
};
