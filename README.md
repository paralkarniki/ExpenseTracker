# Expense Tracker

## Project Overview

Expense Tracker is a mobile-first personal finance application built with React Native (Expo) and TypeScript. The project is designed to help users record income and expenses, monitor monthly financial performance, and review spending behavior through structured analytics.

The application includes account-based authentication, transaction management, fixed-versus-variable expense tracking, CSV export, and optional backend synchronization.

## Screenshots

### Authentication

![Login Screen](src/img/Screenshot%202026-03-22%20at%2001.17.17.png)

### Dashboard and Monthly Views

![Home Dashboard](src/img/Screenshot%202026-03-22%20at%2001.17.31.png)
![Monthly Summary](src/img/Screenshot%202026-03-22%20at%2001.17.48.png)

### Transactions

![Transactions Overview](src/img/Screenshot%202026-03-22%20at%2001.18.01.png)
![Fixed Expenses Table](src/img/Screenshot%202026-03-22%20at%2001.18.25.png)

### Analytics

![Analytics View](src/img/Screenshot%202026-03-22%20at%2001.18.41.png)
![Expense Analysis](src/img/Screenshot%202026-03-22%20at%2001.18.48.png)

### Account and Focus Items

![Account Overview](src/img/Screenshot%202026-03-22%20at%2001.19.05.png)
![Focus Items](src/img/Screenshot%202026-03-22%20at%2001.19.13.png)

## Core Capabilities

- User authentication (login, signup, signout)
- Account-linked transaction tracking
- Income and expense entry with category and date
- Fixed and variable expense classification
- Monthly summaries (income, expense, balance, savings rate)
- Visual analytics (monthly trends and category breakdown)
- Export of transaction data to CSV
- Configurable backend synchronization for persisted state

## Technical Stack

- React Native with Expo
- TypeScript
- AsyncStorage for local persistence
- Express.js backend service (optional)

## Data and Sync Model

The application supports two persistence layers:

1. **Local storage** (default): Uses AsyncStorage for users, accounts, session state, transactions, and focus items.
2. **Backend sync** (optional): Synchronizes application state to a REST API.

Backend synchronization covers:

- users, accounts, and session user id
- transactions
- focus items (Cash Flow, Trends, Goals)

## Local Development

1. Install dependencies:
	- `npm install`
2. Start the app:
	- `npm run start`
3. Run on platform:
	- `npm run android` or `npm run ios` or `npm run web`

## Optional Backend Setup

1. Install backend dependencies:
	- `cd backend && npm install`
2. Start backend API:
	- `npm run backend:start`

Default backend URL:

- `http://localhost:4000`

Set API base URL in root `.env` file:

- `EXPO_PUBLIC_API_BASE_URL=http://localhost:4000`

For physical devices, replace `localhost` with your machine’s LAN IP address.

## Available Scripts

- `npm run start`
- `npm run android`
- `npm run ios`
- `npm run web`
- `npm run typecheck`
- `npm run backend:start`
- `npm run backend:dev`

## Notes

- The project includes sample seed data for initial usability.
- Dates are expected in `YYYY-MM-DD` format where manual date input is used.
