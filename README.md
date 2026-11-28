# Prashnify — Complete Frontend Application

Complete 48-page React + Vite frontend for **Prashnify**, an EdTech examination preparation, All-India Test Series, and Mentorship platform built according to `Prashnify_Page_Build_Order.pdf`.

## Tech Stack
- React 18 (JavaScript — no TypeScript)
- Vite 5
- React Router DOM v6
- Plain CSS (`variables.css`, `global.css`, `components.css`) — no Tailwind CSS
- Lucide React icons
- Recharts charts
- SheetJS (`xlsx`) for Excel/CSV question uploads
- React Context API + LocalStorage persistence — no Redux

## Quick Start
```bash
npm install
npm run dev
```

Build for production:
```bash
npm run build
npm run preview
```

## Application Portals
- **Public / Onboarding**: `/`, `/login`, `/onboarding`, `/pricing`, `/checkout`, `/choose-exam`
- **Student App**: `/dashboard`, `/create-test`, `/subtopics`, `/practice-sets`, `/exam-instructions`, `/exam`, `/test-series`, `/series-result`, `/mentorship`, `/mentor-booking`, `/request-status`, `/mentorship-payment`, `/profile`, `/settings`, `/notifications`, `/blogs`, `/refer-earn`, `/campus-ambassador`, `/performance`, `/weak-topics`, `/test-history`, `/pyqs`, `/saved-questions`, `/recommendations`, `/leaderboard`
- **Mentor Portal**: `/mentor/dashboard`
- **Admin Panel**: `/admin/dashboard`, `/admin/questions`, `/admin/upload`, `/admin/practice-sets`, `/admin/test-series`, `/admin/blogs`, `/admin/students`, `/admin/mentors`, `/admin/payouts`, `/admin/support`, `/admin/settings`
- **Support & Reference**: `/help`, `/contact`, `/legal`, `/404`, `/states`

## Key Backend Integration Points (Future Node.js / Express / MongoDB)
- `src/context/AppContext.jsx` — Central state store ready to replace LocalStorage hooks with REST API calls
- `src/utils/examUtils.js` — MCQ (+1/-0.25), MSQ (+2/0), NAT (+2/0) scoring logic
- `src/utils/uploadValidator.js` — 18-column CSV/Excel schema validation
- `src/data/mockData.js` & `src/data/mockQuestions.js` — Seed data shapes matching future MongoDB collections
