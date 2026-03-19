"use client";

import { animate, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { useRouter } from "next/navigation";
import { QUIZ_SWIPE_COUNT } from "@/lib/quizConfig";

const SWIPE_UP_PX = 95;

function vibrate(ms: number) {
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    navigator.vibrate(ms);
  }
}

/**
 * SwipeDeck과 동일한 바깥 구조(진행률 줄·mt-4·카드·힌트 줄)로 카드 화면 위치를 맞춤.
 * 진행률/힌트는 레이아웃용으로만 자리 차지(invisible).
 */
export function HomeStartCard() {
  const router = useRouter();
  const y = useMotionValue(0);
  const pullOpacity = useTransform(y, [0, -40, -100], [0, 0.5, 1]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.y < -SWIPE_UP_PX || velocity.y < -450) {
      vibrate(14);
      animate(y, -520, { duration: 0.28, ease: [0.22, 1, 0.36, 1] }).then(() => {
        router.push("/quiz");
      });
      return;
    }
    animate(y, 0, { type: "spring", stiffness: 420, damping: 32 });
  };

  return (
    <div className="flex w-full max-w-md shrink-0 flex-col items-center px-4 pb-1">
      <div
        className="invisible flex w-full items-center justify-between text-sm text-slate-400 pointer-events-none select-none"
        aria-hidden
      >
        <span>
          진행률{" "}
          <strong className="text-white">
            1/{QUIZ_SWIPE_COUNT}
          </strong>
        </span>
        <div className="h-1.5 flex-1 mx-3 max-w-[140px] rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
            style={{ width: "12.5%" }}
          />
        </div>
      </div>

      <div className="relative mt-4 h-[min(58vh,420px)] w-full">
        <div
          className="absolute inset-0 mx-auto w-[92%] translate-y-3 scale-[0.96] rounded-3xl border border-white/5 bg-[#12121a]/90"
          aria-hidden
        />

        <motion.div
          style={{ y }}
          drag="y"
          dragConstraints={{ top: -180, bottom: 0 }}
          dragElastic={{ top: 0.35, bottom: 0.05 }}
          onDragEnd={handleDragEnd}
          className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
        >
          <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a1a28] to-[#12121a] p-6 shadow-2xl shadow-violet-950/40">
            <motion.div
              className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-cyan-400/80"
              style={{ opacity: pullOpacity }}
            />

            <div className="relative z-10 flex h-full min-h-0 flex-col text-center">
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-2 pt-6">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-200 sm:text-xs">
                  <span aria-hidden>🔍</span>
                  Swipe to Find
                  <span aria-hidden>🎮</span>
                </div>
                <h1 className="text-3xl font-bold leading-snug tracking-tight text-white sm:text-4xl">
                  당신의 취향,
                  <br />
                  <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">
                    스와이프로 찾다.
                  </span>
                </h1>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
                  좌우로 밀어 취향인 게임을 추천받으세요!
                </p>
              </div>

              <div className="flex min-h-[5.5rem] shrink-0 flex-col items-center justify-center gap-2 pb-1">
                <span className="rounded-xl border border-violet-500/40 bg-violet-950/70 px-4 py-2 text-sm font-bold text-violet-100 shadow-lg backdrop-blur-sm">
                  ↑ 위로 밀어 시작하기
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <p
        className="invisible mt-10 max-w-sm select-none text-center text-xs leading-relaxed text-slate-500 pointer-events-none"
        aria-hidden
      >
        카드를 <strong className="text-slate-400">밀면</strong> 글자가 나타나요.{" "}
        <span className="text-red-400/90">왼쪽 싫어</span> ·{" "}
        <span className="text-slate-400">위 모름</span> ·{" "}
        <span className="text-emerald-400/90">오른쪽 좋아</span>
      </p>
    </div>
  );
}
