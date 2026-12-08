<script setup lang="ts">
import { extractTrpcError } from "@/lib/trpc-error";
import { onMounted, ref } from "vue";
import { sendOtpSchema } from "@artfolio/shared";
import { useAuthStore } from "@/stores/auth.store";
import { useMutation } from "@tanstack/vue-query";
import { useRouter } from "vue-router";
import { motion } from "motion-v";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icon } from "@iconify/vue";

import blurred from "/sign-in-image-blurred.webp";
import image from "/sign-in-image.webp";

const router = useRouter();
const auth = useAuthStore();

const email = ref("");
const error = ref<string | null>(null);

const { mutate: submitEmail, isPending } = useMutation({
  mutationFn: (email: string) => auth.requestOtp(email),
  onSuccess: async (_, email) => {
    await router.push({
      name: "auth-verify",
      query: { email },
    });
  },
  onError: (err) => (error.value = extractTrpcError(err)),
});

function handleEmailSubmit() {
  const parsed = sendOtpSchema.safeParse({ email: email.value });
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? "Invalid input";
    return;
  }
  error.value = null;
  submitEmail(parsed.data.email);
}

const imageRef = ref<HTMLImageElement | null>(null);
const loaded = ref(false);

onMounted(() => {
  if (imageRef.value?.complete) loaded.value = true;
});
</script>

<template>
  <div class="grid grid-cols-[1.5fr_2fr] sm:grid-cols-1 items-start">
    <div class="relative h-screen w-full overflow-hidden sm:hidden dark:opacity-85">
      <!-- Placeholder -->
      <img
        :src="blurred"
        alt=""
        class="absolute inset-0 h-full w-full object-cover object-center"
      />

      <!-- Real image -->
      <motion.img
        ref="imageRef"
        :src="image"
        alt=""
        class="absolute inset-0 h-full w-full object-cover object-center"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: loaded ? 1 : 0 }"
        :transition="{ type: 'tween', duration: 0.3, ease: 'easeOut' }"
        @load="loaded = true"
      />
    </div>

    <span class="absolute left-0 bottom-0 px-3 py-2 text-sm text-neutral-400"
      >Art by Lane Brown</span
    >

    <div
      class="h-screen flex flex-col items-center justify-center bg-background gap-3 px-4 sm:px-3 md:-translate-y-5"
    >
      <!-- Logo -->
      <button
        class="font-logo font-bold text-2xl tracking-tight transition-opacity hover:opacity-70 bg-linear-to-r from-blue-accent-700 to-red-accent-500 dark:from-white sm:dark:from-white/80 dark:to-white sm:dark:to-white/80 styled-text"
        @click="router.push({ name: 'home' })"
      >
        Artfolio
      </button>

      <Card class="w-full max-w-sm shadow-2xl">
        <CardHeader class="pb-3 mr-3">
          <CardTitle class="text-xl">Sign in</CardTitle>
          <CardDescription>Enter your email to receive a sign-in code</CardDescription>
        </CardHeader>

        <CardContent class="space-y-4">
          <!-- Email form -->
          <form class="space-y-3" @submit.prevent="handleEmailSubmit">
            <div class="space-y-1.5">
              <Label for="email">Email address</Label>
              <Input
                id="email"
                v-model="email"
                type="email"
                placeholder="you@example.com"
                autocomplete="email"
                required
                :disabled="isPending"
              />
            </div>

            <p v-if="error" role="alert" class="text-sm text-destructive">
              {{ error }}
            </p>

            <Button type="submit" class="w-full" :disabled="isPending">
              <Icon
                v-if="isPending"
                icon="ph:spinner"
                class="mr-2 text-base animate-spin"
                aria-hidden="true"
              />
              {{ isPending ? "Sending code…" : "Continue with email" }}
            </Button>
          </form>

          <!-- Divider -->
          <div class="relative grid grid-cols-[1fr_auto_1fr] items-center">
            <Separator />
            <div class="relative flex justify-center text-xs uppercase">
              <span class="px-3 text-muted-foreground">or</span>
            </div>
            <Separator />
          </div>

          <!-- OAuth buttons -->
          <div class="space-y-2">
            <Button type="button" variant="outline" class="w-full" @click="auth.signInWithGoogle()">
              <Icon icon="logos:google-icon" class="mr-2 text-base" aria-hidden="true" />
              Continue with Google
            </Button>

            <Button
              type="button"
              variant="outline"
              class="w-full"
              @click="auth.signInWithDiscord()"
            >
              <Icon icon="logos:discord-icon" class="mr-2 text-base" aria-hidden="true" />
              Continue with Discord
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
