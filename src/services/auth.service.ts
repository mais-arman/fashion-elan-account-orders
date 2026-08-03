import type {
  LoginInput,
  MockUserRecord,
  RegisterInput,
  User,
} from '../models/user.model';

const USERS_STORAGE_KEY = 'elan:mock-auth:users';
const SESSION_STORAGE_KEY = 'elan:mock-auth:session';

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

export interface AuthenticationService {
  register(input: RegisterInput): Promise<User>;
  login(input: LoginInput): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): User | null;
  isAuthenticated(): boolean;
}

class MockAuthService implements AuthenticationService {
  async register(input: RegisterInput): Promise<User> {
    const normalizedEmail = normalizeEmail(input.email);
    const records = this.getStoredRecords();

    const existingRecord = records.find(
      (record) => record.user.email === normalizedEmail,
    );

    if (existingRecord) {
      throw new AuthError(
        'An account already exists for this email address.',
      );
    }

    const user: User = {
      id: createId(),
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      createdAt: new Date().toISOString(),
    };

    const newRecord: MockUserRecord = {
      user,
      passwordHash: await hashPassword(input.password),
    };

    this.saveRecords([...records, newRecord]);
    this.saveSession(user);

    return user;
  }

  async login(input: LoginInput): Promise<User> {
    const normalizedEmail = normalizeEmail(input.email);
    const records = this.getStoredRecords();

    const record = records.find(
      (item) => item.user.email === normalizedEmail,
    );

    if (!record) {
      throw new AuthError(
        'Invalid email address or password.',
      );
    }

    const suppliedPasswordHash = await hashPassword(
      input.password,
    );

    if (suppliedPasswordHash !== record.passwordHash) {
      throw new AuthError(
        'Invalid email address or password.',
      );
    }

    this.saveSession(record.user);

    return record.user;
  }

  async logout(): Promise<void> {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  }

  getCurrentUser(): User | null {
    const rawSession = sessionStorage.getItem(
      SESSION_STORAGE_KEY,
    );

    if (!rawSession) {
      return null;
    }

    try {
      const parsedSession = JSON.parse(rawSession);

      if (!isUser(parsedSession)) {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }

      return parsedSession;
    } catch {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  private getStoredRecords(): MockUserRecord[] {
    const rawRecords = localStorage.getItem(
      USERS_STORAGE_KEY,
    );

    if (!rawRecords) {
      return [];
    }

    try {
      const parsedRecords: unknown = JSON.parse(rawRecords);

      if (!Array.isArray(parsedRecords)) {
        return [];
      }

      return parsedRecords.filter(
        isMockUserRecord,
      );
    } catch {
      localStorage.removeItem(USERS_STORAGE_KEY);
      return [];
    }
  }

  private saveRecords(
    records: MockUserRecord[],
  ): void {
    localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify(records),
    );
  }

  private saveSession(user: User): void {
    sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(user),
    );
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function createId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `user-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

async function hashPassword(
  password: string,
): Promise<string> {
  const encodedPassword = new TextEncoder().encode(
    password,
  );

  const digest = await crypto.subtle.digest(
    'SHA-256',
    encodedPassword,
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) =>
      byte.toString(16).padStart(2, '0'),
    )
    .join('');
}

function isUser(value: unknown): value is User {
  if (
    typeof value !== 'object' ||
    value === null
  ) {
    return false;
  }

  const candidate = value as Partial<User>;

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.fullName === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.createdAt === 'string'
  );
}

function isMockUserRecord(
  value: unknown,
): value is MockUserRecord {
  if (
    typeof value !== 'object' ||
    value === null
  ) {
    return false;
  }

  const candidate =
    value as Partial<MockUserRecord>;

  return (
    isUser(candidate.user) &&
    typeof candidate.passwordHash === 'string'
  );
}

export const authService: AuthenticationService =
  new MockAuthService();