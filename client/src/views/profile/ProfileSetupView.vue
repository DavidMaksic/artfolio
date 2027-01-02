<script setup lang="ts">
import { usernameSchema, type UpdateProfileInput } from "@artfolio/shared";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { toStandardTypedSchema } from "@/lib/standard-typed-schema";
import { editProfileSchema } from "@/schemas";
import { extractTrpcError } from "@/lib/trpc-error";
import { useFormErrors } from "@/composables/useFormErrors";
import { computed, ref } from "vue";
import { refDebounced } from "@vueuse/core";
import { useRouter } from "vue-router";
import { useForm } from "vee-validate";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

import CommissionToggle from "@/components/CommissionToggle.vue";
import FormField from "@/components/FormField.vue";
import FormError from "@/components/FormError.vue";

const router = useRouter();
const queryClient = useQueryClient();

const error = ref<string | null>(null);
const step = ref<1 | 2>(1);

const { defineField, handleSubmit, validateField, setFieldError, values, errors } = useForm({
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

// our own counter, because "Continue" doesn't go through handleSubmit
const attempts = ref(0);
const { showError } = useFormErrors(errors, attempts);

const finish = handleSubmit((v) =>
  mutate({
    ...v,
    bio: v.bio || undefined,
    location: v.location || undefined,
    website: v.website || undefined,
    profileSetupCompleted: true,
  }),
);

const usernameQuery = (name: string) => ({
  queryKey: ["username-available", name],
  queryFn: () => trpc.profile.isUsernameAvailable.query({ username: name }),
  staleTime: 30_000,
});

const debounced = refDebounced(username, 400);
const parsed = computed(() => usernameSchema.safeParse(debounced.value));

const { data: available, isPlaceholderData } = useQuery(
  computed(() => ({
    ...usernameQuery(parsed.value.data ?? ""),
    enabled: parsed.value.success,
    placeholderData: keepPreviousData,
  })),
);

// stays visible while typing, as long as the name is valid
const showStatus = computed(() => usernameSchema.safeParse(username.value).success);

// the shown result belongs to an older value
const isStale = computed(() => debounced.value !== username.value || isPlaceholderData.value);

const { mutate, isPending } = useMutation({
  mutationFn: (input: UpdateProfileInput) => trpc.profile.update.mutate(input),
  onSuccess: async () => {
    await queryClient.invalidateQueries({ queryKey: ["me"] });
    router.push({ name: "home" });
  },
  onError: (err) => (error.value = extractTrpcError(err)),
});

const progressGradients = [
  "linear-gradient(to right, var(--color-blue-accent-700), var(--color-red-accent-500))",
  "linear-gradient(to right, var(--color-red-accent-500), var(--color-red-accent-300))",
];

const secondaryClass =
  "flex-1 text-muted-foreground hover:text-neutral-700 dark:hover:bg-neutral-700/40 dark:hover:text-neutral-300";

const isChecking = ref(false);

function showTaken() {
  step.value = 1;
  queryClient.setQueryData(["username-available", values.username], false);
  setFieldError("username", "This username is taken");
}

async function onSubmit() {
  if (isChecking.value) return;
  error.value = null;
  attempts.value++;
  if (step.value === 2) return finish();

  const results = await Promise.all([validateField("username"), validateField("displayName")]);
  if (!results.every((r) => r.valid)) return;

  isChecking.value = true;
  try {
    const name = usernameSchema.parse(values.username);
    const isFree = await queryClient.fetchQuery(usernameQuery(name));
    if (isFree) step.value = 2;
    else showTaken();
  } catch (err) {
    error.value = extractTrpcError(err);
  } finally {
    isChecking.value = false;
  }
}

const skip = () =>
  mutate({
    username: values.username!,
    displayName: values.displayName!,
    profileSetupCompleted: true,
  });
</script>

<template>
  <div
    class="min-h-[85vh] flex flex-col items-center justify-center bg-background gap-3 px-4 sm:px-3 xs:pb-20 sm:mt-4 transition-colors"
  >
    <Card :class="['w-full max-w-md shadow-2xl xs:py-5', step === 2 && 'sm:pb-3 xs:pb-2']">
      <CardHeader class="pb-2 xs:px-5">
        <!-- Step indicator -->
        <div class="flex items-center gap-2 mb-4">
          <div
            v-for="(background, i) in progressGradients"
            :key="i"
            class="relative h-1.5 flex-1 rounded-full overflow-hidden bg-neutral-200/50 dark:bg-neutral-700/35 transition-colors"
          >
            <div
              class="absolute inset-0 transition-all duration-500"
              :style="{ background, transform: step > i ? 'translateX(0)' : 'translateX(-100%)' }"
            />
          </div>
        </div>

        <p class="text-xs text-muted-foreground uppercase tracking-widest font-medium">
          Step {{ step }} of 2
        </p>
        <h1 class="text-xl font-bold mt-1">
          {{ step === 1 ? "Set up your profile" : "Tell people about yourself" }}
        </h1>
        <p class="text-sm text-muted-foreground mt-1">
          {{
            step === 1
              ? "Choose a username and display name."
              : "Help other artists find and connect with you."
          }}
        </p>
      </CardHeader>

      <CardContent class="xs:px-5">
        <form novalidate class="space-y-5" @submit.prevent="onSubmit">
          <!-- Step 1 -->
          <template v-if="step === 1">
            <div class="space-y-1.5">
              <Label for="username">Username</Label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm"
                  >@</span
                >
                <Input
                  id="username"
                  type="text"
                  class="pl-7"
                  v-model="username"
                  placeholder="yourname"
                  required
                  :disabled="isPending"
                  autocomplete="off"
                  autocorrect="off"
                  autocapitalize="off"
                  spellcheck="false"
                />
              </div>
              <FormError v-if="showError('username')" field="username" :show-error="showError" />
              <p
                v-else-if="showStatus"
                class="transition-opacity text-sm"
                :class="[
                  available === false ? 'text-destructive' : 'text-muted-foreground',
                  isStale && 'opacity-50',
                ]"
              >
                {{
                  available === undefined
                    ? "Checking..."
                    : available
                      ? "Username is available"
                      : "This username is taken"
                }}
              </p>
            </div>

            <FormField field="displayName" label="Display name" :show-error="showError">
              <Input
                id="displayName"
                v-model="displayName"
                placeholder="Your Name"
                :disabled="isPending"
              />
            </FormField>
          </template>

          <!-- Step 2 -->
          <template v-else>
            <FormField field="bio" label="Bio" optional :show-error="showError">
              <Textarea
                id="bio"
                v-model="bio"
                class="max-h-43"
                placeholder="A little about your work and what inspires you..."
                rows="3"
                :disabled="isPending"
              />
              <template #aside>{{ bio?.length ?? 0 }} / 500</template>
            </FormField>

            <FormField field="location" label="Location" optional :show-error="showError">
              <div class="relative">
                <Icon
                  icon="ph:map-pin"
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="location"
                  type="text"
                  class="pl-8"
                  v-model="location"
                  placeholder="City, Country"
                  :disabled="isPending"
                />
              </div>
            </FormField>

            <FormField field="website" label="Website" optional :show-error="showError">
              <div class="relative">
                <Icon
                  icon="ph:link"
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="website"
                  type="url"
                  class="pl-8"
                  v-model="website"
                  placeholder="https://yoursite.com"
                  :disabled="isPending"
                />
              </div>
            </FormField>

            <CommissionToggle v-model="availableForCommissions" :isPending />
          </template>

          <!-- Error -->
          <p v-if="error" role="alert" class="text-sm text-destructive flex items-center gap-1.5">
            <Icon icon="ph:warning-circle" />
            {{ error }}
          </p>

          <!-- Actions -->
          <div class="space-y-2 pt-1">
            <Button
              type="submit"
              class="w-full transition duration-100"
              :disabled="isPending || isChecking"
            >
              <Icon v-if="isPending" icon="ph:spinner" class="animate-spin mr-2" />
              {{
                step === 1
                  ? isChecking
                    ? ""
                    : "Continue"
                  : isPending
                    ? "Saving..."
                    : "Finish setup"
              }}
            </Button>

            <div v-if="step === 2" class="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                :class="secondaryClass"
                :disabled="isPending"
                @click="step = 1"
              >
                <Icon icon="ph:arrow-left" class="mr-1" />
                Back
              </Button>

              <Button
                type="button"
                variant="ghost"
                :class="secondaryClass"
                :disabled="isPending"
                @click="skip"
              >
                Skip for now
                <Icon icon="ph:arrow-right" class="ml-1" />
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>

    <!-- Fine print -->
    <p class="text-xs text-muted-foreground text-center max-w-sm">
      You can update your profile at any time from your settings
    </p>
  </div>
</template>
