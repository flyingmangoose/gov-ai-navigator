export function track(name: string, params?: Record<string, string>): void {
  if (typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}
