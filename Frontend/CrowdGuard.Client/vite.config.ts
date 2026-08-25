import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      // Proxy SignalR WebSockets to your .NET app
      "/crowdHub": {
        target: "http://localhost:5017",
        changeOrigin: true,
        ws: true, // This is strictly required for SignalR
      },
      // Proxy standard API controller requests (if you use them)
      "/api": {
        target: "http://localhost:5017",
        changeOrigin: true,
      },
      // Proxy Python YOLO MJPEG video stream
      "/video_feed": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
