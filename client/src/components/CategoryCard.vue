<script setup lang="ts">
import type { PostDetail } from "@artfolio/shared";
import { useRouter } from "vue-router";
import { motion } from "motion-v";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

defineProps<{
  post: PostDetail;
}>();

const router = useRouter();

function filterByTag(q: string) {
  router.push({ name: "explore", query: { q } });
}

function filterByCategory(slug: string) {
  router.push({ name: "explore", query: { category: slug } });
}
</script>

<template>
  <Card
    class="dark:bg-neutral-700/60 group-data-[route=explore]:dark:bg-neutral-700/70 rounded-2xl md:rounded-none md:rounded-t-2xl py-5 shadow-2xl md:shadow-none z-10 md:shrink-0 dark:border-neutral-700/60"
    @click.stop
  >
    <CardContent>
      <motion.div
        class="flex flex-col gap-1.5 space-y-3"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
      >
        <p class="font-semibold">Category <span v-if="post.tags.length">and Tags</span></p>

        <div class="flex flex-wrap gap-1.5">
          <Badge
            variant="secondary"
            class="py-1.5 px-3.5 bg-background dark:bg-neutral-600 text-xs border-neutral-200 dark:border-neutral-500/70 cursor-default hover:border-neutral-400/80 dark:hover:border-neutral-400/70 transition-[border-color]"
            @click="filterByCategory(post.category.slug)"
          >
            {{ post.category.name }}
          </Badge>

          <Badge
            v-for="tag in post.tags"
            :key="tag.id"
            variant="outline"
            class="py-1.5 px-3.5 text-xs cursor-default dark:border-neutral-600 hover:border-neutral-400/80 dark:hover:border-neutral-500 transition-[border-color]"
            @click="filterByTag(tag.name)"
          >
            {{ tag.name }}
          </Badge>
        </div>
      </motion.div>
    </CardContent>
  </Card>
</template>
