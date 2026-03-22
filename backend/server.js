const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_FILE = path.join(__dirname, 'data', 'state.json');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const defaultState = {
  users: [],
  accounts: [],
  transactions: [],
  focusItems: {
    cashFlowItems: [],
    trendsItems: [],
    goalsItems: [],
  },
  sessionUserId: null,
};

const readState = async () => {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(content);

    return {
      ...defaultState,
      ...parsed,
      focusItems: {
        ...defaultState.focusItems,
        ...(parsed.focusItems || {}),
      },
    };
  } catch {
    return defaultState;
  }
};

const writeState = async (state) => {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
};

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/state', async (_req, res) => {
  const state = await readState();
  res.json(state);
});

app.put('/api/state', async (req, res) => {
  const payload = req.body || {};

  const nextState = {
    users: Array.isArray(payload.users) ? payload.users : [],
    accounts: Array.isArray(payload.accounts) ? payload.accounts : [],
    transactions: Array.isArray(payload.transactions) ? payload.transactions : [],
    focusItems: {
      cashFlowItems: Array.isArray(payload.focusItems?.cashFlowItems) ? payload.focusItems.cashFlowItems : [],
      trendsItems: Array.isArray(payload.focusItems?.trendsItems) ? payload.focusItems.trendsItems : [],
      goalsItems: Array.isArray(payload.focusItems?.goalsItems) ? payload.focusItems.goalsItems : [],
    },
    sessionUserId: typeof payload.sessionUserId === 'string' || payload.sessionUserId === null
      ? payload.sessionUserId
      : null,
  };

  await writeState(nextState);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Expense tracker backend running at http://localhost:${PORT}`);
});
