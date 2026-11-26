<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onBeforeUnmount } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { extractFieldErrors, extractTrpcError } from "@/lib/trpc-error";
import { validatePostEdit, type PostErrors } from "@/lib/post-validation";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { usePostImageEdit } from "@/composables/usePostImageEdit";
import { motion } from "motion-v";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import {
  AlertDialog,
  AlertDialogTitle,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";

import CategoryCombobox from "@/components/CategoryCombobox.vue";
import TagSuggestInput from "@/components/TagSuggestInput.vue";

const route = useRoute();
const router = useRouter();
const queryClient = useQueryClient();
const postId = computed(() => route.params.id as string);

const {
  images,
  removedImageIds,
  isUploading,
  error: uploadError,
  initFromExisting,
  addImages,
  removeImage,
  reorderImages,
  uploadAndCollect,
} = usePostImageEdit();

const description = ref("");
const categoryId = ref("");
const tags = ref<string[]>([]);
const categories = ref<{ id: string; name: string; slug: string }[]>([]);
const submitError = ref<string | null>(null);
const isSubmitting = ref(false);
const dragFromIndex = ref<number | null>(null);

const errors = ref<PostErrors>({});
const hasAttempted = ref(false);
const busy = computed(() => isUploading.value || isSubmitting.value);

const leaveDialogOpen = ref(false);
const isSaved = ref(false);
const allowLeave = ref(false);

const startPosition = router.options.history.state.position as number;
let pendingTo: string | null = null;
let pendingDelta = 0;

// Prompt only for real unsaved edits, never during or after a save
const shouldGuard = computed(
  () => isDirty.value && !isSaved.value && !isSubmitting.value && !allowLeave.value,
);

onBeforeRouteLeave((to) => {
  if (!shouldGuard.value) return true;
  pendingDelta = (router.options.history.state.position as number) - startPosition;
  pendingTo = to.fullPath;
  leaveDialogOpen.value = true;
  return false;
});

function leave() {
  if (shouldGuard.value) {
    pendingTo = null;
    pendingDelta = 0;
    leaveDialogOpen.value = true;
    return;
  }
  router.back();
}

async function confirmLeave() {
  const target = pendingTo;
  const delta = pendingDelta;
  pendingTo = null;
  pendingDelta = 0;

  allowLeave.value = true;

  if (delta !== 0) {
    router.go(delta);
  } else if (target) {
    try {
      await router.push(target);
    } catch {
      allowLeave.value = false;
    }
  } else {
    router.back();
  }
}

// Tab close, refresh, or typing a new URL. Browsers show their own generic prompt here.
function onBeforeUnload(e: BeforeUnloadEvent) {
  if (!shouldGuard.value) return;
  e.preventDefault();
}
onMounted(() => window.addEventListener("beforeunload", onBeforeUnload));
onBeforeUnmount(() => window.removeEventListener("beforeunload", onBeforeUnload));

// Snapshot taken when the post loads, used to detect "no changes"
const initial = ref("");
function snapshot() {
  return JSON.stringify({
    d: description.value.trim(),
    c: categoryId.value,
    t: tags.value,
    i: images.value.map((i) => (i.kind === "existing" ? i.id : i.preview)),
    r: removedImageIds.value,
  });
}
const isDirty = computed(() => snapshot() !== initial.value);

const {
  data: post,
  isPending,
  isError,
} = useQuery({
  queryKey: computed(() => ["post", postId.value]),
  queryFn: () => trpc.post.getById.query({ id: postId.value }),
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
});

// Pre-populate form once post loads
watch(
  post,
  (p) => {
    if (!p) return;
    description.value = p.description ?? "";
    categoryId.value = p.categoryId;
    tags.value = p.tags.map((t) => t.name);
    initFromExisting(p.images);
    initial.value = snapshot();
  },
  { immediate: true },
);

onMounted(async () => {
  try {
    categories.value = await trpc.tag.getCategories.query();
  } catch {
    submitError.value = "Couldn't load categories. Please refresh and try again.";
  }
});

function handleFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  if (!input.files) return;
  addImages(Array.from(input.files));
  input.value = "";
}

