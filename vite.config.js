import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: './index.html',
        p5Demo: './src/p5/index.html',
        threeDemo: './src/three/index.html',
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
})
