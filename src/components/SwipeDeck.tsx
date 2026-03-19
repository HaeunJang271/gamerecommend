"use client";

import { useCallback, useState } from "react";
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import type { SwipeCard } from "@/data/swipeCards";
import { mergeVector, type UserVector } from "@/lib/recommend";

const SWIPE_X = 120;
const SWIPE_Y = 90;

function vibrate(ms: number) {
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    navigator.vibrate(ms);
  }
}

type Props = {
  cards: SwipeCard[];
  onComplete: (vector: UserVector) => void;
  onFeedback?: (message: string) => void;
};

export function SwipeDeck({ cards, onComplete, onFeedback }: Props) {
  const [index, setIndex] = useState(0);
  const [vector, setVector] = useState<UserVector>({});
  const [exitDir, setExitDir] = useState<"left" | "right" | "up" | null>(null);

  const current = cards[index];
  const progress = index;
  const total = cards.length;

  const advance = useCallback(
    (nextVector: UserVector) => {
      if (index + 1 >= cards.length) {
        onComplete(nextVector);
        return;
      }
      setIndex((i) => i + 1);
      setExitDir(null);
    },
    [cards.length, index, onComplete]
  );

  const commitSwipe = useCallback(
    (dir: "left" | "right" | "up") => {
      if (!current) return;
      let msg = "";
      let next = vector;
      if (dir === "right") {
        next = mergeVector(vector, current.like);
        msg = current.feedbackLike;
        vibrate(12);
      } else if (dir === "left") {
        next = mergeVector(vector, current.dislike);
        msg = current.feedbackDislike;
        vibrate(10);
      } else {
        next = mergeVector(vector, current.skip);
        msg = current.feedbackSkip;
        vibrate(6);
      }
      setVector(next);
      onFeedback?.(msg);
      setExitDir(dir);
      setTimeout(() => advance(next), 220);
    },
    [advance, current, onFeedback, vector]
  );

  if (!current) return null;

  return (
    <div className="flex w-full max-w-md shrink-0 flex-col items-center px-4 pb-1">
      <div className="flex w-full items-center justify-between text-sm text-slate-400">
        <span>
          진행률{" "}
          <strong className="text-white">
            {progress + 1}/{total}
          </strong>
        </span>
        <div className="h-1.5 flex-1 mx-3 max-w-[140px] rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${((progress + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      <div className="relative mt-6 h-[min(58vh,420px)] w-full">
        {cards.slice(index, index + 2).map((card, i) => (
          <DeckCard
            key={`${card.id}-${index + i}`}
            card={card}
            active={i === 0}
            onSwipe={commitSwipe}
            exitDir={i === 0 ? exitDir : null}
          />
        ))}
      </div>

      <p className="mt-10 max-w-sm text-center text-xs leading-relaxed text-slate-500">
        카드를 <strong className="text-slate-400">밀면</strong> 글자가 나타나요.{" "}
        <span className="text-red-400/90">왼쪽 싫어</span> ·{" "}
        <span className="text-slate-400">위 모름</span> ·{" "}
        <span className="text-emerald-400/90">오른쪽 좋아</span>
      </p>
    </div>
  );
}

