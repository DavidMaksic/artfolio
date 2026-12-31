import type { Ref } from "vue";
import { computed, nextTick, ref, watch } from "vue";
import { lightnessForLuminance } from "@/lib/utils";
import { useProfilePalette } from "@/composables/useProfilePalette";
import { useMediaQuery } from "@vueuse/core";
import { useTheme } from "@/composables/useTheme";

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

export function useProfileTheme(
  profile: Ref<{ profileImageUrl?: string | null } | null | undefined>,
) {
  const { accentHsl, extractPalette } = useProfilePalette();
  const { theme } = useTheme();
  const isDark = computed(() => theme.value === "dark");
  const isPhone = useMediaQuery("(max-width: 768px)");

  const isShown = ref(false);
  const paletteReady = ref(false);

  watch(
    () => profile.value?.profileImageUrl,
    (url) => extractPalette(url),
    { immediate: true },
  );

  watch(
    accentHsl,
    async (val) => {
      if (!val || paletteReady.value) return;
      await nextTick();
      await nextFrame();
      paletteReady.value = true;
    },
    { immediate: true },
  );

  watch(
    () => !!profile.value,
    async (has, _, onCleanup) => {
      let stale = false;
      onCleanup(() => (stale = true));

      if (!has) {
        isShown.value = false;
        return;
      }

      // Ensure the element has painted at alpha 0 before fading in
      await nextTick();
      await nextFrame();
      await nextFrame();
      if (!stale) isShown.value = true;
    },
    { immediate: true },
  );

  const cssVars = computed(() => {
    const [h, s0] = accentHsl.value ?? [0, 0, 50];
    const s = s0 < 10 ? s0 : Math.min(Math.max(s0, 45), 85);
    const l = lightnessForLuminance(h, s, isDark.value ? 0.3 : 0.2);

    return {
      "--pa-h": String(h),
      "--pa-s": `${s}%`,
      "--pa-l": `${l}%`,
      "--pa-ring-l": `${Math.min(l + 25, isDark.value ? 65 : 82)}%`,
      "--pa-h-dur": paletteReady.value ? "0.4s" : "0s",
    };
  });

  const bgAlpha = computed(() => {
    if (!isShown.value) return 0;
    if (isDark.value) return isPhone.value ? 0.3 : 0.6;
    return isPhone.value ? 0.6 : 1;
  });

  return { cssVars, bgAlpha, isShown, paletteReady };
}
