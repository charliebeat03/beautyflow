# PROJECT_STRUCTURE.md

# BeautyFlow - Project Structure

Versión: 2.0

Objetivo:

Separar claramente frontend y backend para facilitar el desarrollo, despliegue y mantenimiento.

---

# Estructura Principal

```text
beautyflow/

├── docs/
│
├── frontend/
│
├── backend/
│
├── scripts/
│
├── .gitignore
├── README.md
├── docker-compose.yml
└── LICENSE
```

---

# Carpeta docs/

Contiene toda la documentación del proyecto:

```text
docs/

├── PROJECT_CONTEXT.md
├── DATABASE.md
├── API_SPEC.md
├── SECURITY.md
├── ARCHITECTURE.md
├── PROJECT_STRUCTURE.md
├── UI_UX.md
├── THEME_SYSTEM.md
├── ROADMAP.md
├── XP_BACKLOG.md
├── CODING_STANDARDS.md
├── DEPLOYMENT.md
├── SKILLS.md
├── DECISIONS.md
└── AI_MASTER_PROMPT.md
```

---

# Frontend

Tecnologías:

* React
* TypeScript
* Vite
* React Router
* React Query
* Zustand
* TailwindCSS
* shadcn/ui

---

# Estructura Frontend

```text
frontend/

├── public/
│
├── src/
│
│   ├── app/
│   │
│   ├── routes/
│   │
│   ├── modules/
│   │
│   │   ├── auth/
│   │   ├── profile/
│   │   ├── catalog/
│   │   ├── services/
│   │   ├── availability/
│   │   ├── calendar/
│   │   ├── appointments/
│   │   ├── reviews/
│   │   ├── notifications/
│   │   ├── subscriptions/
│   │   └── admin/
│   │
│   ├── components/
│   │
│   ├── hooks/
│   │
│   ├── services/
│   │
│   ├── store/
│   │
│   ├── utils/
│   │
│   ├── types/
│   │
│   ├── assets/
│   │
│   └── theme/
│
├── package.json
└── vite.config.ts
```

---

# Assets

```text
assets/

├── icons/
├── logos/
├── images/
├── placeholders/
└── illustrations/
```

Ejemplos:

```text
app-icon.png
favicon.ico
user-default.png
professional-default.png
```

---

# Backend

Tecnologías:

* Node.js
* Express.js
* TypeScript
* Prisma ORM
* PostgreSQL
* Supabase

---

# Estructura Backend

```text
backend/

├── src/
│
│   ├── config/
│   │
│   ├── modules/
│   │
│   │   ├── auth/
│   │   ├── users/
│   │   ├── professionals/
│   │   ├── services/
│   │   ├── catalog/
│   │   ├── availability/
│   │   ├── appointments/
│   │   ├── reviews/
│   │   ├── notifications/
│   │   ├── subscriptions/
│   │   ├── payments/
│   │   ├── admin/
│   │   └── audit/
│   │
│   ├── middleware/
│   ├── database/
│   ├── shared/
│   ├── utils/
│   └── types/
│
├── prisma/
│
├── tests/
│
├── package.json
│
└── tsconfig.json
```

---

# Regla Obligatoria

Toda interfaz React debe vivir dentro de:

```text
frontend/
```

Todo API, seguridad y base de datos debe vivir dentro de:

```text
backend/
```

Nunca mezclar responsabilidades.

---

# Monorepo

BeautyFlow utilizará arquitectura Monorepo.

Beneficios:

* Compartir tipos.
* Versionado unificado.
* CI/CD simplificado.
* Mejor mantenimiento.

---

# Preparado para Futuro

Escalable a:

* Docker
* Redis
* Microservicios
* Socket.io
* IA
