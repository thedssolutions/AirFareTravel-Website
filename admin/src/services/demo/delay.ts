/** Simulates network latency so loading states are visible in demo mode. */
export function demoDelay(ms = 150): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Copies seed data so edits stay in memory and do not mutate the seed constants. */
export function cloneSeed<T>(value: T): T {
  return structuredClone(value);
}
