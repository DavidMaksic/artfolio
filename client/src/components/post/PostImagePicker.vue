<script setup lang="ts">
import type { usePostImageEdit } from "@/composables/usePostImageEdit";
import { ref, computed } from "vue";
import { Label } from "@/components/ui/label";
import { Icon } from "@iconify/vue";

type EditImage = ReturnType<typeof usePostImageEdit>["images"]["value"][number];

const props = defineProps<{
  images: EditImage[];
  busy: boolean;
  error?: string | null;
}>();

const emit = defineEmits<{
  add: [files: File[]];
  remove: [index: number];
  reorder: [from: number, to: number];
}>();

const fileInput = ref<HTMLInputElement | null>(null);
const dragFromIndex = ref<number | null>(null);

function handleFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  if (!input.files) return;
  emit("add", Array.from(input.files));
  input.value = "";
}

function handleDrop(e: DragEvent) {
  if (props.busy) return;
  const files = Array.from(e.dataTransfer?.files ?? []).filter((f) => f.type.startsWith("image/"));
  emit("add", files);
}

function onDragStart(index: number) {
  dragFromIndex.value = index;
}

function onDragOver(e: DragEvent, index: number) {
  e.preventDefault();
  if (dragFromIndex.value === null || dragFromIndex.value === index) return;
  emit("reorder", dragFromIndex.value, index);
  dragFromIndex.value = index;
}

function onDragEnd() {
  dragFromIndex.value = null;
}

const gridClass = computed(() => {
  const count = props.images.length;
  if (count === 1) return "grid-single";
  if (count === 2) return "grid-two";
  if (count === 3) return "grid-three";
  return "grid-many";
});

// Preview URL — existing images use their Cloudinary URL, pending use the blob URL
function previewUrl(img: EditImage) {
  return img.kind === "existing" ? img.imageUrl : img.preview;
}
</script>

<template>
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
          @click.stop="emit('remove', index)"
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
      @drop.prevent="handleDrop"
      @dragover.prevent
      @click="!busy && fileInput?.click()"
    >
      <Icon
        icon="ph:image-square-duotone"
        :class="['mx-auto text-muted-foreground mb-1', images.length > 0 ? 'text-2xl' : 'text-4xl']"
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

    <p v-if="error" role="alert" class="text-sm text-destructive flex items-center gap-1.5">
      <Icon icon="ph:warning-circle" />
      {{ error }}
    </p>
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
