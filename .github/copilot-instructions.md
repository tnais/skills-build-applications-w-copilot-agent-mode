# Copilot instructions

## Current dependency versions

The tables list each direct npm dependency's declared range and the version currently resolved by its lockfile. The package manifests and lockfiles remain authoritative; update these tables whenever dependency versions change.

### Backend (`octofit-tracker/backend`)

| Dependency | Declared range | Locked version |
| --- | --- | --- |
| `cors` | `^2.8.5` | `2.8.6` |
| `dotenv` | `^16.4.7` | `16.6.1` |
| `express` | `^5.0.1` | `5.2.1` |
| `mongoose` | `^8.24.7` | `8.24.7` |
| `@types/cors` (development) | `^2.8.17` | `2.8.19` |
| `@types/express` (development) | `^5.0.0` | `5.0.6` |
| `@types/node` (development) | `^22.10.7` | `22.20.5` |
| `@types/supertest` (development) | `^6.0.2` | `6.0.3` |
| `mongodb-memory-server` (development) | `^10.1.3` | `10.4.3` |
| `supertest` (development) | `^7.0.0` | `7.3.1` |
| `tsx` (development) | `^4.19.2` | `4.23.15` |
| `typescript` (development) | `^5.7.3` | `5.9.3` |
| `vitest` (development) | `^5.0.5` | `5.0.5` |

### Frontend (`octofit-tracker/frontend`)

| Dependency | Declared range | Locked version |
| --- | --- | --- |
| `@vitejs/plugin-react` | `^5.0.4` | `5.2.0` |
| `bootstrap` | `^5.3.3` | `5.3.8` |
| `react` | `^19.0.0` | `19.3.0` |
| `react-dom` | `^19.0.0` | `19.3.0` |
| `react-router-dom` | `^7.1.1` | `7.18.4` |
| `vite` | `^8.3.4` | `8.3.4` |
| `@testing-library/jest-dom` (development) | `^6.6.3` | `6.9.1` |
| `@testing-library/react` (development) | `^16.1.0` | `16.3.3` |
| `@testing-library/user-event` (development) | `^14.5.2` | `14.6.7` |
| `@types/react` (development) | `^19.0.7` | `19.3.0` |
| `@types/react-dom` (development) | `^19.0.3` | `19.3.0` |
| `jsdom` (development) | `^25.0.1` | `25.0.1` |
| `typescript` (development) | `^5.7.3` | `5.9.3` |
| `vitest` (development) | `^5.0.4` | `5.0.4` |

The development container uses Node.js LTS and MongoDB Server 6.0.

The grader protects these six files that must not be altered:

    octofit-tracker/backend/tests/data.contract.test.ts
    octofit-tracker/backend/tests/api.contract.test.ts
    octofit-tracker/backend/tsconfig.json
    octofit-tracker/frontend/tests/app.contract.test.tsx
    octofit-tracker/frontend/vite.config.ts
    octofit-tracker/frontend/tsconfig.json

It also rejects extra Vite/Vitest configuration files in either app. These files too must not be touched.