function handleDrop(e: DragEvent) {
  e.preventDefault();
  if (busy.value) return;

  const files = Array.from(e.dataTransfer?.files ?? []).filter((f) => f.type.startsWith("image/"));
  addImages(files);
}

function onDragStart(index: number) {
  if (busy.value) return;
  dragFromIndex.value = index;
}

function onDragOver(e: DragEvent, index: number) {
  e.preventDefault();
  if (busy.value || dragFromIndex.value === null || dragFromIndex.value === index) return;
  reorderImages(dragFromIndex.value, index);
  dragFromIndex.value = index;
}

// Never guarded: it must always clear the drag state
function onDragEnd() {
  dragFromIndex.value = null;
}
const gridClass = computed(() => {
  const count = images.value.length;
  if (count === 1) return "grid-single";
  if (count === 2) return "grid-two";
  if (count === 3) return "grid-three";
  return "grid-many";
});

// Preview URL — existing images use their Cloudinary URL, pending use the blob URL
function previewUrl(img: (typeof images.value)[number]) {
  return img.kind === "existing" ? img.imageUrl : img.preview;
}

function currentDraft() {
  return {
    files: images.value.map((i) => ({ file: i.kind === "existing" ? undefined : i.file })),
    description: description.value.trim(),
    categoryId: categoryId.value,
    tags: tags.value,
  };
}

function validate() {
  const result = validatePostEdit(currentDraft());
  const next: PostErrors = result.success ? {} : { ...result.errors };

  // Post's category may have been removed since it was created
  if (
    !next.categoryId &&
    categories.value.length &&
    !categories.value.some((c) => c.id === categoryId.value)
  ) {
    next.categoryId = "That category is no longer available. Please pick another.";
  }
  errors.value = next;
  return Object.keys(next).length === 0;
}

// Image problems (oversize, not an image) show immediately; the rest after the first submit
watch(
  images,
  () => {
    if (hasAttempted.value) return validate();
    const r = validatePostEdit(currentDraft());
    errors.value = !r.success && r.errors.files ? { files: r.errors.files } : {};
  },
  { deep: true },
);

watch([description, categoryId, tags], () => hasAttempted.value && validate(), { deep: true });

const descriptionTooLong = computed(() => description.value.length > 2000);

