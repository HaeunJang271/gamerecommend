"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SwipeDeck, pickSwipeCards } from "@/components/SwipeDeck";
import { SWIPE_CARDS, type SwipeCard } from "@/data/swipeCards";
import type { UserVector } from "@/lib/recommend";
import { QUIZ_SWIPE_COUNT } from "@/lib/quizConfig";
import { saveUserVector } from "@/lib/storage";

const TOAST_FADE_SEC = 0.35;
/** 페이드 인 후 이 시간 동안 유지했다가 페이드 아웃 */
const TOAST_HOLD_MS = 1100;

export default function QuizPage() {
  const router = useRouter();
  /** SSR/첫 페인트와 동일하게 비워 두고, 마운트 후에만 셔플 (Date.now() 하이드레이션 불일치 방지) */
  const [cards, setCards] = useState<SwipeCard[]>([]);
  /** 빠른 스와이프 시 여러 개 겹쳐도 됨 — 각각 독립 타이머로 제거 */
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const toastIdRef = useRef(0);

  useEffect(() => {
    setCards(pickSwipeCards(SWIPE_CARDS, QUIZ_SWIPE_COUNT, Date.now() % 100000));
  }, []);

  const showToast = useCallback((msg: string) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, text: msg }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, TOAST_HOLD_MS + TOAST_FADE_SEC * 1000);
  }, []);

  const handleComplete = useCallback(
    (vector: UserVector) => {
      saveUserVector(vector);
      router.push("/results");
    },
    [router]
  );

  return (
    <main className="safe-pt flex min-h-dvh w-full flex-col items-center">
      <header className="flex w-full max-w-md shrink-0 items-center px-4 py-3">
        <Link href="/" className="text-sm text-slate-400 hover:text-white">
          ← 처음으로
        </Link>
      </header>

      <div
        className="flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 min-h-0"
        style={{
          paddingBottom: "max(2rem, env(safe-area-inset-bottom, 0px))",
        }}
      >
        {cards.length === 0 ? (
          <div className="flex w-full flex-col items-center gap-4">
            <div className="flex w-full items-center justify-between text-sm text-slate-500">
              <span>진행률 …</span>
              <div className="h-1.5 flex-1 mx-3 max-w-[140px] rounded-full bg-slate-800" />
            </div>
            <div
              className="h-[min(58vh,420px)] w-full max-w-md animate-pulse rounded-3xl border border-white/5 bg-white/[0.04]"
              aria-hidden
            />
            <p className="text-center text-xs text-slate-500">카드를 섞는 중…</p>
          </div>
        ) : (
          <SwipeDeck cards={cards} onComplete={handleComplete} onFeedback={showToast} />
        )}
        <div
          className="relative mt-3 flex min-h-[2.75rem] w-full shrink-0 items-center justify-center"
          aria-live="polite"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-1"
                style={{ zIndex: toast.id }}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{
                  duration: TOAST_FADE_SEC,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div
                  className="w-max max-w-[min(100%,calc(100vw-2rem))] min-w-0 truncate rounded-full border border-white/10 bg-slate-900/95 px-4 py-2 text-center text-sm text-white shadow-xl backdrop-blur"
                  role="status"
                  title={toast.text}
                >
                  {toast.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
