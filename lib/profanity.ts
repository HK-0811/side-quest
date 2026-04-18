import { Filter } from "bad-words";

const filter = new Filter();

function normalizeForProfanityCheck(value: string): string {
  return value.replace(/[_-]+/g, " ").trim();
}

export function containsProfanity(value: string): boolean {
  if (!value.trim()) {
    return false;
  }

  return filter.isProfane(normalizeForProfanityCheck(value));
}
