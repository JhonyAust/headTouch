import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const apiUrl = process.env.VITE_API_BASE_URL || loadEnv(mode, __dirname).VITE_API_BASE_URL || "http://localhost:5000";
  // In production vercel.json forwards /api to the server; this does the same on this computer.
  const proxy = { "/api": { target: apiUrl, changeOrigin: true } };

  return {
    plugins: [react()],
    resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
    server: { proxy },
    preview: { proxy },
    build: {
      target: ["es2020", "safari14"],
      rollupOptions: {
        output: {
          // Libraries change rarely, so returning visitors keep them cached between releases.
          manualChunks: { react: ["react", "react-dom", "react-router-dom"], state: ["@reduxjs/toolkit", "react-redux"] },
        },
      },
    },
  };
});