function DeckCard({
  card,
  active,
  onSwipe,
  exitDir,
}: {
  card: SwipeCard;
  active: boolean;
  onSwipe: (d: "left" | "right" | "up") => void;
  exitDir: "left" | "right" | "up" | null;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);

  /** 위로 당길 때(세로 우선) */
  const skipOpacity = useTransform([x, y], ([lx, ly]: number[]) => {
    if (ly >= -18) return 0;
    if (-ly <= Math.abs(lx) * 0.92) return 0;
    return Math.min(1, -ly / 72);
  });
  /** 오른쪽 — 위 의도가 아닐 때만 */
  const likeOpacity = useTransform([x, y], ([lx, ly]: number[]) => {
    if (ly < -22 && -ly > Math.abs(lx)) return 0;
    if (lx <= 0) return 0;
    return Math.min(1, lx / 72);
  });
  /** 왼쪽 */
  const dislikeOpacity = useTransform([x, y], ([lx, ly]: number[]) => {
    if (ly < -22 && -ly > Math.abs(lx)) return 0;
    if (lx >= 0) return 0;
    return Math.min(1, -lx / 72);
  });

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    const vx = velocity.x;
    const vy = velocity.y;
    if (offset.y < -SWIPE_Y || vy < -400) {
      onSwipe("up");
      return;
    }
    if (offset.x > SWIPE_X || vx > 500) {
      onSwipe("right");
      return;
    }
    if (offset.x < -SWIPE_X || vx < -500) {
      onSwipe("left");
      return;
    }
  };

  const exitX = exitDir === "right" ? 400 : exitDir === "left" ? -400 : 0;
  const exitY = exitDir === "up" ? -500 : exitDir ? 40 : 0;

  return (
    <motion.div
      style={{ x, y, rotate }}
      drag={active}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragEnd={active ? handleDragEnd : undefined}
      animate={
        exitDir
          ? { x: exitX, y: exitY, opacity: 0, transition: { duration: 0.22 } }
          : { scale: active ? 1 : 0.96, opacity: active ? 1 : 0.55 }
      }
      className={`absolute inset-0 cursor-grab active:cursor-grabbing touch-none select-none rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1a28] to-[#12121a] p-6 shadow-2xl shadow-violet-950/40 ${
        active ? "z-10" : "z-0"
      }`}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-emerald-400"
        style={{ opacity: likeOpacity }}
      />
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-red-400"
        style={{ opacity: dislikeOpacity }}
      />
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-slate-400"
        style={{ opacity: skipOpacity }}
      />

      <div className="relative z-10 flex h-full w-full min-h-0 flex-col text-center">
        {/* 상단 절반: 본문을 영역 정중앙 (items + justify center) */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-3 pt-8">
          <span className="mb-3 block text-6xl drop-shadow-lg">{card.emoji}</span>
          <p className="w-full max-w-[min(100%,28ch)] text-balance text-xl font-semibold leading-snug text-white">
            {card.situation}
          </p>
          <p className="mt-3 text-xs text-slate-500">게임에서 이런 순간이면?</p>
        </div>

        {/* 하단 절반(남는 높이): 라벨 영역 정중앙 */}
        <div
          className={`relative flex min-h-0 flex-1 flex-col items-center justify-center px-2 pb-2 ${active ? "" : "pointer-events-none opacity-0"}`}
          aria-hidden={!active}
        >
          {active ? (
            <>
              <motion.div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{ opacity: dislikeOpacity }}
              >
                <span className="whitespace-nowrap rounded-xl border-2 border-red-400/90 bg-red-950/80 px-4 py-2 text-base font-black tracking-tight text-red-200 shadow-lg backdrop-blur-sm">
                  싫어요
                </span>
              </motion.div>
              <motion.div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{ opacity: likeOpacity }}
              >
                <span className="whitespace-nowrap rounded-xl border-2 border-emerald-400/90 bg-emerald-950/80 px-4 py-2 text-base font-black tracking-tight text-emerald-200 shadow-lg backdrop-blur-sm">
                  좋아요
                </span>
              </motion.div>
              <motion.div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{ opacity: skipOpacity }}
              >
                <span className="max-w-[95%] whitespace-normal rounded-xl border-2 border-slate-400/90 bg-slate-950/85 px-4 py-2 text-center text-base font-bold leading-tight tracking-tight text-slate-100 shadow-lg backdrop-blur-sm sm:whitespace-nowrap">
                  모름 · 상관없음
                </span>
              </motion.div>
            </>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}

export function pickSwipeCards(all: SwipeCard[], count: number, shuffleSeed?: number): SwipeCard[] {
  const arr = [...all];
  const rng = shuffleSeed !== undefined ? mulberry32(shuffleSeed) : Math.random;
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.min(count, arr.length));
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
