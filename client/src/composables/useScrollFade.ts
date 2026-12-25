import {
  computed,
  nextTick,
  ref,
  watch,
  type ComponentPublicInstance,
  type WatchSource,
} from "vue";
import { useEventListener } from "@vueuse/core";

export function useScrollFade(
  target: Readonly<{ value: ComponentPublicInstance | null }>,
  sources: WatchSource[] = [],
) {
  const el = computed(() => (target.value?.$el as HTMLElement | undefined) ?? null);
  const showFade = ref(false);
  const isScrollable = ref(false);

  function updateFade() {
    const node = el.value;
    if (!node) return;
    isScrollable.value = node.scrollHeight > node.clientHeight + 1;
    showFade.value = node.scrollHeight - node.scrollTop - node.clientHeight > 8;
  }

  // Scroll events don't bubble, so attach directly to the element
  useEventListener(el, "scroll", updateFade, { passive: true });

  // Recheck when the element appears or its content changes
  watch([el, ...sources], () => nextTick(updateFade), { flush: "post" });

  return { showFade, isScrollable };
}
