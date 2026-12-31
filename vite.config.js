import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Browsers from before 2022 do not know svh and lvh. They read the same line with vh first.
const oldBrowsers = {
  postcssPlugin: 'old-browsers',
  Declaration(line) {
    if (!/\d[sl]vh/.test(line.value)) return;
    const older = line.value.replace(/(\d)[sl]vh/g, '$1vh'), before = line.prev();
    if (before?.prop !== line.prop || before.value !== older) line.cloneBefore({ value: older });
  },
};

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  css: { postcss: { plugins: [oldBrowsers] } },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: isSsrBuild ? false : 'esbuild',
    // The page builder reads the manifest to find the script of the project pages, then removes it.
    manifest: !isSsrBuild,
    rollupOptions: {
      input: isSsrBuild ? undefined : { index: 'index.html', work: 'src/work.jsx' },
      output: {
        manualChunks: isSsrBuild ? undefined : {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
}))
