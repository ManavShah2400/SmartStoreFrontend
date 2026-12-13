# SmartStore Frontend

SmartStore is a web dashboard for small shop owners and their staff. It covers the day-to-day running of a store in one place:

- **Dashboard** with a monthly overview of sales and expenses
- **Inventory** management (owners only)
- **Staff scheduling** on a calendar, plus **tasks** assigned to staff
- **Customers** list
- **Sales & profit** and **expenses** tracking
- **Invoice upload** and a price checker that matches invoice items to inventory
- **Store settings** and user profiles
- Sign up, log in (with store selection), and password reset

Built with React 19 (Create React App), React Router 7, MUI date pickers, React Big Calendar, Recharts and React Toastify.

## Getting started

You need Node.js 18 or newer.

```bash
npm install
npm start
```

The app opens at http://localhost:3000.

### Backend

The frontend talks to the SmartStore API at `http://localhost:4000`, set as `baseUrl` in `src/Component/Common/utils.js`. Run the backend (the `smartStorePostgreSQL` service listens on port 4000 by default) before using the app, and change `baseUrl` when pointing at a deployed API.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Runs the dev server with hot reload |
| `npm test` | Runs the test suite in watch mode (`CI=true npm test` runs it once) |
| `npm run build` | Builds a production bundle into `build/` |

## Access control

Every page except login, sign up, forgot password and reset password is wrapped in `RequireAuth` (`src/Component/isAuthorized.js`). It reads the JWT from `localStorage`, sends signed-out or expired sessions to `/login`, and blocks pages that need the `Owner` role (inventory, store settings, store setup) for other users.

## Tests

`src/App.test.js` holds smoke tests: the login page renders, and protected pages such as the dashboard and customers redirect signed-out visitors to the login page. The `jest` block in `package.json` and the polyfill in `src/setupTests.js` let Create React App's Jest run React Router 7 and date-fns 4.

## Deployment

`npm run build` produces a static site. `public/_redirects` sends every path to `index.html` so client-side routes work on Netlify-style hosts.

## Project layout

```
src/
  App.js                 routes
  Component/
    Common/              navbar, sidebar, shared helpers (utils.js)
    Login/ SignUp/ Forgot/
    Dashboard/ Inventory/ Schedule/ Task/ Customer/
    SalesAndProfit/ Expense/ File Upload/ Profile/
    isAuthorized.js      route guard
```
