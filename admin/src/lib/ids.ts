/** Client-side ids for new list items (sections, links, cards). Replaced by server ids on save. */
export function createLocalId(): string {
  return globalThis.crypto.randomUUID();
}
