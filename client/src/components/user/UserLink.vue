<script setup lang="ts">
import type { Profile } from "@artfolio/shared";
import UserImage from "@/components/user/UserImage.vue";

const gaps = { xs: "gap-2", sm: "gap-1.5", md: "gap-3", lg: "gap-4" };

defineProps<{
  user: Pick<Profile, "username" | "profileImageUrl">;
  size: keyof typeof gaps;
}>();
</script>

<template>
  <RouterLink
    :to="{ name: 'profile', params: { username: user.username } }"
    class="flex items-center w-fit max-w-full group/user cursor-default"
    :class="gaps[size]"
  >
    <UserImage
      :src="user.profileImageUrl"
      :size="size"
      class="group-hover/user:opacity-80 transition-opacity"
    />
    <slot />
  </RouterLink>
</template>
