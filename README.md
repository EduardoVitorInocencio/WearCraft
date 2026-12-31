# WearCraft

> **Imagine. Design. Wear.**  
> *An interactive, AI-powered 3D apparel customization studio built for creators, brands, and everyday users — no 3D modeling or fashion CAD experience required.*

[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%7C%20TypeScript%20%7C%20Tailwind%20v4-153D32)](#tech-stack--architecture)
[![3D Engine](https://img.shields.io/badge/3D%20Engine-Three.js%20%7C%20R3F%20%7C%20Drei-B96C52)](#whats-being-built-mvp-capabilities)
[![Backend](https://img.shields.io/badge/Backend-Python%20%7C%20FastAPI%20%7C%20LangGraph-1C1C19)](#tech-stack--architecture)
[![i18n](https://img.shields.io/badge/Locales-pt--BR%20%7C%20en-28774F)](#whats-being-built-mvp-capabilities)
[![Accessibility](https://img.shields.io/badge/Accessibility-WCAG%202.2%20AA%20Target-153D32)](#whats-being-built-mvp-capabilities)

---

## Why WearCraft?

Designing custom apparel usually forces a tradeoff between flat 2D mockups that hide fabric realism and complex 3D CAD tools built only for specialists. **WearCraft** bridges that gap by combining a **real-time WebGL 3D garment studio** with a **human-in-the-loop AI design assistant**.

Users can inspect a 3D T-shirt from every angle, customize individual garment regions with precision colors, realistic fabrics, textures, prints, and repeating patterns, or simply describe what they envision in natural language — previewing every AI suggestion before confirming a single change.

---

## What's Being Built (MVP Capabilities)

| Pillar | Capabilities |
| --- | --- |
| **Interactive 3D Studio** | Real-time Three.js viewport with a licensed 3D T-shirt (`t_shirt.glb`), smooth CAD-inspired navigation (Pan, `F4` + drag Orbit, zoom-to-cursor, `F` perspective reset, Front/Back presets), 4 studio lighting presets, contact shadows, mobile-adaptive DPR/shadow guardrails, and graceful loading/error/unsupported-WebGL states. |
| **Manual Garment Customization** | Stable region targeting (`body`, `collar`, `sleeves`) with direct 3D click selection; base and per-region HEX/RGB colors; predefined PBR fabrics (**Cotton**, **Ribbed knit**, **Piqué**); fine-tuned PBR controls; physical textures; localized front/back uploaded prints (decals); and repeating surface patterns — all independently editable. |
| **Human-in-the-Loop AI Co-Designer** | Conversational design assistant powered by structured, validated `DesignAction` contracts and generative print/pattern artwork. The AI can only propose capabilities that are already implemented, tested, and approved — always rendered as a live preview requiring explicit human confirmation. |
| **Design Lifecycle & Export** | Full undo/redo history, unsaved-change protection, local browser drafts (IndexedDB) transitioning to authenticated user-owned projects, My Designs gallery, and **PNG**, versioned **JSON**, and reconstructible **ZIP** exports. |
| **Inclusive, Responsive Experience** | Light and Dark themes engineered to never distort garment colors, full bilingual UI (**Portuguese `pt-BR`** and **English `en`**), and responsive desktop, tablet, and mobile layouts targeting **WCAG 2.2 AA**. |

---

## Tech Stack & Architecture

WearCraft follows **Spec-Driven, Contract-First, Frontend-First** engineering so the entire user experience and 3D customization engine are validated end-to-end before backend integration.

```mermaid
flowchart LR
  UI["React 19 + Tailwind v4 + Radix UI"] --> Store["Zustand Design Store & Action Executor"]
  Store --> Facade["Narrow 3D Rendering Facade (Three.js / R3F / Drei)"]
  UI --> Client["Typed OpenAPI 3.1 Client"]
  Client -->|Dev Mock Mode| MSW["MSW v2 + IndexedDB Local Drafts"]
  Client -->|Real API Mode| API["FastAPI Modular Monolith (DDD / Clean Architecture)"]
  API --> DB["PostgreSQL + Local Asset Storage"]
  API --> AI["LangChain + LangGraph Orchestrator + Image Gen"]
```

- **Frontend (`frontend/`):** React 19, TypeScript (strict mode), Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Radix UI primitives, Zustand, Three.js / React Three Fiber / Drei, `i18next`, MSW v2, IndexedDB, Vitest + React Testing Library.
- **Contracts (`contracts/`):** OpenAPI 3.1 specification (`contracts/openapi.yaml`) with discriminated `DesignAction` unions, JSON Schema 2020-12 definitions, and canonical valid/invalid examples.
- **Backend (`backend/` — planned after P09 frontend validation):** Python / FastAPI modular monolith with pragmatic DDD, Clean Architecture, opaque HttpOnly session auth, PostgreSQL persistence, LangChain structured interpretation, LangGraph human-confirmation workflows, and generative imagery.

---

## Delivery Progress & Roadmap

WearCraft is built incrementally in human-validated phases (full tracker in [tasks/ROADMAP.md](tasks/ROADMAP.md)):

| Phase | Milestone | Status |
| --- | --- | --- |
| **P00** | Project Foundation, Specifications & 18 ADRs | `DONE` |
| **P01** | OpenAPI 3.1 Contracts, Typed Client, MSW & IndexedDB Architecture | `DONE` |
| **P02** | Frontend Setup, Tailwind v4, Radix UI, i18n & Quality Tooling | `DONE` |
| **P03** | Figma Token Audit, Design System & `/dev/components` Playground | `DONE` |
| **P04** | Reusable UI Primitives & WearCraft Domain Components | `DONE` |
| **P05** | Responsive Studio Shell, Navigation, History, Save & Mock Preferences | `DONE` |
| **P06** | Real-Time 3D Rendering Engine, Camera, Lighting, Disposal & Mobile Guardrails | `DONE` |
| **P07** | **Garment Customization Engine & Design Actions** (`P07-T001`–`T003` DONE; PBR properties, Textures, Prints, Patterns, Action Executor & Validation next) | `IN_PROGRESS` |
| **P08** | Mock AI Assistant, Local Persistence, My Designs Gallery & PNG/JSON/ZIP Export | `TODO` |
| **P09** | Complete Mocked Frontend Integration, Accessibility & Performance Gate | `TODO` |
| **P10–P16** | FastAPI Backend Foundation, Auth, Domain/DB, REST API, LangChain, LangGraph & Image Gen | `TODO` |
| **P17–P18** | Full-Stack Integration, E2E Quality, Docker Compose & Deployment Runbook | `TODO` |

---

## Quick Start (Frontend)

### Prerequisites
- **Node.js 20+** and **npm 10+**

### Run Locally
```bash
# Install frontend dependencies
npm --prefix frontend install

# Start the development server
npm --prefix frontend run dev
```

Open the application in your browser:
- **`/studio`** — Interactive 3D T-Shirt Customization Studio
- **`/preferences`** — Theme (Light/Dark), Language (`pt-BR`/`en`), and simulated account settings
- **`/dev/components`** — Development-only Component Playground (automatically excluded from production builds)

### Quality & Verification Commands
```bash
npm --prefix frontend run lint            # ESLint
npm --prefix frontend run format:check    # Prettier
npm --prefix frontend run typecheck       # TypeScript strict check
npm --prefix frontend run test            # Vitest unit & integration suites
npm --prefix frontend run test:contracts  # OpenAPI, JSON Schema, token & boundary suites
npm --prefix frontend run build           # Production typecheck + Vite bundle
```

---

## Project Governance & Documentation

- **Master Specification:** [SPEC.md](SPEC.md)
- **Visual Authority:** [Official WearCraft Figma](https://www.figma.com/design/sVORBVqngWbcoMSmAMQgQO/WearCraft?node-id=0-1)
- **Architecture Views & Repo Structure:** [docs/architecture/README.md](docs/architecture/README.md) · [REPOSITORY_STRUCTURE.md](docs/architecture/REPOSITORY_STRUCTURE.md)
- **Architecture Decision Records (18 ADRs):** [docs/adr/README.md](docs/adr/README.md)
- **API Contracts & Examples:** [contracts/openapi.yaml](contracts/openapi.yaml)
- **Roadmap & Traceability:** [tasks/ROADMAP.md](tasks/ROADMAP.md) · [specs/TRACEABILITY_MATRIX.md](specs/TRACEABILITY_MATRIX.md)
- **Contributor & Agent Rules:** [AGENTS.md](AGENTS.md) · [frontend/AGENTS.md](frontend/AGENTS.md) · [backend/AGENTS.md](backend/AGENTS.md)

### 3D Asset Attribution
The MVP T-shirt 3D model (`frontend/public/models/t_shirt.glb`) is used under **CC-BY-4.0** with full attribution recorded in [frontend/public/models/CREDITS.md](frontend/public/models/CREDITS.md) and [design/references/T_SHIRT_MODEL.md](design/references/T_SHIRT_MODEL.md).
