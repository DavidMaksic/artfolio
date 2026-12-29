<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { usePostImageUpload } from "@/composables/usePostImageUpload";
import { useConfirmLeave } from "@/composables/useConfirmLeave";
import { useQueryClient } from "@tanstack/vue-query";
import { useFeedStore } from "@/stores/feed.store";
import { useRouter } from "vue-router";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import PostImageUploader from "@/components/PostImageUploader.vue";
import CategoryCombobox from "@/components/CategoryCombobox.vue";
import TagSuggestInput from "@/components/TagSuggestInput.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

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

const isDirty = computed(
  () =>
    images.value.length > 0 ||
    description.value.trim().length > 0 ||
    categoryId.value !== "" ||
    tags.value.length > 0,
);

function resetForm() {
  images.value = [];
  description.value = "";
  categoryId.value = "";
  tags.value = [];
}

// A pending post (uploading, or failed and awaiting retry) locks the form
const isSubmitting = computed(() => !!feedStore.pendingPost);

const { dialogOpen, confirmLeave } = useConfirmLeave({ isDirty, isSubmitting });

onMounted(async () => {
  categories.value = await trpc.tag.getCategories.query();
});

function handleSubmit() {
  const category = categories.value.find((c) => c.id === categoryId.value);
  if (!category) return;

  feedStore.startPosting(
    {
      files: images.value.map(({ file, order }) => ({ file, order })),
      description: description.value.trim(),
      categoryId: categoryId.value,
      category,
      tags: [...tags.value],
    },
    queryClient,
  );

  reset(); // revokes the preview URLs; the store holds the File objects
  resetForm();
  router.push({ name: "home" });
}
</script>

<template>
  <div
    class="min-h-screen pt-4 sm:pt-2.5 pb-20 flex flex-col bg-background transition-colors gap-4 sm:gap-2 px-8 xs:px-3 max-w-xl mx-auto"
  >
    <div class="flex items-center gap-2 sm:hidden">
      <Button variant="ghost" size="icon" @click="router.back()">
        <Icon icon="ph:arrow-left" class="size-5 mt-0.5" />
      </Button>
      <h1 class="text-xl font-bold">New Post</h1>
    </div>

    <Card class="mt-2 xs:py-5">
      <CardContent class="xs:px-5">
        <form class="space-y-5" @submit.prevent="handleSubmit">
          <PostImageUploader
            :images="images"
            :error="uploadError"
            :disabled="isSubmitting"
            @add="addImages"
            @remove="removeImage"
            @reorder="reorderImages"
          />

          <!-- Description -->
          <div class="relative space-y-1.5">
            <Label for="description">Description</Label>
            <Textarea
              class="text-sm"
              id="description"
              v-model="description"
              placeholder="Tell people about this work..."
              :disabled="isSubmitting"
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
              :disabled="isSubmitting"
            />
          </div>

          <!-- Tags -->
          <div class="space-y-1.5">
            <Label>Tags</Label>
            <TagSuggestInput v-model="tags" :disabled="isSubmitting" />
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

  <ConfirmDialog
    v-model:open="dialogOpen"
    title="Discard your post?"
    description="You haven't published this post yet. If you leave, it will be lost."
    cancel-label="Keep editing"
    confirm-label="Discard post"
    @confirm="confirmLeave"
  />
</template>
