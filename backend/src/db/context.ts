import { AsyncLocalStorage } from 'async_hooks';

export type DatabaseContext = {
  userId?: string;
  role?: string;
  system?: boolean;
};

const storage = new AsyncLocalStorage<DatabaseContext>();

export function runWithDbContext<T>(context: DatabaseContext, callback: () => T): T {
  return storage.run({ ...context }, callback);
}

export function getDbContext(): DatabaseContext {
  return storage.getStore() || {};
}

export function updateDbContext(patch: Partial<DatabaseContext>): void {
  const current = storage.getStore();
  if (current) Object.assign(current, patch);
}
