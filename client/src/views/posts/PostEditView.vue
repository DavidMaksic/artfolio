<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { useRoute, useRouter } from "vue-router";
import { usePostImageEdit } from "@/composables/usePostImageEdit";
import { extractTrpcError } from "@/lib/trpc-error";
import { useConfirmLeave } from "@/composables/useConfirmLeave";
import { useFeedStore } from "@/stores/feed.store";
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
const feedStore = useFeedStore();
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
const busy = computed(() => isUploading.value || isSubmitting.value);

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

const { dialogOpen, confirmLeave } = useConfirmLeave({
  isDirty,
  isSubmitting,
});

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
  categories.value = await trpc.tag.getCategories.query();
});

function handleFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  if (!input.files) return;
  addImages(Array.from(input.files));
  input.value = "";
}

function handleDrop(e: DragEvent) {
  e.preventDefault();
  const files = Array.from(e.dataTransfer?.files ?? []).filter((f) => f.type.startsWith("image/"));
  addImages(files);
}

function onDragStart(index: number) {
  dragFromIndex.value = index;
}

function onDragOver(e: DragEvent, index: number) {
  e.preventDefault();
  if (dragFromIndex.value === null || dragFromIndex.value === index) return;
  reorderImages(dragFromIndex.value, index);
  dragFromIndex.value = index;
}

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

async function handleSubmit() {
  isSubmitting.value = true;
  submitError.value = null;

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

    initial.value = snapshot();

    const category = categories.value.find((c) => c.id === categoryId.value);
    const cover = finalImages[0];

    feedStore.patchJustCreatedPost(postId.value, {
      description: description.value.trim() || null,
      categoryId: categoryId.value,
      ...(category && { category }),
      tags: tags.value.map((name) => ({
        id: name,
        name,
        slug: name.toLowerCase().replace(/\s+/g, "-"),
      })),
      imageCount: finalImages.length,
      ...(cover && {
        coverImage: {
          id: crypto.randomUUID(),
          imageUrl: cover.imageUrl,
          publicId: cover.publicId,
          order: 0,
          width: cover.width,
          height: cover.height,
          createdAt: new Date(),
        },
      }),
    });

    const me = await trpc.profile.getMe.query();
    queryClient.invalidateQueries({ queryKey: ["post", postId.value] });
    queryClient.invalidateQueries({ queryKey: ["posts", me.username] });
    queryClient.invalidateQueries({ queryKey: ["feed"] });

    router.back();
  } catch (e) {
    submitError.value = extractTrpcError(e);
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div
    class="min-h-screen pt-4 sm:pt-2.5 pb-20 flex flex-col bg-background gap-4 sm:gap-2 px-8 xs:px-3 max-w-xl mx-auto transition-colors"
  >
    <div class="flex items-center gap-2 sm:hidden">
      <Button variant="ghost" size="icon" @click="router.back()">
        <Icon icon="ph:arrow-left" class="size-5 mt-0.5" />
      </Button>
      <h1 class="text-xl font-bold">Edit Post</h1>
    </div>

    <template v-if="isPending">
      <Card class="mt-2 xs:py-5">
        <CardContent class="space-y-5 xs:px-5">
          <!-- Images -->
          <div class="space-y-2">
            <Skeleton class="h-3.5 w-14" />
            <Skeleton class="h-68 xs:h-44 w-full rounded-lg" />
          </div>

          <!-- Description -->
          <div class="space-y-1.5">
            <Skeleton class="h-3.5 w-24" />
            <Skeleton class="h-24 xs:h-16 w-full rounded-md" />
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
      <Card class="mt-2 xs:py-5">
        <CardContent class="xs:px-5">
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
                  @dragstart="!busy && onDragStart(index)"
                  @dragover="!busy && onDragOver($event, index)"
                  @dragend="!busy && onDragEnd()"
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
                  'border-2 border-dashed rounded-lg text-center transition duration-200',
                  busy
                    ? 'opacity-50 cursor-not-allowed'
                    : 'cursor-default dark:border-neutral-700/80 hover:border-neutral-400/60 dark:hover:border-neutral-600/60 hover:bg-neutral-100 dark:hover:bg-input/30',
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
                v-if="uploadError"
                role="alert"
                class="text-sm text-destructive flex items-center gap-1.5"
              >
                <Icon icon="ph:warning-circle" />
                {{ uploadError }}
              </p>
            </div>

            <!-- Description -->
            <div class="relative space-y-1.5">
              <Label for="description">Description</Label>
              <Textarea
                class="text-sm"
                id="description"
                v-model="description"
                placeholder="Tell people about this work..."
                :disabled="busy"
                rows="4"
              />
              <p class="absolute right-0 text-xs text-muted-foreground text-right">
                {{ description.length }} / 2000
              </p>
            </div>

            <!-- Category -->
            <div class="space-y-1.5">
              <Label for="category">Category</Label>
              <CategoryCombobox
                id="category"
                v-model="categoryId"
                :categories="categories"
                :disabled="busy"
              />
            </div>

            <!-- Tags -->
            <div class="space-y-1.5">
              <Label>Tags</Label>
              <TagSuggestInput v-model="tags" :disabled="busy" />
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
                @click="router.back()"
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

    <AlertDialog v-model:open="dialogOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
          <AlertDialogDescription>
            You have unsaved changes to this post. If you leave now, they will be lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction variant="destructive" @click="confirmLeave">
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
  border: 1px solid var(--color-border);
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
