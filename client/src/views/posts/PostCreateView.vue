<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from "vue";
import { validatePostDraft, type PostErrors } from "@/lib/post-validation";
import { usePostImageUpload } from "@/composables/usePostImageUpload";
import { useQueryClient } from "@tanstack/vue-query";
import { useFeedStore } from "@/stores/feed.store";
import { useRouter } from "vue-router";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import CategoryCombobox from "@/components/CategoryCombobox.vue";
import TagSuggestInput from "@/components/TagSuggestInput.vue";

const router = useRouter();
const queryClient = useQueryClient();
const feedStore = useFeedStore();

const {
  images,
  error: uploadError,
  addImages,
  removeImage,
  reorderImages,
  reset,
} = usePostImageUpload();

const description = ref("");
const categoryId = ref("");
const tags = ref<string[]>([]);
const submitError = ref<string | null>(null);
const categories = ref<{ id: string; name: string; slug: string }[]>([]);

const dragFromIndex = ref<number | null>(null);

const errors = ref<PostErrors>({});
const hasAttempted = ref(false);

onMounted(async () => {
  try {
    categories.value = await trpc.tag.getCategories.query();
  } catch {
    submitError.value = "Couldn't load categories. Please refresh and try again.";
  }
});

onMounted(async () => {
  categories.value = await trpc.tag.getCategories.query();
});

function currentDraft() {
  return {
    files: images.value.map(({ file, order }) => ({ file, order })),
    description: description.value.trim(),
    categoryId: categoryId.value,
    tags: tags.value,
  };
}

function validate() {
  const result = validatePostDraft(currentDraft());
  errors.value = result.success ? {} : result.errors;
  return result.success;
}

// After the first failed attempt, errors update live and disappear as the user fixes them
watch([images, description, categoryId, tags], () => hasAttempted.value && validate(), {
  deep: true,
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

// Grid layout based on image count
const gridClass = computed(() => {
  const count = images.value.length;
  if (count === 1) return "grid-single";
  if (count === 2) return "grid-two";
  if (count === 3) return "grid-three";
  return "grid-many";
});

// A pending post (uploading, or failed and awaiting retry) locks the form
const isSubmitting = computed(() => !!feedStore.pendingPost);

const descriptionTooLong = computed(() => description.value.length > 2000);

function handleSubmit() {
  if (isSubmitting.value) return;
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

  const category = categories.value.find((c) => c.id === categoryId.value);
  if (!category) {
    errors.value = { categoryId: "That category is no longer available" };
    return;
  }

  feedStore.startPosting({ ...currentDraft(), category, files: currentDraft().files }, queryClient);
  reset();
  router.push({ name: "home" });
}
</script>

<template>
  <div
    class="min-h-screen pt-4 sm:pt-0 pb-20 flex flex-col bg-neutral-100 gap-4 sm:gap-2 px-8 xs:px-5 max-w-xl mx-auto"
  >
    <div class="flex items-center gap-2">
      <Button variant="ghost" size="icon" @click="router.back()">
        <Icon icon="ph:arrow-left" class="size-5 mt-0.5" />
      </Button>
      <h1 class="text-xl font-bold">New Post</h1>
    </div>

    <Card>
      <CardContent>
        <form class="space-y-5" @submit.prevent="handleSubmit">
          <!-- Image Upload -->
          <div class="space-y-2" :data-invalid="!!errors.files">
            <Label>Images</Label>

            <!-- Grid -->
            <div v-if="images.length > 0" :class="['image-grid', gridClass]">
              <div
                v-for="(image, index) in images"
                :key="image.preview"
                class="image-cell transition duration"
                :class="{
                  'image-cell--large': gridClass === 'grid-three' && index === 0,
                  'opacity-50 cursor-not-allowed!': isSubmitting,
                  group: !isSubmitting,
                }"
                :draggable="!isSubmitting"
                @dragstart="!isSubmitting && onDragStart(index)"
                @dragover="!isSubmitting && onDragOver($event, index)"
                @dragend="!isSubmitting && onDragEnd()"
              >
                <img :src="image.preview" class="size-full object-cover" />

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
                  :disabled="isSubmitting"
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
                errors.files && 'border-destructive bg-destructive/5',
                isSubmitting
                  ? 'opacity-50 cursor-not-allowed'
                  : 'cursor-default hover:border-neutral-400/60 hover:bg-neutral-100',
                images.length > 0 ? 'py-3' : 'py-24 sm:py-14',
              ]"
              @drop="!isSubmitting && handleDrop($event)"
              @dragover.prevent
              @click="!isSubmitting && ($refs.fileInput as HTMLInputElement).click()"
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
              <p v-if="images.length === 0" class="text-xs text-muted-foreground mt-1">
                Up to 10 images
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
              rows="4"
              v-model="description"
              placeholder="Tell people about this work..."
              :disabled="isSubmitting"
              :aria-invalid="!!errors.description"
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
              :disabled="isSubmitting"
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
            <TagSuggestInput v-model="tags" :disabled="isSubmitting" />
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
              :disabled="isSubmitting"
              @click="router.back()"
            >
              Cancel
            </Button>
            <Button type="submit" class="flex-1 shadow-none" :disabled="isSubmitting">
              <Icon v-if="isSubmitting" icon="ph:spinner" class="animate-spin mr-2" />
              {{ isSubmitting ? "Publishing..." : "Publish" }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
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
