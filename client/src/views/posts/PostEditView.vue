<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { extractTrpcError } from "@/lib/trpc-error";
import { useConfirmLeave } from "@/composables/useConfirmLeave";
import { useEditPostForm } from "@/composables/useEditPostForm";
import { useUpdatePost } from "@/composables/useUpdatePost";
import { useFormErrors } from "@/composables/useFormErrors";
import { useQuery } from "@tanstack/vue-query";
import { computed } from "vue";
import { motion } from "motion-v";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import CategoryCombobox from "@/components/CategoryCombobox.vue";
import PostEditSkeleton from "@/components/post/PostEditSkeleton.vue";
import PostImagePicker from "@/components/post/PostImagePicker.vue";
import TagSuggestInput from "@/components/TagSuggestInput.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import PageHeader from "@/components/PageHeader.vue";
import FormError from "@/components/FormError.vue";
import FormField from "@/components/FormField.vue";

const route = useRoute();
const router = useRouter();
const postId = computed(() => route.params.id as string);

const form = useEditPostForm(postId);
const {
  images,
  isUploading,
  error: uploadError,
  addImages,
  removeImage,
  reorderImages,
  description,
  categoryId,
  tags,
  isReady,
  isError,
  isDirty,
  markSaved,
  handleSubmit,
  submitCount,
  errors,
} = form;

const { showError, itemErrors, imagesError } = useFormErrors(errors, submitCount, uploadError);

const { data: categories, isError: categoriesError } = useQuery({
  queryKey: ["categories"],
  queryFn: () => trpc.tag.getCategories.query(),
});

const { mutate: updatePost, isPending: isSubmitting, error } = useUpdatePost(form);
const submitError = computed(() => (error.value ? extractTrpcError(error.value) : null));
const busy = computed(() => isUploading.value || isSubmitting.value);

const { dialogOpen, confirmLeave } = useConfirmLeave({
  isDirty,
  isSubmitting,
});

const onSubmit = handleSubmit(() => {
  if (busy.value) return;

  updatePost(
    {
      id: postId.value,
      description: description.value.trim(),
      categoryId: categoryId.value,
      tags: [...tags.value],
      category: categories.value?.find((c) => c.id === categoryId.value),
    },
    {
      onSuccess: () => {
        markSaved();
        router.back();
      },
    },
  );
});
</script>

<template>
  <div
    class="min-h-screen pt-4 sm:pt-2.5 pb-20 flex flex-col bg-background gap-4 sm:gap-2 px-8 xs:px-3 max-w-xl mx-auto transition-colors"
  >
    <PageHeader title="Edit post" />

    <!-- Error -->
    <div v-if="!isReady && isError" class="flex flex-col items-center gap-3 text-center py-24">
      <Icon icon="ph:image-broken" class="text-5xl text-muted-foreground" />
      <p class="text-lg font-semibold">Post not found</p>
      <Button variant="ghost" @click="router.back()">Go back</Button>
    </div>

    <!-- Loading -->
    <PostEditSkeleton v-else-if="!isReady" />

    <motion.div
      v-else
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :exit="{ opacity: 0 }"
      :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
    >
      <Card class="mt-2 xs:py-5">
        <CardContent class="xs:px-5">
          <form class="space-y-5" @submit.prevent="onSubmit">
            <PostImagePicker
              :images="images"
              :busy="busy"
              :error="imagesError"
              @add="addImages"
              @remove="removeImage"
              @reorder="reorderImages"
            >
              <FormError field="images" :show-error="() => imagesError" />
            </PostImagePicker>

            <!-- Description -->
            <FormField field="description" label="Description" :show-error="showError">
              <Textarea
                id="description"
                v-model="description"
                class="text-sm max-h-43"
                placeholder="Tell people about this work..."
                :disabled="busy"
                rows="4"
              />
              <template #aside>{{ description?.length ?? 0 }} / 2000</template>
            </FormField>

            <!-- Category -->
            <FormField field="categoryId" label="Category" :show-error="showError">
              <CategoryCombobox
                id="categoryId"
                v-model="categoryId"
                :categories="categories ?? []"
                :disabled="busy"
              />
              <p v-if="categoriesError" role="alert" class="text-sm text-destructive">
                Couldn’t load categories. Refresh to try again.
              </p>
            </FormField>

            <!-- Tags -->
            <FormField field="tags" label="Tags" :show-error="showError" :item-errors="itemErrors">
              <TagSuggestInput id="tags" v-model="tags" :disabled="busy" />
            </FormField>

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
              <Button type="submit" class="flex-1 shadow-none" :disabled="busy">
                <Icon v-if="isSubmitting" icon="ph:spinner" class="animate-spin mr-2" />
                {{ isSubmitting ? "Saving..." : "Save changes" }}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>

    <ConfirmDialog
      v-model:open="dialogOpen"
      title="Discard your changes?"
      description="You have unsaved changes to this post. If you leave now, they will be lost."
      cancel-label="Keep editing"
      confirm-label="Discard changes"
      @confirm="confirmLeave"
    />
  </div>
</template>
