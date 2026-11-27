# Health Report Intelligence — UI Build Plan

A clean, colorful, modern and responsive frontend for the AI Health Report
Intelligence app. Built with **Next.js 16 (App Router)**, **TypeScript**,
**Tailwind CSS v4**, and **lucide-react** icons.

> Note: the installed stack is Next.js 16.2.9 / React 19 / Tailwind v4
> (the project brief said Next 15 — the repo is actually on 16, so this plan
> follows the installed versions).

## Design language

- **Background:** white, with soft blue → green medical gradients for accents.
- **Primary colors:** blue (`blue-600`) and green/emerald (`emerald-600`).
- **Cards:** white, `rounded-2xl`, subtle border + soft shadow, hover lift.
- **Typography:** Geist font, clear hierarchy, generous spacing.
- **Motion:** minimal — hover states and `transition` only. No 3D / heavy anim.
- **Icons:** lucide-react, used sparingly for meaning, not decoration.
- **Responsive:** mobile-first; grids collapse to single column on small screens.

### Status color coding (dashboard)

| Status   | Meaning         | Color            |
| -------- | --------------- | ---------------- |
| normal   | Normal          | Green / emerald  |
| high/low | Out of range    | Red              |
| warning  | Borderline      | Yellow / amber   |
| unknown  | Not determined  | Gray             |

## Backend integration

Base URL from `NEXT_PUBLIC_API_URL` (`http://127.0.0.1:8000`).

| Purpose        | Method + Path      | Notes                                    |
| -------------- | ------------------ | ---------------------------------------- |
| Upload report  | `POST /upload-report` | multipart `file`; returns full analysis |
| Ask a question | `POST /ask-report` | JSON `{ report_id, question }`           |

**Important response shape** — the analysis object is nested. The upload
response looks like:

```
{
  status, message, report_id, history_id, filename,
  total_chunks, extracted_parameters_count, characters_extracted,
  health_summary: string[],           // "X is higher than normal"
  parameters: {                       // <- the AI analysis object
    patient_info: { name, age, gender, report_date },
    parameters: [ { parameter, value, unit, reference_range, status } ],
    abnormal_parameters: [...],
    ai_summary: string,
    recommendations: string[]
  }
}
```

The full upload response is saved to `localStorage["healthReport"]` after a
successful upload, then the app redirects to `/dashboard`, which reads and
renders it. `report_id` is also stored for the chat page.

## Pages & components

### Pages (`app/`)
- `page.tsx` — Home: navbar, hero, description, features grid, CTA, footer.
- `upload/page.tsx` — Upload: drag & drop card.
- `dashboard/page.tsx` — Dashboard: analysis cards (client, reads localStorage).
- `chat/page.tsx` — Chat: AI chat interface.

### Shared components (`components/`)
- `Navbar.tsx` — sticky top nav with logo + links.
- `Footer.tsx` — simple footer.
- `Button.tsx` — reusable button (primary / secondary / outline variants).
- `Loading.tsx` — spinner + optional label.
- `StatusBadge.tsx` — color-coded status pill (normal/high/low/warning).
- `UploadCard.tsx` — drag & drop, file select, upload, states, redirect.

### Dashboard cards (`components/`)
- `PatientInfoCard.tsx` — name / age / gender / date.
- `SummaryCard.tsx` — AI summary text.
- `HealthStats.tsx` — counts: total / normal / abnormal parameters.
- `AbnormalParameters.tsx` — list of out-of-range parameters.
- `RecommendationCard.tsx` — recommendation list.
- `ParameterTable.tsx` — full parameter table with status colors.

### Chat (`components/`)
- `ChatBox.tsx` — chat history, input, send, loading indicator.

## Build order

1. Design system — `globals.css`, `layout.tsx`.
2. Types — `types/report.ts`.
3. API service — `services/api.ts` (add `askReport`).
4. Shared components.
5. Home page.
6. Upload page + `UploadCard`.
7. Dashboard page + cards.
8. Chat page + `ChatBox`.
9. Typecheck / build verification.
