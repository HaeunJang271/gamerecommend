"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { rankGames, summarizeProfile, addNoise, applyGameVotes, type UserVector } from "@/lib/recommend";
import {
  loadUserVector,
  saveUserVector,
  saveResultSeed,
  loadResultSeed,
  loadGameVotes,
  saveGameVote,
} from "@/lib/storage";

export default function ResultsPage() {
  const [vector, setVector] = useState<UserVector | null>(null);
  /** 0으로 고정해 SSR/하이드레이트 일치; 실제 시드는 마운트 후 storage 또는 랜덤 */
  const [seed, setSeed] = useState(0);
  const [votes, setVotes] = useState<Record<string, 1 | -1>>({});

  useEffect(() => {
    const v = loadUserVector();
    const s = loadResultSeed();
    setVector(v);
    setVotes(loadGameVotes());
    if (s !== null) {
      setSeed(s);
    } else {
      setSeed(Math.floor(Math.random() * 1e9));
    }
  }, []);

  const effectiveVector = useMemo(() => {
    if (!vector) return null;
    return applyGameVotes(vector, votes);
  }, [vector, votes]);

  const ranked = useMemo(() => {
    if (!effectiveVector) return [];
    return rankGames(effectiveVector, 5, seed);
  }, [effectiveVector, seed]);

  const profile = useMemo(() => {
    if (!effectiveVector) return [];
    return summarizeProfile(effectiveVector);
  }, [effectiveVector]);

  const reshuffle = useCallback(() => {
    const next = Math.floor(Math.random() * 1e9);
    setSeed(next);
    saveResultSeed(next);
  }, []);

  const slightlyDifferent = useCallback(() => {
    if (!vector) return;
    const noisy = addNoise(vector, 1.1);
    setVector(noisy);
    saveUserVector(noisy);
    const next = Math.floor(Math.random() * 1e9);
    setSeed(next);
    saveResultSeed(next);
  }, [vector]);

  const onVoteGame = useCallback((gameId: string, vote: 1 | -1) => {
    saveGameVote(gameId, vote);
    setVotes((prev) => ({ ...prev, [gameId]: vote }));
  }, []);

  if (vector === null) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-slate-400">아직 취향 데이터가 없어요.</p>
        <Link href="/quiz" className="text-violet-400 underline">
          퀴즈 하러 가기
        </Link>
      </main>
    );
  }

  if (!effectiveVector || ranked.length === 0) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <p className="text-slate-400">불러오는 중…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 pb-24 pt-[max(1.25rem,env(safe-area-inset-top,0px))]">
      <header className="mb-6 flex items-center justify-between pt-1">
        <Link href="/" className="text-sm text-slate-400 hover:text-white">
          ← 홈
        </Link>
        <Link href="/quiz" className="text-sm text-violet-400 hover:text-violet-300">
          다시 스와이프
        </Link>
      </header>

      <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur">
        <p className="text-xs font-medium uppercase tracking-wider text-violet-300">당신은 이런 플레이어</p>
        <h1 className="mt-2 text-2xl font-bold text-white">취향 프로필 🎮</h1>
        <ul className="mt-4 flex flex-wrap gap-2">
          {profile.map((p) => (
            <li
              key={p.label}
              className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-1 text-sm text-slate-200"
            >
              {p.emoji} {p.label}
            </li>
          ))}
        </ul>
      </section>

      <h2 className="mt-10 text-lg font-semibold text-white">이런 게임 어때요?</h2>
      <p className="mt-1 text-sm text-slate-500">스와이프로 모은 취향을 태그 매칭으로 연결했어요.</p>

      <ul className="mt-6 flex flex-col gap-4">
        {ranked.map(({ game, reasons, hashTags }) => (
          <li
            key={game.id}
            className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#16161f] to-[#0f0f16] p-5 shadow-lg"
          >
            <div className="flex items-start gap-3">
              <span className="text-4xl" aria-hidden>
                {game.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold text-white">{game.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{game.blurb}</p>
                <p className="mt-3 text-sm leading-relaxed text-violet-200/90">
                  {reasons.length > 0
                    ? `${reasons.join(" · ")} 쪽 취향과 잘 맞아요.`
                    : "전반적인 취향과 균형이 맞아요."}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {hashTags.map((t) => (
                    <span key={t} className="text-xs text-cyan-400/90">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onVoteGame(game.id, 1)}
                    className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${
                      votes[game.id] === 1
                        ? "bg-emerald-600 text-white"
                        : "border border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                    }`}
                  >
                    👍 좋아요
                  </button>
                  <button
                    type="button"
                    onClick={() => onVoteGame(game.id, -1)}
                    className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${
                      votes[game.id] === -1
                        ? "bg-red-600 text-white"
                        : "border border-red-500/40 bg-red-500/10 text-red-200"
                    }`}
                  >
                    👎 싫어요
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reshuffle}
          className="flex-1 rounded-2xl border border-white/15 bg-slate-800/80 py-3 text-sm font-medium text-white active:scale-[0.99]"
        >
          🎲 다시 추천받기
        </button>
        <button
          type="button"
          onClick={slightlyDifferent}
          className="flex-1 rounded-2xl border border-violet-500/30 bg-violet-600/20 py-3 text-sm font-medium text-violet-100 active:scale-[0.99]"
        >
          ✨ 조금 다르게 추천
        </button>
      </div>

      <p className="mt-8 text-center text-xs text-slate-600">
        좋아요/싫어요는 기기에 저장돼 다음 추천에 반영돼요.
      </p>
    </main>
  );
}
