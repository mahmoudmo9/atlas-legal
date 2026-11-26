import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base نسبی: هم روی GitHub Pages (زیرمسیر مخزن) و هم روی دامنه اختصاصی کار می‌کند
export default defineConfig({
  plugins: [react()],
  base: "./",
});
