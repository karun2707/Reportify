# Reportify

Academic performance tracking app for students, teachers and admins. Built with React Native (Expo Router) and backed by an Express + MongoDB API with Socket.IO for live updates.

_Last reviewed: December 2026. This file is the single source of project documentation; older notes were removed in the December 2026 cleanup._

---

## Roles

| Role | What they can do |
|---|---|
| **Student** | Dashboard, courses and enrolment, grades and GPA, assignments, attendance, analytics (PDF export), messages, schedule, resources, settings |
| **Teacher** | Dashboard, courses (create, roster), gradebook, assignments, attendance, analytics and enhanced analytics, Excel grade upload, individual and group messaging, user management, notification, offline and accessibility settings |
| **Admin** | Dashboard, user management (create/edit), courses, analytics, reports (PDF), audit logs, system monitor, plus system-configuration style screens |

## Tech stack

- **App:** Expo SDK 54, React Native 0.81, React 19, Expo Router 6 (file-based routing), i18next (en / es / fr), react-native-gifted-charts, expo-print (PDF), xlsx (Excel import), socket.io-client, AsyncStorage + NetInfo (offline cache/sync)
- **API:** Node.js, Express 4, Mongoose 7, Socket.IO 4, JWT + optional TOTP 2FA with backup codes, express-rate-limit, Nodemailer
- **Tests:** Jest 30 + Supertest + mongodb-memory-server

## Project layout

```
app/                    Expo Router screens (every file under app/ is a route)
  index.js              Login screen
  forgot-password.js
  _layout.js            Root layout (Auth + Data providers, i18n)
  (student)/ (teacher)/ (admin)/   Role portals, each with its own _layout.js
  context/              AuthContext, DataContext (thin wrapper over app/data)
  data/                 createDataLayer.js (framework-agnostic data access), mockData.js
  domain/               Pure business logic (gpa.js)
  services/             apiService, socketService, cacheService, offlineSyncService,
                        notificationService, pdfService, i18n, validation, error, etc.
  hooks/  components/   useAccessibility, LanguageSelector
components/             Shared UI: ThemedText, ThemedView, layout/PageHeader
constants/Colors.js     Colour palette
locales/                Translation JSON (en, es, fr)
backend/
  server.js             Express + Socket.IO entry point
  routes/               Wiring only (one file per resource)
  controllers/          HTTP handling, activity logging, socket emits, token issuance
  services/             Business logic (no req/res)
  repositories/         All database queries
  models/               Mongoose schemas: User, Course, Performance, Message,
                        Announcement, Notification, Analytics
  events/               Centralised Socket.IO emitters
  middleware/           asyncHandler, errorHandler, request logger
  utils/                HttpError, tokenService, securityService (2FA), emailService, db
  seed.js               Sample data
  __tests__/            API characterization tests
__tests__/              Frontend tests (see "Tests" for which ones run)
android/                Generated native project (gitignored, created by `expo run:android`)
```

## Running locally

**Prerequisites:** Node.js 18+ and npm. MongoDB is optional, because development mode uses an in-memory database.

1. **Install dependencies**
   ```bash
   npm install
   cd backend && npm install
   ```

2. **Create env files** from the templates:
   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```
   Set `EXPO_PUBLIC_API_BASE_URL` in `.env` to your computer's LAN IP (for example `http://192.168.1.7:5004/api`) so a phone running Expo Go can reach the API. On the same machine, `http://localhost:5004/api` works for web; the Android emulator uses `http://10.0.2.2:5004/api`. The app also tries these fallbacks automatically (`app/services/apiService.js`).

3. **Start the backend** (port 5004):
   ```bash
   cd backend
   npm start
   ```
   With `NODE_ENV=development` (the template default), the server starts an in-memory MongoDB and seeds it on every start, so data resets on restart. Any other value connects to `MONGODB_URI`. Health check: `GET /api/health`.

4. **Start the app**
   ```bash
   npx expo start        # then press w (web), a (Android) or scan the QR code with Expo Go
   ```

To start both at once, run `node start-all.js`. Note that `node start-backend.js` runs the server from the repo root, so it reads the **root** `.env` (no `NODE_ENV`) and expects a real MongoDB.

### Seeded accounts (development)

The login screen signs in through the API. The Student / Teacher / Admin buttons are one-tap logins with these accounts. The token is held in memory, so reloading the app logs you out.

| Role | Email | Password |
|---|---|---|
| Student | john.student@example.com | password123 |
| Teacher | jane.teacher@example.com | password123 |
| Teacher | robert.math@example.com | password123 |
| Admin | admin@example.com | password123 |

## API overview

