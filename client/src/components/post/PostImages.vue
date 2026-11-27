<script setup lang="ts">
import type { PostDetail } from "@artfolio/shared";
import { ref, watch } from "vue";
import { motion } from "motion-v";
import { Icon } from "@iconify/vue";
import PostControls from "@/components/post/PostControls.vue";

const props = defineProps<{
  post: PostDetail | undefined;
  isPending: boolean;
  postId: string;
  postIds: string[];
  showNav?: boolean;
}>();

const emit = defineEmits<{
  close: [];
  navigate: [postId: string];
}>();

const imageLoaded = ref(false);
const loadedImages = ref(new Set<string>());

watch(
  () => props.post?.images[0]?.imageUrl,
  () => {
    imageLoaded.value = false;
  },
);

function markLoaded(id: string) {
  loadedImages.value.add(id);
}

watch(
  () => props.post?.id,
  () => {
    loadedImages.value = new Set();
  },
);
</script>

<template>
  <section
    class="relative flex-4 scrollbar-none md:h-auto md:min-h-0 md:w-full md:flex-none"
    :class="
      post && post.images.length > 1
        ? 'overflow-y-auto'
        : 'overflow-hidden flex items-center justify-center'
    "
    @click.self="emit('close')"
    :key="postId"
  >
    <!-- Loading -->
    <div
      v-if="isPending"
      class="flex items-center justify-center h-full md:min-h-[45vh] xs:min-h-[50vh]"
    >
      <Icon icon="ph:spinner" class="animate-spin text-white text-5xl" />
    </div>

    <!-- Single image — centered -->
    <template v-else-if="post && post.images.length === 1">
      <div
        class="w-full h-full flex items-center justify-center px-18 py-6 md:p-0 md:min-h-[45vh] xs:min-h-[50vh]"
        @click.self="emit('close')"
      >
        <motion.img
          :src="post.images[0]!.imageUrl"
          :alt="post.category.name"
          :width="post.images[0]!.width"
          :height="post.images[0]!.height"
          :style="{ aspectRatio: `${post.images[0]!.width} / ${post.images[0]!.height}` }"
          class="max-h-[90vh] md:max-h-full w-auto max-w-full object-contain rounded-md md:rounded-none shadow-2xl md:shadow-none"
          :initial="{ opacity: 0 }"
          :animate="{ opacity: imageLoaded ? 1 : 0 }"
          :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
          @load="imageLoaded = true"
          @click.stop
        />
      </div>
    </template>

    <!-- Multiple images — scrollable column -->
    <template v-else-if="post">
      <div
        class="flex flex-col items-center gap-6 md:gap-4 py-8 px-18 md:p-0"
        @click.self="emit('close')"
      >
        <div
          v-for="image in post.images"
          :key="image.id"
          class="w-full flex justify-center md:min-h-[45vh] xs:min-h-[30vh]"
          @click.self="emit('close')"
        >
          <motion.img
            :src="image.imageUrl"
            :alt="post.category.name"
            :width="image.width"
            :height="image.height"
            :style="{ aspectRatio: `${image.width} / ${image.height}` }"
            class="max-h-[90vh] w-auto max-w-full object-contain rounded-md md:rounded-none shadow-2xl md:shadow-none"
            :initial="{ opacity: 0 }"
            :animate="{ opacity: loadedImages.has(image.id) ? 1 : 0 }"
            :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
            @click.stop
            @load="markLoaded(image.id)"
          />
        </div>
      </div>
    </template>

    <PostControls
      variant="inline"
      :postId
      :postIds
      :show-nav="showNav"
      @close="emit('close')"
      @navigate="emit('navigate', $event)"
    />
  </section>
</template>
