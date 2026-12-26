<script setup lang="ts">
import type { FeedItem } from "@artfolio/shared";
import { computed, onMounted, ref, watch } from "vue";
import { useCloudinaryUrl } from "@/composables/useCloudinaryUrl";
import { useMediaQuery } from "@vueuse/core";
import { Icon } from "@iconify/vue";

const props = defineProps<{
  post: FeedItem;
}>();

defineEmits<{
  open: [id: string];
}>();

const { detail } = useCloudinaryUrl();
const imageRef = ref<HTMLImageElement | null>(null);
const imageLoaded = ref(false);

const COLUMN_WIDTH = 600;
const isPhone = useMediaQuery("(max-width: 768px)");

const feedImageWidth = computed(() => {
  const { width, height } = props.post.coverImage;
  const displayedHeight = COLUMN_WIDTH * (height / width);
  return displayedHeight < 400 ? (isPhone.value ? 550 : 750) : isPhone.value ? 600 : 900;
});

onMounted(() => {
  if (imageRef.value?.complete) {
    imageLoaded.value = true;
  }
});

watch(
  () => props.post.coverImage.imageUrl,
  () => {
    imageLoaded.value = false;
  },
);
</script>

<template>
  <div class="relative group rounded-2xl sm:rounded-none" @click="$emit('open', post.id)">
    <!-- Placeholder holds space while image fetches -->
    <div
      v-if="!imageLoaded"
      class="w-full bg-neutral-200 dark:bg-neutral-700 animate-pulse rounded-2xl sm:rounded-none"
      :style="{ aspectRatio: `${post.coverImage.width} / ${post.coverImage.height}` }"
    />

    <!-- Main image -->
    <img
      ref="imageRef"
      :src="detail(post.coverImage.imageUrl, feedImageWidth)"
      :alt="post.category.name"
      class="w-full max-h-180 xs:max-h-140 2xs:max-h-120 object-cover transition-all duration-200 rounded-2xl sm:rounded-none shadow-xs"
      :class="imageLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0'"
      @load="imageLoaded = true"
    />

    <!-- Multiple images icon -->
    <div
      v-if="post.imageCount > 1"
      class="absolute top-2 right-2 flex items-center gap-1 rounded-lg bg-neutral-500/30 backdrop-blur-xl px-1 py-1"
    >
      <Icon icon="famicons:copy-outline" class="text-white drop-shadow text-lg" />
    </div>

    <!-- Hover radial gradient -->
    <div
      class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3 rounded-[0.95rem] sm:rounded-none"
      style="
        background: radial-gradient(ellipse at top right, hsl(0 0% 80% / 0.3) 0%, transparent 100%);
      "
    />
  </div>
</template>
