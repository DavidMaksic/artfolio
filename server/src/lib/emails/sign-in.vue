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
         class="m-0 mb-[12px] text-center text-[24px] text-[#404040] max-xs:text-[20px]"
      >
         Sign in to your account
      </h1>

      <p
         class="m-0 mb-[28px] text-center text-[15px] leading-[24px] text-[#52525b] max-xs:text-[14px] max-xs:leading-[20px]"
      >
         Click the button to sign in instantly, or enter the code below.
      </p>

      <a
         :href="magicLinkUrl"
         class="box-border block w-full rounded-[10px] bg-[#6f6277] px-[15px] py-[12px] text-center text-[17px] font-semibold text-white no-underline"
         style="background-image: linear-gradient(to right, #3e5a7a, #a06a74)"
      >
         Sign in
      </a>

      <div class="my-[20px] rounded-[12px] bg-[#f4f4f5] p-[16px] text-center">
         <p
            class="m-0 text-[28px] font-bold tracking-[10px] text-[#404040] max-xs:text-[26px] max-xs:tracking-[8px]"
            style="font-family: ui-monospace, Menlo, monospace"
         >
            {{ otp }}
         </p>
      </div>

      <p
         class="m-0 text-center text-[13px] text-[#a1a1aa] max-xs:leading-[20px]"
      >
         This code expires in 10 minutes. If you didn't request it, you can
         safely ignore this email.
      </p>
   </EmailLayout>
</template>
