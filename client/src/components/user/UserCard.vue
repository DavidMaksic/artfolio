<script setup lang="ts">
import type { Profile } from "@artfolio/shared";
import { Icon } from "@iconify/vue";
import UserImage from "@/components/user/UserImage.vue";

defineProps<{
  user: Pick<Profile, "username" | "displayName" | "profileImageUrl">;
}>();
</script>

<template>
  <RouterLink
    :to="{ name: 'profile', params: { username: user.username } }"
    class="bg-secondary rounded-2xl border p-4 flex items-center gap-3 hover:bg-secondary/50 dark:hover:bg-neutral-700/50 transition-colors cursor-default"
  >
    <UserImage :src="user.profileImageUrl" />

    <div class="min-w-0">
      <p class="font-semibold truncate">{{ user.displayName ?? user.username }}</p>
      <slot name="subtitle">
        <p class="text-xs text-muted-foreground truncate">@{{ user.username }}</p>
      </slot>
    </div>

    <div class="ml-auto shrink-0">
      <slot name="action">
        <Icon icon="ph:arrow-right" class="text-muted-foreground" />
      </slot>
    </div>
  </RouterLink>
</template>
