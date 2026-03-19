"use client";

import { useEffect } from "react";

/**
 * 예전 빌드/플러그인이 남긴 Workbox sw.js 등이 깨진 상태로 등록돼 있으면
 * `_async_to_generator is not defined` 같은 런타임 오류가 납니다.
 * 이 프로젝트는 현재 자체 SW를 등록하지 않으므로, 기존 등록만 정리합니다.
 */
export function ServiceWorkerCleanup() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    void (async () => {
      try {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } catch {
        /* ignore */
      }
    })();
  }, []);

  return null;
}
