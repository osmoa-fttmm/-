# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

OSM会员小程序管理平台 (OSM Member Mini Program Admin Platform) — a Vue 2 enterprise admin dashboard for managing the 欧诗漫珍粉造福社 mini-program. Built on top of [vue-element-admin](https://github.com/PanJiaChen/vue-element-admin) v4.2.1.

**Tech stack:** Vue 2.6.10, Element UI 2.12.0, Vuex 3, Vue Router 3, Webpack 4, Dart Sass, Axios

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server on port 9527
npm run build:prod   # Production build → dist/
npm run build:stage  # Staging build
npm run lint         # ESLint (JS + Vue files)
npm run test:unit    # Jest unit tests
npm run test:ci      # Lint + unit tests
npm run new          # Plop generator for new views/components
```

**Requires:** Node.js >= 14 (supports v14, v16, v18, v20). Uses `--openssl-legacy-provider` for Node 17+ compatibility.

## Architecture

### Dual Backend API Layer

The app talks to **two separate backends**:

1. **Java backend** (primary) — base URL in `src/settings.js` → `baseUrl`
   - API wrapper: `src/api/subapiCommon.js` → exports request helpers
   - Endpoint definitions: `src/api/subapi.js`, `src/api/subapi_w.js`
   - Auth header: `Authorization: Bearer {token}`
   - Token cookie key: `Admin-Token`

2. **PHP backend** (Mrzz platform) — base URL in `src/settings.js` → `mrzzUrl`
   - API wrapper: `src/api/mrzzapiCommon.js`
   - Endpoint definitions: `src/api/mrzzapi.js`
   - Token cookie key: `Mrzz-Token`

Both use axios. Token management in `src/utils/auth.js`, request interceptors in `src/utils/request.js`.

### Routing — Modular + Role-Based

- **Constant routes** (no auth): login, 404, 401 — defined in `src/router/index.js`
- **Async routes** (role-gated): 26+ feature modules in `src/router/xtmodules/` — each file exports a route tree with `meta.roles` arrays
- Routes are dynamically added via `router.addRoutes()` after login based on user roles
- Route guard logic: `src/permission.js`
- Helper: `makeSubPage()` in `src/router/tool.js` for generating sub-page routes

### Webpack Aliases

| Alias | Path |
|-------|------|
| `@`   | `src/` |
| `_v`  | `src/xtviews/` |
| `_c`  | `src/xtcomponents/` |

### Directory Conventions

- `src/xtviews/` — All business pages (organized by module: `activityManage/`, `userManage/`, `bannerManage/`, `train/`, `payMall/`, etc.)
- `src/xtcomponents/` — Custom project-specific components (`XtTablePage`, `XtSearch`, `DrawDialog`, etc.)
- `src/components/` — Base vue-element-admin components (do not modify unless necessary)
- `src/views/` — Base template views (login page)

### State Management (Vuex)

Modules auto-loaded from `src/store/modules/` via `require.context()`. Key modules:
- `user.js` — login, token, roles, user info
- `permission.js` — `filterAsyncRoutes()` generates accessible routes from roles
- `app.js` — sidebar toggle, device type
- `mrzzuser.js` — PHP backend user info

### Permission System (3 levels)

1. **Route-level:** `meta.roles` on each route definition
2. **Component-level:** `src/utils/permission.js`
3. **Button-level:** `src/utils/button-permission.js`

## Code Style

ESLint config in `.eslintrc.js` — extends `plugin:vue/recommended` + `eslint:recommended`.

Key rules:
- **2-space indent**, single quotes, no semicolons, no trailing commas
- `camelcase` is OFF (snake_case allowed)
- Vue: max 10 attributes on single line, 1 per line on multiline
- `no-console` is OFF
- `prefer-const` enforced
- Pre-commit hook via husky + lint-staged runs on staged `.js`/`.vue` files

## Key Custom Components

- **XtTablePage** (`src/xtcomponents/XtTablePage/`) — Primary data table with built-in search, pagination, column config, date/number range filters, cascader support
- **DrawDialog** (`src/xtcomponents/DrawDialog/`) — Standard modal dialog for CRUD forms

## Environment Config

- `.env.development` — UAT dev backend URL
- `.env.production` — Production backend URL
- `.env.staging` — Staging environment
- `src/settings.js` — Runtime config (title, feature flags, backend URLs)

## Deployment

Production build outputs to `dist/`. Deploy targets:
- `/data/www/admin` — production
- `/data/www/admin-uat-dev` — UAT/test

## SCSS Deep Selectors

Use `::v-deep` (not `/deep/` or `>>>`) for scoped style overrides of Element UI components.
