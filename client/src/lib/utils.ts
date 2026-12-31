import type { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDate = (d: string | Date) =>
  new Date(d).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export function relativeLuminance(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const linearize = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

  const r = linearize(f(0));
  const g = linearize(f(8));
  const b = linearize(f(4));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function lightnessForLuminance(h: number, s: number, target: number) {
  let lo = 0,
    hi = 100;

  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (relativeLuminance(h, s, mid) < target) lo = mid;
    else hi = mid;
  }

  return (lo + hi) / 2;
}
