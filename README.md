# gamerecommend — Swipe to Find

모바일 중심 웹앱: **스와이프로 취향을 모으고**, 태그 매칭으로 **게임 5개**를 추천합니다.

## 실행

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 여세요.

## 구성

- **랜딩** (`/`) — 카피 + CTA
- **퀴즈** (`/quiz`) — 질문 풀(스와이프 카드) 다수 중 `QUIZ_SWIPE_COUNT`(12)장 랜덤, 좌/우/위 스와이프
- **결과** (`/results`) — 프로필 요약, 추천 이유·해시태그, 좋아요/싫어요(로컬 저장), 다시 추천 / 조금 다르게

데이터: `src/data/swipeCards.ts`, `src/data/games.ts` · 로직: `src/lib/recommend.ts`

## 스택

Next.js 15 (App Router), TypeScript, Tailwind, Framer Motion
