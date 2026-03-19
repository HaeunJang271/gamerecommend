import Link from "next/link";
import { HomeStartCard } from "@/components/HomeStartCard";

export default function HomePage() {
  return (
    <main className="safe-pt flex min-h-dvh w-full flex-col items-center">
      {/* /quiz 헤더와 동일 높이·여백 (시각적 자리만) */}
      <header className="flex w-full max-w-md shrink-0 items-center px-4 py-3">
        <span className="invisible pointer-events-none select-none text-sm" aria-hidden>
          ← 처음으로
        </span>
      </header>

      <div className="flex w-full max-w-md flex-1 flex-col min-h-0">
        <div className="flex flex-1 flex-col items-center justify-center min-h-0 py-2">
          <HomeStartCard />
        </div>

        <div
          className="flex w-full shrink-0 flex-col items-center justify-center px-4 pt-1"
          style={{
            paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))",
            minHeight: "4.5rem",
          }}
        >
          <Link
            href="/quiz"
            className="text-sm text-violet-400/90 underline-offset-4 hover:text-violet-300 hover:underline"
          >
            스와이프가 어렵다면 탭해서 시작
          </Link>
        </div>
      </div>
    </main>
  );
}