All routes are under `/api`. Apart from `GET /health` and `POST /auth/register | login | verify-2fa`, every route requires `Authorization: Bearer <token>` (the JWT returned by login).

| Prefix | Purpose |
|---|---|
| `/auth` | register, login, 2FA (verify / enable / confirm / disable), new backup codes |
| `/users` | CRUD, list students / teachers |
| `/courses` | CRUD, per-user courses, roster add/remove |
| `/performances` | grades per student / course |
| `/announcements`, `/messages`, `/notifications` | communication |
| `/analytics` | per-user, per-course and institution analytics |
| `/data` | Frontend-facing aggregate endpoints used by the data layer (users, courses, performances, GPA, messages, group messages, notifications, analytics) |

**Role rules** (`backend/middleware/auth.js`):
- Any logged-in user can read everything and use messages and notifications.
- Teachers and admins only: creating, editing and deleting courses, course rosters, grades (`/performances`, `/data/performances`), announcements and analytics records.
- Admins only: `DELETE /users/:id`, `GET /analytics/institution`.
- Owner or admin: `PUT /users/:id` (students use this to enrol) and 2FA management (`enable-2fa`, `confirm-2fa`, `disable-2fa`, `new-backup-codes`, matched on the `email` in the body).

Denied requests return `401` (missing, invalid or expired token, or a user that no longer exists) or `403` (wrong role), with a `{ message }` body.

Socket.IO events: `join_room`, `send_message` / `receive_message`, and `course_update`, `grade_update`, `performance_update`, `attendance_update` broadcasts.

## Tests

```bash
npx jest backend/__tests__ __tests__/dataLayer.test.js
```
This runs the backend route tests (sent as a test admin via `backend/__tests__/helpers/auth.js`), the access-control tests (`authMiddleware.test.js`) and the frontend data-layer tests. They are all plain Node tests.

The other suites in `__tests__/` (DataContext, cacheService, i18n, errorService, notificationService, offlineSyncService, enhancedAnalyticsService, validationService, auth) import React Native code and **do not currently run**: the Jest config has no React Native transform. Getting them running needs `jest-expo` and React Native Testing Library, which conflict with Jest 30 and React 19, so that has been deferred.

Lint: `npm run lint`.

## Current status

**Done**
- Backend refactored into layers (routes → controllers → services → repositories → models), with characterization tests covering every route group.
- 2FA bugs fixed: the confirm-2fa token check, and backup codes being stored hashed but compared as plain text.
- `DataContext` reduced from about 1,200 lines to a thin wrapper over a dependency-injected data layer (`app/data`, `app/domain`).
- JWT authentication and role guards on every API route; the login screen uses the real API instead of hardcoded demo users.
- December 2026 cleanup: removed 55 outdated docs, unused modules, unreachable screens, one-off network debug scripts and unused dependencies. Fixed navigation links that pointed at screens that don't exist. Stopped tracking `.env` files.

**What's real vs. demo.** Screens that read live API data: student dashboard, courses, enrol, grades, assignments, analytics and messages; teacher dashboard, courses, create course, gradebook, assignments, attendance, analytics, enhanced analytics, Excel upload, messages and group messaging, user management and user details; admin dashboard, users, courses, analytics, reports, audit logs and system monitor. The remaining screens (for example wellness, scholarship, library, career services, video conference, discussion forum, financial reports, migration tools, third-party sync, curriculum planner and rubrics) are UI prototypes with sample data defined inside the screen.

**Known gaps**
- Guards check roles, not ownership of related records. For example, any logged-in user can read any other user's grades or messages, and any teacher can grade any course.
- `POST /auth/register` is public and accepts any `role`, including `admin`.
- Socket.IO connections are not authenticated.
- The app has no 2FA screen; accounts with 2FA enabled can't log in from the app yet.
- Teachers see a delete button in user details, but deleting users is admin-only, so it now fails with "Access denied".
- When a token expires, API calls fail and screens quietly fall back to mock data instead of returning to the login screen.
- The admin dashboard's Gradebook, Assignments and Attendance shortcuts open **Reports**, and Messages opens **Notifications**, because the admin portal has no dedicated screens for those.
- `apiService.js` and `server.js` still contain a hardcoded LAN IP (`192.168.1.7`) as a fallback and in a log line.
- In-memory mode loses all data on restart.

**Next steps**
1. Restrict self-registration roles and add ownership checks (students see only their own grades and messages, teachers only their own courses).
2. Refactor the student dashboard using the data-layer pattern, then apply the same pattern to the other live screens.
3. Decide which prototype screens to wire to real data and which to drop.
4. Set up `jest-expo` so the React Native test suites can run.
