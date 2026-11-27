<script setup lang="ts">
import EmailLayout from './components/EmailLayout.vue';

defineProps<{ url: string; logoUrl: string; preview: string }>();
</script>

<template>
   <EmailLayout :preview="preview" :logo-url="logoUrl">
      <h1
         class="m-0 mb-[12px] text-center text-[24px] text-[#404040] xs:text-[20px]"
      >
         Welcome 🎨
      </h1>

      <p
         class="m-0 mb-[28px] xs:mb-[26px] text-center text-[15px] leading-[24px] text-[#52525b] xs:text-[12px] xs:leading-[18px]"
      >
         Your account is verified. Upload your first piece and start sharing
         your work with the world.
      </p>

      <a
         :href="url"
         class="box-border block w-full rounded-[10px] bg-[#6f6277] px-[15px] pt-[12px] pb-[15px] text-center text-[20px] xs:text-[16px] font-semibold text-white no-underline"
         style="background-image: linear-gradient(to right, #3e5a7a, #a06a74)"
      >
         Open your portfolio
      </a>

      <p
         class="m-0 mt-[20px] text-center text-[13px] text-[#a1a1aa] xs:text-[10px] xs:leading-[16px]"
      >
         Questions? Just reply to this email and we'll help out.
      </p>
   </EmailLayout>
</template>
