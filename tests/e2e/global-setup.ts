import { request } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const BASE_URL = (
  process.env.PLAYWRIGHT_BASE_URL ||
  process.env.BETTER_AUTH_URL ||
  'http://localhost:3000'
).replace(/\/$/, '');
const TEST_EMAIL = process.env.TEST_EMAIL;
const TEST_PASSWORD = process.env.TEST_PASSWORD;
const TEST_ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL || 'admin@nutriscale.com';
const TEST_ADMIN_PASSWORD =
  process.env.TEST_ADMIN_PASSWORD || 'adminpassword123';
export const USER_AUTH_STATE_FILE = path.join(__dirname, '.auth', 'user.json');
export const ADMIN_AUTH_STATE_FILE = path.join(
  __dirname,
  '.auth',
  'admin.json',
);

type LoginStateOptions = {
  email: string;
  password: string;
  stateFile: string;
  role: 'user' | 'admin';
};

async function loginAndSaveState({
  email,
  password,
  stateFile,
  role,
}: LoginStateOptions) {
  const context = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: { Origin: BASE_URL },
  });

  try {
    const login = await context.post('/api/auth/sign-in/email', {
      data: { email, password },
    });
    if (!login.ok()) {
      throw new Error(`Sign-in returned HTTP ${login.status()}`);
    }

    const response = await context.get('/api/auth/get-session');
    const session = await response.json();
    const isAdmin = session?.user?.role === 'admin';
    if (!response.ok() || !session?.user || isAdmin !== (role === 'admin')) {
      throw new Error(`The authenticated session must have the ${role} role.`);
    }

    await context.storageState({ path: stateFile });
  } catch (error) {
    throw new Error(
      `Failed to create ${role} E2E storageState. Check the credentials and seeded database. ${error instanceof Error ? error.message : String(error)}`,
    );
  } finally {
    await context.dispose();
  }
}

export default async function globalSetup() {
  fs.mkdirSync(path.dirname(USER_AUTH_STATE_FILE), { recursive: true });

  if (!TEST_EMAIL || !TEST_PASSWORD) {
    throw new Error(
      'TEST_EMAIL and TEST_PASSWORD must be set in .env, .env.local, or .env.test for authenticated E2E tests.',
    );
  }

  await loginAndSaveState({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    stateFile: USER_AUTH_STATE_FILE,
    role: 'user',
  });

  await loginAndSaveState({
    email: TEST_ADMIN_EMAIL,
    password: TEST_ADMIN_PASSWORD,
    stateFile: ADMIN_AUTH_STATE_FILE,
    role: 'admin',
  });
}
