<script setup lang="ts">
import { useRouter } from "vue-router";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/vue";

defineProps<{ title: string }>();

const router = useRouter();
</script>

<template>
  <div class="flex items-center gap-2 sm:hidden">
    <Button variant="ghost" size="icon" aria-label="Go back" @click="router.back()">
      <Icon icon="ph:arrow-left" class="size-5 mt-0.5" />
    </Button>
    <h1 class="text-xl font-bold">{{ title }}</h1>
  </div>
</template>
