<script setup lang="ts">
import type { UpdateProfileInput } from "@artfolio/shared";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { useProfileImageUpload } from "@/composables/useProfileImageUpload";
import { toStandardTypedSchema } from "@/lib/standard-typed-schema";
import { computed, ref, watch } from "vue";
import { editProfileSchema } from "@/schemas";
import { extractTrpcError } from "@/lib/trpc-error";
import { useConfirmLeave } from "@/composables/useConfirmLeave";
import { useFormErrors } from "@/composables/useFormErrors";
import { useRouter } from "vue-router";
import { useForm } from "vee-validate";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import ProfileImageUpload from "@/components/profile/ProfileImageUpload.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import IconInput from "@/components/IconInput.vue";
import FormError from "@/components/FormError.vue";

type Profile = NonNullable<Awaited<ReturnType<typeof trpc.profile.getMe.query>>>;

const props = defineProps<{ profile: Profile }>();
const router = useRouter();
const queryClient = useQueryClient();

const { upload } = useProfileImageUpload();
const error = ref<string | null>(null);

const { defineField, handleSubmit, resetForm, errors, submitCount, meta, values } = useForm({
  validationSchema: toStandardTypedSchema(editProfileSchema),
  initialValues: {
    username: "",
    displayName: "",
    bio: "",
    location: "",
    website: "",
    availableForCommissions: false,
  },
});

const [username] = defineField("username");
const [displayName] = defineField("displayName");
const [bio] = defineField("bio");
const [location] = defineField("location");
const [website] = defineField("website");
const [availableForCommissions] = defineField("availableForCommissions");

const pendingProfileImage = ref<File | null>(null);
const { showError } = useFormErrors(errors, submitCount);

const isDirty = computed(() => meta.value.dirty || pendingProfileImage.value !== null);

watch(
  () => props.profile,
  (p) => {
    if (isDirty.value) return;
    resetForm({
      values: {
        username: p.username,
        displayName: p.displayName ?? "",
        bio: p.bio ?? "",
        location: p.location ?? "",
        website: p.website ?? "",
        availableForCommissions: p.availableForCommissions,
      },
    });
  },
  { immediate: true },
);

const { mutate, isPending } = useMutation({
  mutationFn: async (input: UpdateProfileInput) => {
    const file = pendingProfileImage.value;
    const payload = file ? { ...input, profileImageUrl: await upload(file) } : input;
    return trpc.profile.update.mutate(payload);
  },
  onSuccess: async () => {
    // Mark clean first so the refetch can repopulate the form
    resetForm({ values: { ...values } });
    pendingProfileImage.value = null;
    await Promise.all(
      ["profile", "feed", "posts", "post", "me"].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
    router.push({ name: "profile", params: { username: values.username } });
  },
  onError: (err) => (error.value = extractTrpcError(err)),
});

const { dialogOpen, confirmLeave } = useConfirmLeave({ isDirty, isSubmitting: isPending });

const onSubmit = handleSubmit((v) => {
  error.value = null;
  mutate({
    ...v,
    bio: v.bio || undefined,
    location: v.location || undefined,
    website: v.website || undefined,
  });
});

function onCancel() {
  router.push({ name: "profile", params: { username: props.profile.username } });
}
</script>

<template>
  <Card class="mt-2 xs:py-5">
    <CardContent class="xs:px-5">
      <form class="space-y-5" @submit.prevent="onSubmit">
        <div class="flex justify-center mb-4">
          <ProfileImageUpload
            :current-image-url="profile.profileImageUrl"
            :disabled="isPending"
            @file-selected="pendingProfileImage = $event"
          />
        </div>

        <div class="space-y-1.5">
          <Label for="username">Username</Label>
          <IconInput
            id="username"
            v-model="username"
            type="text"
            class="pl-7"
            required
            :disabled="isPending"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
          >
            <span class="text-sm">@</span>
          </IconInput>
          <FormError field="username" :show-error="showError" />
        </div>

        <div class="space-y-1.5">
          <Label for="displayName">Display name</Label>
          <Input
            id="displayName"
            v-model="displayName"
            type="text"
            required
            :disabled="isPending"
          />
          <FormError field="displayName" :show-error="showError" />
        </div>

        <div class="space-y-1.5">
          <Label for="bio">Bio</Label>
          <Textarea
            id="bio"
            v-model="bio"
            placeholder="A little about your work..."
            :disabled="isPending"
            rows="3"
          />
          <div class="flex items-center justify-between">
            <FormError field="bio" :show-error="showError" />
            <p class="ml-auto shrink-0 text-xs text-muted-foreground text-right">
              {{ bio?.length }} / 500
            </p>
          </div>
        </div>

        <div class="space-y-1.5">
          <Label for="location">Location</Label>
          <IconInput
            id="location"
            v-model="location"
            type="text"
            class="pl-8"
            placeholder="City, Country"
            :disabled="isPending"
          >
            <Icon icon="ph:map-pin" />
          </IconInput>
          <FormError field="location" :show-error="showError" />
        </div>

        <div class="space-y-1.5">
          <Label for="website">Website</Label>
          <IconInput
            id="website"
            v-model="website"
            type="url"
            class="pl-8"
            placeholder="https://yoursite.com"
            :disabled="isPending"
          >
            <Icon icon="ph:link" />
          </IconInput>
          <FormError field="website" :show-error="showError" />
        </div>

        <div
          class="flex items-center justify-between rounded-lg border dark:border-neutral-700/80 p-4 transition-colors"
        >
          <div class="space-y-0.5">
            <p class="text-sm font-medium">Available for commissions</p>
            <p class="text-xs text-muted-foreground">Let people know you're open to paid work.</p>
          </div>
          <Switch v-model="availableForCommissions" :disabled="isPending" />
        </div>

        <p v-if="error" role="alert" class="text-sm text-destructive flex items-center gap-1.5">
          <Icon icon="ph:warning-circle" />
          {{ error }}
        </p>

        <div class="flex gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            class="flex-1"
            :disabled="isPending"
            @click="onCancel"
          >
            Cancel
          </Button>

          <Button type="submit" class="flex-1 shadow-none" :disabled="isPending">
            <Icon v-if="isPending" icon="ph:spinner" class="animate-spin mr-2" />
            {{ isPending ? "Saving..." : "Save changes" }}
          </Button>
        </div>
      </form>
    </CardContent>
  </Card>

  <ConfirmDialog
    v-model:open="dialogOpen"
    title="Discard your changes?"
    description="You have unsaved changes to your profile. If you leave now, they will be lost."
    cancel-label="Keep editing"
    confirm-label="Discard changes"
    @confirm="confirmLeave"
  />
</template>
