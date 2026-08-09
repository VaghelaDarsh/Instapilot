# InstaPilot AI — Project Context

## What this product is
InstaPilot AI is a SaaS platform that lets marketing teams generate Instagram content
with AI (posts, reels, carousels, stories) and automatically schedule/publish it.
Target user: social media managers and small marketing teams running multiple
Instagram Business/Creator accounts. Premium B2B SaaS feel — comparable in polish to
Linear, Notion, or Stripe Dashboard. Dark mode by default.

## Pages/features to build (in priority order)
1. **Auth** — Login, Signup (email/password + Google OAuth), forgot password.
2. **Dashboard** — overview stats (connected accounts, posts generated/published, AI
   credits remaining, follower growth, engagement, reach, likes), performance charts,
   recent activity feed, upcoming scheduled posts, quick-action shortcuts, latest
   AI-generated posts grid.
3. **Instagram Pages** — cards for each connected IG account (avatar, handle,
   followers/following/posts, business/creator type, connected status, auto-posting
   toggle, manage/analytics/disconnect actions), "connect new account" flow.
4. **AI Content Studio** — form to generate content: content type (post/reel/
   story/carousel), free-text prompt, audience, tone, language, creativity slider,
   image style. Output: generated image/video, caption, hashtags, CTA. Actions:
   regenerate, edit, schedule, save draft, publish now.
5. **Automation** — recurring rules ("every Monday 9am, generate fitness reel,
   auto-publish"). List of automations with enable/disable toggle, create/edit/delete.
6. **Calendar** — month view of scheduled content by type (post/reel/story/carousel),
   drag to reschedule, side panel for today's schedule / upcoming / missed posts.
7. **Media Library** — all generated/uploaded assets, organized into folders
   (Generated Images, Videos, Reels, Drafts, Published), search/filter, upload.
8. **Analytics** — followers growth, engagement, reach, profile visits, shares,
   comments, likes over time; best posting times; top performing posts; audience
   demographics (countries, cities, age, gender).
9. **AI Settings** — API keys for the text/image/video generation providers,
   default prompt & brand voice, default language/caption length/creativity/image
   style.
10. **Instagram Settings** — default posting time, auto-publish, auto-reply,
    auto-story, auto-hashtags, timezone, watermark, content-approval requirement,
    notification preferences.
11. **Team** — invite members, roles (Owner/Admin/Editor/Viewer), permissions,
    remove members.
12. **Billing** — current plan, usage against plan limits (AI credits, connected
    accounts, seats, storage), upgrade plan, invoice history.
13. **Notifications** — timeline of AI generations, publishes, Instagram errors,
    expired tokens, automation failures, successes.
14. **Profile** — personal details, company, subscription summary, security
    (password, 2FA), API usage.

Build in roughly this order — later phases in this guide depend on models/APIs
introduced by earlier ones.

## Stack
- Frontend: React 18 + Vite, React Router v6, Zustand for state, Axios for API calls, plain CSS Modules (no Tailwind/Bootstrap).
- Backend: Node.js + Express, MongoDB + Mongoose.
- Auth: JWT (access + refresh token), bcrypt for password hashing.
- Monorepo layout:
  /client   -> React app
  /server   -> Express API

## Conventions
- Backend: controller/service/model split. Routes in `server/routes`, logic in `server/controllers`, DB schemas in `server/models`, reusable logic in `server/services`.
- All API routes prefixed `/api/v1`.
- All protected routes use `authMiddleware` (verifies JWT, attaches `req.user`).
- Consistent API response shape: `{ success: boolean, data?: any, error?: string }`.
- Frontend: feature-folder structure under `client/src/features/<feature>/` (components, hooks, api.js).
- Use environment variables via `.env` (never hardcode secrets); provide `.env.example`.
- Write concise JSDoc comments on exported functions only, not every line.

## Domain model (matches the product)
Collections: User, Team, InstagramAccount, Post (type: post|reel|story|carousel), Automation, MediaAsset, Notification, Subscription/Invoice.

## Style
- Keep functions small and single-purpose.
- Prefer async/await with try/catch over .then chains.
- No placeholder TODOs left unresolved — implement fully or ask.

## Visual reference
A static HTML/CSS/JS mockup of the full product lives at `design/prototype.html`
in this repo. It is the source of truth for spacing, color palette, typography,
gradients, and component styling. Each screen is marked with
`<section class="page" data-page="NAME">` — e.g. `data-page="dashboard"`,
`data-page="studio"`, `data-page="calendar"`. When building any frontend page,
open the matching section in that file first and recreate its visual design
faithfully as CSS Modules (same color tokens, radii, spacing, hover states) —
don't ask the user to paste it, read it directly from the file.