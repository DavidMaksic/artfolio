<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import { trpc } from "@/lib/trpc";

import ProfileEditSkeleton from "@/components/skeletons/ProfileEditSkeleton.vue";
import ProfileForm from "@/components/profile/ProfileForm.vue";
import DangerZone from "@/components/profile/DangerZone.vue";
import PageHeader from "@/components/PageHeader.vue";

const { data: profile, isPending: isLoadingProfile } = useQuery({
  queryKey: ["profile", "me"],
  queryFn: () => trpc.profile.getMe.query(),
});
</script>

<template>
  <div
    class="min-h-screen flex flex-col justify-center bg-background gap-3 pt-4 sm:pt-3 pb-20 px-4 sm:px-3 max-w-lg mx-auto transition-colors"
  >
    <PageHeader title="Edit profile" />
    <ProfileEditSkeleton v-if="isLoadingProfile" />

    <template v-else>
      <ProfileForm v-if="profile" :profile="profile" />
      <DangerZone />
    </template>
  </div>
</template>
