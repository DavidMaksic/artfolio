import { watch, type Ref } from "vue";

const COLORS = {
  light: "#f5f5f5",
  dark: "#171717",
};

export function useNavbarColor(theme: Ref<"light" | "dark">) {
  watch(
    theme,
    (value) => {
      const color = COLORS[value];
      let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.appendChild(meta);
      }

      meta.setAttribute("content", color);
    },
    { immediate: true },
  );
}
