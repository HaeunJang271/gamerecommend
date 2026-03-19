import type { UserVector } from "@/lib/recommend";

const KEY_VECTOR = "gamerecommend:userVector";
const KEY_SEED = "gamerecommend:resultSeed";
const KEY_GAME_VOTES = "gamerecommend:gameVotes";

export function saveUserVector(v: UserVector): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(KEY_VECTOR, JSON.stringify(v));
}

export function loadUserVector(): UserVector | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(KEY_VECTOR);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserVector;
  } catch {
    return null;
  }
}

export function saveResultSeed(seed: number): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(KEY_SEED, String(seed));
}

export function loadResultSeed(): number | null {
  if (typeof window === "undefined") return null;
  const s = sessionStorage.getItem(KEY_SEED);
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export type GameVotes = Record<string, 1 | -1>;

export function loadGameVotes(): GameVotes {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(KEY_GAME_VOTES);
    return raw ? (JSON.parse(raw) as GameVotes) : {};
  } catch {
    return {};
  }
}

export function saveGameVote(gameId: string, vote: 1 | -1): void {
  if (typeof window === "undefined") return;
  const cur = loadGameVotes();
  cur[gameId] = vote;
  localStorage.setItem(KEY_GAME_VOTES, JSON.stringify(cur));
}
