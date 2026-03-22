# Expense Tracker

A React Native expense tracker built with Expo and TypeScript.

## Backend-connected mode

The app now supports async backend sync for:

- users/accounts/session
- transactions
- Cash Flow / Trends / Goals items

### Start backend

1. Install backend dependencies:
	- `cd backend && npm install`
2. Start backend API:
	- `npm run backend:start`

Backend runs on `http://localhost:4000` by default.

### Configure app API URL

Create a `.env` in the project root:

- `EXPO_PUBLIC_API_BASE_URL=http://localhost:4000`

If testing on a physical device, use your machine LAN IP instead of `localhost`.

## Features

- Add income and expense transactions
- Monthly summary cards for income, expenses, balance, and savings rate
- Visual cash-flow chart across recent months
- Expense category breakdown for the selected month
- Recent activity list with sample seed data

## Run locally

1. Install dependencies with `npm install`
2. Start the app with `npm run start`
3. Open the Expo Go app or an iOS simulator to preview

## Scripts

- `npm run start`
- `npm run android`
- `npm run ios`
- `npm run web`
- `npm run typecheck`

## Notes

- The app starts with sample transactions so charts and summaries are visible immediately.
- Enter transaction dates in `YYYY-MM-DD` format.
