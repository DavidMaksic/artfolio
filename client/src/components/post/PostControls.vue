<script setup lang="ts">
import { computed, onMounted, onUnmounted } from "vue";
import { Icon } from "@iconify/vue";

const props = defineProps<{
  postId: string;
  postIds: string[];
  showNav?: boolean;
  variant?: "overlay" | "inline";
}>();

const emit = defineEmits<{
  close: [];
  navigate: [postId: string];
}>();

const currentIndex = computed(() => props.postIds.indexOf(props.postId));
const hasPrev = computed(() => props.showNav !== false && currentIndex.value > 0);
const hasNext = computed(
  () => props.showNav !== false && currentIndex.value < props.postIds.length - 1,
);

function navigatePrev() {
  if (!hasPrev.value) return;
  emit("navigate", props.postIds[currentIndex.value - 1]!);
}

function navigateNext() {
  if (!hasNext.value) return;
  emit("navigate", props.postIds[currentIndex.value + 1]!);
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") emit("close");
  if (e.key === "ArrowLeft") navigatePrev();
  if (e.key === "ArrowRight") navigateNext();
}

onMounted(() => {
  if (props.variant === "inline") return;
  document.body.style.overflow = "hidden";
  window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
  if (props.variant === "inline") return;
  document.body.style.overflow = "";
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <div
    class="col-start-1 row-start-1 relative pointer-events-none z-10 md:contents"
    :class="
      variant === 'inline'
        ? 'hidden md:contents'
        : 'col-start-1 row-start-1 relative pointer-events-none z-10 md:hidden'
    "
  >
    <button
      class="pointer-events-auto absolute left-4 md:left-2 top-8 md:top-6 -translate-y-1/2 bg-neutral-800/20 dark:bg-neutral-700/50 hover:bg-black/30 dark:hover:bg-neutral-700/80 text-white dark:text-neutral-400 sm:dark:text-neutral-300 rounded-full p-2 md:p-1.5 transition-colors backdrop-blur-xl"
      aria-label="Close button"
      @click="emit('close')"
    >
      <Icon icon="ph:x" class="text-xl md:text-lg" />
    </button>

    <button
      v-if="hasPrev"
      class="pointer-events-auto absolute left-4 md:left-2 top-1/2 -translate-y-1/2 bg-neutral-800/20 dark:bg-neutral-700/50 hover:bg-black/30 dark:hover:bg-neutral-700/80 text-white dark:text-neutral-400 sm:dark:text-neutral-300 rounded-full p-2.5 md:p-2 transition-colors backdrop-blur-xl"
      aria-label="Previous post"
      @click="navigatePrev"
    >
      <Icon icon="ph:caret-left-bold" class="text-xl md:text-lg" />
    </button>

    <button
      v-if="hasNext"
      class="pointer-events-auto absolute right-4 md:right-2 top-1/2 -translate-y-1/2 bg-neutral-800/20 dark:bg-neutral-700/50 hover:bg-black/30 dark:hover:bg-neutral-700/80 text-white dark:text-neutral-400 sm:dark:text-neutral-300 rounded-full p-2.5 md:p-2 transition-colors backdrop-blur-xl"
      aria-label="Next post"
      @click="navigateNext"
    >
      <Icon icon="ph:caret-right-bold" class="text-xl md:text-lg" />
    </button>
  </div>
</template>
