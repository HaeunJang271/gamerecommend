import { GAMES, type Game } from "@/data/games";
import type { TagId } from "@/lib/tags";
import { TAG_LABELS } from "@/lib/tags";

export type UserVector = Record<string, number>;

export function mergeVector(base: UserVector, delta: Partial<Record<TagId, number>>): UserVector {
  const next = { ...base };
  for (const [k, v] of Object.entries(delta)) {
    if (v === undefined) continue;
    next[k] = (next[k] ?? 0) + v;
  }
  return next;
}

function gamePenalty(game: Game, user: UserVector): number {
  let p = 0;
  if ((user.no_horror ?? 0) > 2) {
    const horrorish = ["dark-souls", "hollow-knight", "re4-remake"];
    if (horrorish.includes(game.id)) p += 5;
  }
  if ((user.no_complex_ui ?? 0) > 2) {
    if (game.id === "civilization6") p += 2;
    if ((game.tags.puzzle ?? 0) >= 3 && (game.tags.long ?? 0) >= 3) p += 1.5;
  }
  /** 랭크·스포츠 싫다고 한 쪽에 강한 PvP만 있는 타이틀 완화 */
  if ((user.competitive ?? 0) < -2) {
    const comp = game.tags.competitive ?? 0;
    if (comp >= 3) p += 4;
    else if (comp >= 2 && (game.tags.combat ?? 0) >= 2) p += 2;
  }
  return p;
}

export type RankedGame = {
  game: Game;
  score: number;
  reasons: string[];
  hashTags: string[];
};

function topReasonTags(game: Game, user: UserVector, limit: number): string[] {
  const pairs: { tag: string; contrib: number }[] = [];
  for (const [tag, weight] of Object.entries(game.tags)) {
    const u = user[tag] ?? 0;
    const c = u * (weight ?? 0);
    if (c > 0.5) pairs.push({ tag, contrib: c });
  }
  pairs.sort((a, b) => b.contrib - a.contrib);
  return pairs.slice(0, limit).map((p) => p.tag);
}

export function rankGames(user: UserVector, count = 5, seed?: number): RankedGame[] {
  const rng = seed !== undefined ? mulberry32(seed) : () => Math.random();
  const scored = GAMES.map((g) => {
    let s = 0;
    for (const [tag, weight] of Object.entries(g.tags)) {
      const u = user[tag] ?? 0;
      s += u * (weight ?? 0);
    }
    s -= gamePenalty(g, user);
    s += rng() * 1.2;
    return { game: g, score: s };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map(({ game, score }) => {
    const reasonTags = topReasonTags(game, user, 3);
    const reasons = reasonTags.map((t) => TAG_LABELS[t] ?? t);
    const hashTags = reasonTags.map((t) => {
      const lab = TAG_LABELS[t] ?? t;
      const short = lab.split(/[·]/)[0].replace(/\s/g, "");
      return `#${short}`;
    });
    return {
      game,
      score,
      reasons,
      hashTags,
    };
  });
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function summarizeProfile(user: UserVector): { label: string; emoji: string }[] {
  const entries = Object.entries(user).filter(([k]) => k in TAG_LABELS);
  entries.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  return entries.slice(0, 4).map(([k, v]) => ({
    emoji: v >= 0 ? "✨" : "📉",
    label: `${TAG_LABELS[k] ?? k} ${v >= 0 ? "↑" : "↓"}`,
  }));
}

export function addNoise(user: UserVector, amount = 0.8): UserVector {
  const next = { ...user };
  for (const k of Object.keys(next)) {
    next[k] += (Math.random() - 0.5) * amount;
  }
  return next;
}

export function applyGameVotes(user: UserVector, votes: Record<string, 1 | -1>): UserVector {
  const v = { ...user };
  for (const [gameId, vote] of Object.entries(votes)) {
    const g = GAMES.find((x) => x.id === gameId);
    if (!g) continue;
    const mult = vote === 1 ? 0.35 : -0.45;
    for (const [tag, weight] of Object.entries(g.tags)) {
      v[tag] = (v[tag] ?? 0) + mult * (weight ?? 0);
    }
  }
  return v;
}
