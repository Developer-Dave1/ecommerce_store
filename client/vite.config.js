import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/login': 'http://localhost:3000',
      '/signup': 'http://localhost:3000',
      '/session': 'http://localhost:3000',
      '/logout': 'http://localhost:3000',
      '/products': 'http://localhost:3000',
      '/admin': 'http://localhost:3000',
      '/api/cart': {
        target: 'http://localhost:3000',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      '/images': 'http://localhost:3000',
    },
  },
});
