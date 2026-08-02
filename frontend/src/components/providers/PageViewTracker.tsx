"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("analytics_session");
  if (!id) {
    id = Math.random().toString(36).substring(2, 18) + Date.now().toString(36);
    localStorage.setItem("analytics_session", id);
  }
  return id;
}

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    try {
      fetch(`${API_URL}/analytics/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: pathname,
          referrer: document.referrer || undefined,
          sessionId: getSessionId(),
        }),
        keepalive: true,
      });
    } catch {}
  }, [pathname]);

  return null;
}
