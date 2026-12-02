/// <reference types="vite/client" />

interface Gtag {
  (command: "event", name: string, params?: Record<string, string>): void;
  (command: "js", date: Date): void;
  (command: "config", id: string): void;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export {};
