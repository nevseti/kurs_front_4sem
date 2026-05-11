import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/kurs_front_4sem/",
  server: {
    port: 5174,
    host: true,
    open: true,
  },
});
