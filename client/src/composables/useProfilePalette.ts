import { useLocalStorage } from "@vueuse/core";
import { trpc } from "@/lib/trpc";
import { ref } from "vue";

function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) return [0, 0, Math.round(l * 100)];

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h /= 6;

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

// Pick the most saturated colour that isn't near-black or near-white. Falls back to null when no suitable candidate is found.

function pickAccent(colors: { hex: string; weight: number }[]): [number, number, number] | null {
  const candidates = colors
    .map((c) => ({ ...c, hsl: hexToHsl(c.hex) }))
    .filter(({ hsl: [, s, l] }) => s > 25 && l > 25 && l < 70)
    .sort((a, b) => b.hsl[1] - a.hsl[1]);

  return candidates[0]?.hsl ?? null;
}

const MAX_ENTRIES = 100;

function setCached(url: string, hsl: Hsl) {
  const next = { ...paletteCache.value };
  delete next[url]; // re-insert at the end if it already exists
  next[url] = hsl;

  const keys = Object.keys(next);
  for (const key of keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES))) {
    delete next[key];
  }

  paletteCache.value = next;
}

type Hsl = [number, number, number];

// Shared across all callers, persisted across page loads
const paletteCache = useLocalStorage<Record<string, Hsl>>("profile-palette-cache", {});

export function useProfilePalette() {
  const accentHsl = ref<Hsl | null>(null);
  const isLoading = ref(false);

  async function extractPalette(imageUrl: string | null | undefined) {
    if (!imageUrl) {
      accentHsl.value = null;
      return;
    }

    // Instant path: cached
    const cached = paletteCache.value[imageUrl];
    if (cached) {
      accentHsl.value = cached;
      setCached(imageUrl, cached);
      return;
    }

    isLoading.value = true;
    try {
      const { colors } = await trpc.profile.getProfilePalette.query({
        profileImageUrl: imageUrl,
      });
      const picked = pickAccent(colors);
      accentHsl.value = picked;
      if (picked) setCached(imageUrl, picked);
    } catch {
      accentHsl.value = null;
    } finally {
      isLoading.value = false;
    }
  }

  return { accentHsl, isLoading, extractPalette };
}
