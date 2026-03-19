/** 취향·필터 축 (태그 매칭용) */
export const TAG_LABELS: Record<string, string> = {
  solo: "싱글·몰입",
  coop: "함께 플레이",
  competitive: "경쟁",
  healing: "힐링·잔잔",
  story: "스토리·감정",
  tension: "긴장·액션",
  light: "가벼움·유머",
  puzzle: "퍼즐·전략",
  easy: "낮은 피로도",
  openworld: "탐험·오픈월드",
  exploration: "세계 탐험",
  narrative: "스토리 따라가기",
  combat: "전투",
  building: "건설·창작",
  short: "짧은 세션",
  medium: "1~2시간",
  long: "긴 몰입",
  no_horror: "공포 비선호",
  no_iap: "과금 부담 싫음",
  no_complex_ui: "복잡한 UI 싫음",
  no_forced_multi: "멀티 강요 싫음",
};

export type TagId = keyof typeof TAG_LABELS;
