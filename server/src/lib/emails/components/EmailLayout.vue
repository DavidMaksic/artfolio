<script setup lang="ts">
defineProps<{ preview: string; logoUrl: string }>();
</script>

<template>
   <Html lang="en">
      <Head>
         <style>
            @import '@maizzle/tailwindcss';

            @theme {
               --breakpoint-xs: 480px;
            }
         </style>
      </Head>

      <Body
         class="m-0 bg-[#f4f4f5] py-[60px] max-xs:bg-transparent max-xs:py-[6px]"
         style="
            font-family:
               -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
         "
      >
         <Preheader>{{ preview }}</Preheader>

         <table
            role="presentation"
            width="100%"
            cellpadding="0"
            cellspacing="0"
            border="0"
         >
            <tr>
               <td align="center">
                  <table
                     role="presentation"
                     width="480"
                     cellpadding="0"
                     cellspacing="0"
                     border="0"
                     class="w-full max-w-[480px]"
                  >
                     <tr>
                        <td align="center" class="pb-[24px]">
                           <img
                              :src="logoUrl"
                              alt="Artfolio"
                              width="95"
                              height="26"
                              class="mx-auto block h-[26px] w-[95px]"
                           />
                        </td>
                     </tr>
                  </table>

                  <table
                     role="presentation"
                     width="480"
                     cellpadding="0"
                     cellspacing="0"
                     border="0"
                     class="w-full max-w-[480px]"
                  >
                     <tr>
                        <td
                           class="rounded-[16px] bg-white p-[40px] max-xs:px-[30px] max-xs:py-[40px]"
                        >
                           <slot />
                        </td>
                     </tr>
                  </table>
               </td>
            </tr>
         </table>
      </Body>
   </Html>
</template>
