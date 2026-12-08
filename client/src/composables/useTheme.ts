import { ref, watchEffect } from "vue";

type Theme = "light" | "dark";
const KEY = "theme";

function getInitialTheme(): Theme {
  const saved = localStorage.getItem(KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Module-level ref: shared across all components that call useTheme()
const theme = ref<Theme>(getInitialTheme());

watchEffect(() => {
  document.documentElement.classList.toggle("dark", theme.value === "dark");
  localStorage.setItem(KEY, theme.value);
});

export function useTheme() {
  const toggle = () => {
    theme.value = theme.value === "dark" ? "light" : "dark";
  };

  return { theme, toggle };
}
