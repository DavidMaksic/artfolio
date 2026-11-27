<script setup lang="ts">
import EmailLayout from './components/EmailLayout.vue';

defineProps<{
   otp: string;
   magicLinkUrl: string;
   logoUrl: string;
   preview: string;
}>();
</script>

<template>
   <EmailLayout :preview="preview" :logo-url="logoUrl">
      <h1
         class="m-0 mb-[12px] text-center text-[24px] text-[#404040] xs:text-[20px]"
      >
         Sign in to your account
      </h1>

      <p
         class="m-0 mb-[28px] text-center text-[15px] leading-[24px] text-[#52525b] xs:text-[12px] xs:leading-[18px]"
      >
         Click the button to sign in instantly, or enter the code below.
      </p>

      <a
         :href="magicLinkUrl"
         class="box-border block w-full rounded-[10px] bg-[#6f6277] px-[15px] py-[12px] text-center text-[20px] xs:text-[18px] font-semibold text-white no-underline"
         style="background-image: linear-gradient(to right, #3e5a7a, #a06a74)"
      >
         Sign in
      </a>

      <div
         class="my-[16px] rounded-[12px] bg-[#f4f4f5] p-[10px] xs:p-[14px] text-center"
      >
         <p
            class="m-0 text-[28px] font-bold tracking-[12px] text-[#404040] xs:text-[22px] xs:tracking-[10px]"
            style="font-family: ui-monospace, Menlo, monospace"
         >
            {{ otp }}
         </p>
      </div>

      <p
         class="mt-4 text-center text-[13px] text-[#a1a1aa] xs:text-[10px] xs:leading-[16px]"
      >
         This code expires in 10 minutes. If you didn't request it, you can
         safely ignore this email.
      </p>
   </EmailLayout>
</template>