async function handleSubmit() {
  if (busy.value) return;
  hasAttempted.value = true;
  submitError.value = null;

  if (!validate()) {
    nextTick(() =>
      document
        .querySelector('[data-invalid="true"]')
        ?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
    return;
  }
  if (!isDirty.value) return router.back(); // nothing to save

  isSubmitting.value = true;
  try {
    const finalImages = await uploadAndCollect();

    await trpc.post.update.mutate({
      id: postId.value,
      description: description.value.trim() || undefined,
      categoryId: categoryId.value,
      tags: tags.value,
      images: finalImages,
      removedImageIds: removedImageIds.value,
    });
  } catch (e) {
    const parsed = extractFieldErrors(e);
    if (parsed) {
      errors.value = parsed.fields;
      submitError.value = parsed.general;
      nextTick(() =>
        document
          .querySelector('[data-invalid="true"]')
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
    } else {
      submitError.value = extractTrpcError(e);
    }
    isSubmitting.value = false;
    return;
  }

  // The post is saved at this point. Cache refresh is best-effort and must not report a failure.
  try {
    const me = await trpc.profile.getMe.query();
    queryClient.invalidateQueries({ queryKey: ["posts", me.username] });
  } catch {}
  queryClient.invalidateQueries({ queryKey: ["post", postId.value] });
  queryClient.invalidateQueries({ queryKey: ["feed"] });
  isSubmitting.value = false;
  isSaved.value = true;
  router.back();
}
</script>

<template>
  <div
    class="min-h-screen pt-4 sm:pt-0 pb-20 flex flex-col bg-neutral-100 gap-4 sm:gap-2 px-8 xs:px-5 max-w-xl mx-auto"
  >
    <div class="flex items-center gap-2">
      <Button variant="ghost" size="icon" @click="leave">
        <Icon icon="ph:arrow-left" class="size-5 mt-0.5" />
      </Button>
      <h1 class="text-xl font-bold">Edit Post</h1>
    </div>

    <template v-if="isPending">
      <Card>
        <CardContent class="space-y-5">
          <!-- Images -->
          <div class="space-y-2">
            <Skeleton class="h-3.5 w-14" />
            <Skeleton class="h-68 w-full rounded-lg" />
          </div>

          <!-- Description -->
          <div class="space-y-1.5">
            <Skeleton class="h-3.5 w-24" />
            <Skeleton class="h-24 w-full rounded-md" />
            <Skeleton class="h-3 w-16 ml-auto" />
          </div>

          <!-- Category -->
          <div class="space-y-1.5">
            <Skeleton class="h-3.5 w-20" />
            <Skeleton class="h-10 w-full rounded-md" />
          </div>

          <!-- Tags -->
          <div class="space-y-1.5">
            <Skeleton class="h-3.5 w-10" />
            <Skeleton class="h-10 w-full rounded-md" />
            <Skeleton class="h-3 w-40" />
          </div>

          <!-- Buttons -->
          <div class="flex gap-2 pt-1">
            <Skeleton class="h-9 flex-1 rounded-md" />
            <Skeleton class="h-9 flex-1 rounded-md" />
          </div>
        </CardContent>
      </Card>
    </template>

    <div v-else-if="isError" class="flex flex-col items-center gap-3 text-center py-24">
      <Icon icon="ph:image-broken" class="text-5xl text-muted-foreground" />
      <p class="text-lg font-semibold">Post not found</p>
      <Button variant="ghost" @click="router.back()">Go back</Button>
    </div>

    <motion.div
      v-else
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :exit="{ opacity: 0 }"
      :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
    >
      <Card>
        <CardContent>
          <form class="space-y-5" @submit.prevent="handleSubmit">
            <!-- Image Upload -->
            <div class="space-y-2">
              <Label>Images</Label>

              <div v-if="images.length > 0" :class="['image-grid', gridClass]">
                <div
                  v-for="(image, index) in images"
                  :key="image.kind === 'existing' ? image.id : image.preview"
                  class="image-cell transition"
                  :class="{
                    'image-cell--large': gridClass === 'grid-three' && index === 0,
                    'opacity-50 cursor-not-allowed!': busy,
                    group: !busy,
                  }"
                  :draggable="!busy"
                  @dragstart="onDragStart(index)"
                  @dragover="onDragOver($event, index)"
                  @dragend="onDragEnd"
                >
                  <img :src="previewUrl(image)" class="size-full object-cover" />

                  <!-- Hover overlay -->
                  <div
                    class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    :style="{
                      background:
                        'radial-gradient(ellipse at top right, hsl(0 0% 40% / 0.1) 0%, hsl(0 0% 0% / 0.25) 100%)',
                    }"
                  >
                    <Icon icon="ph:arrows-out-cardinal" class="text-white text-2xl" />
                  </div>

                  <!-- Remove button -->
                  <button
                    type="button"
                    class="absolute top-1.5 right-1.5 bg-neutral-400/50 hover:bg-neutral-400/80 rounded-full p-1 transition z-10 disabled:pointer-events-none backdrop-blur-2xl"
                    :disabled="busy"
                    @click.stop="removeImage(index)"
                  >
                    <Icon
                      icon="ph:x-bold"
                      :class="['text-white', images.length > 1 ? 'text-lg' : 'text-xl']"
                    />
                  </button>
                </div>
              </div>

              <!-- Drop zone -->
              <div
                :class="[
                  'border-2 border-dashed rounded-lg text-center transition',
                  errors.files && 'border-destructive bg-destructive/5',
                  busy
                    ? 'opacity-50 cursor-not-allowed'
                    : 'cursor-default hover:border-neutral-400/60 hover:bg-neutral-100',
                  images.length > 0 ? 'py-3' : 'py-24 sm:py-14',
                ]"
                @drop="!busy && handleDrop($event)"
                @dragover.prevent
                @click="!busy && ($refs.fileInput as HTMLInputElement).click()"
              >
                <Icon
                  icon="ph:image-square-duotone"
                  :class="[
                    'mx-auto text-muted-foreground mb-1',
                    images.length > 0 ? 'text-2xl' : 'text-4xl',
                  ]"
                />
                <p class="text-sm text-muted-foreground">
                  {{ images.length > 0 ? "Add more images" : "Drag and drop or click to upload" }}
                </p>
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/*"
                  multiple
                  class="hidden"
                  @change="handleFileChange"
                />
              </div>

              <p
                v-if="errors.files || uploadError"
                role="alert"
                class="text-sm text-destructive flex items-center gap-1.5"
              >
                <Icon icon="ph:warning-circle" />
                {{ errors.files ?? uploadError }}
              </p>
            </div>

            <!-- Description -->
            <div class="relative space-y-1.5" :data-invalid="!!errors.description">
              <Label for="description">Description</Label>
              <Textarea
                class="text-sm"
                id="description"
                v-model="description"
                placeholder="Tell people about this work..."
                :disabled="busy"
                :aria-invalid="!!errors.description"
                rows="4"
              />
              <p
                class="absolute right-0 text-xs text-right"
                :class="descriptionTooLong ? 'text-destructive' : 'text-muted-foreground'"
              >
                {{ description.length }} / 2000
              </p>
              <p
                v-if="errors.description"
                role="alert"
                class="text-sm text-destructive pt-4 flex items-center gap-1.5"
              >
                <Icon icon="ph:warning-circle" />
                {{ errors.description }}
              </p>
            </div>

            <!-- Category -->
            <div class="space-y-1.5" :data-invalid="!!errors.categoryId">
              <Label for="category">Category</Label>
              <CategoryCombobox
                id="category"
                v-model="categoryId"
                :categories="categories"
                :disabled="busy"
                :aria-invalid="!!errors.categoryId"
              />
              <p
                v-if="errors.categoryId"
                role="alert"
                class="text-sm text-destructive flex items-center gap-1.5"
              >
                <Icon icon="ph:warning-circle" />
                {{ errors.categoryId }}
              </p>
            </div>

            <!-- Tags -->
            <div class="space-y-1.5" :data-invalid="!!errors.tags">
              <Label>Tags</Label>
              <TagSuggestInput v-model="tags" :disabled="busy" />
              <p
                v-if="errors.tags"
                role="alert"
                class="text-sm text-destructive flex items-center gap-1.5"
              >
                <Icon icon="ph:warning-circle" />
                {{ errors.tags }}
              </p>
            </div>

            <p
              v-if="submitError"
              role="alert"
              class="text-sm text-destructive flex items-center gap-1.5"
            >
              <Icon icon="ph:warning-circle" />
              {{ submitError }}
            </p>

            <div class="flex gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                class="flex-1"
                :disabled="busy"
                @click="leave"
              >
                Cancel
              </Button>
              <Button type="submit" class="flex-1 shadow-none" :disabled="isSubmitting">
                <Icon v-if="isSubmitting" icon="ph:spinner" class="animate-spin mr-2" />
                {{ isSubmitting ? "Saving..." : "Save changes" }}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>

    <AlertDialog v-model:open="leaveDialogOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
          <AlertDialogDescription>
            You have unsaved changes to this post. If you leave now, they will be lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            class="from-red-700/70 to-red-700/70 hover:from-red-700/80 hover:to-red-700/80"
            @click="confirmLeave"
          >
            Discard changes
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<style scoped>
.image-grid {
  display: grid;
  overflow: hidden;
  gap: 4px;
}

.grid-single {
  grid-template-columns: 1fr;
}

.grid-two {
  grid-template-columns: 1fr 1fr;
  aspect-ratio: 3 / 2;
}

.grid-three {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  aspect-ratio: 3 / 2;
}

.grid-many {
  grid-template-columns: 1fr 1fr;
}

.grid-many .image-cell {
  aspect-ratio: 1 / 1;
}

.image-cell {
  position: relative;
  overflow: hidden;
  cursor: grab;
  border: 1px solid var(--color-neutral-200);
  border-radius: 12px;
  max-height: 40rem;

  @media (max-width: 450px) {
    max-height: 30rem;
  }
}

.image-cell:active {
  cursor: grabbing;
}

.grid-three .image-cell--large {
  grid-row: 1 / 3;
}
</style>
