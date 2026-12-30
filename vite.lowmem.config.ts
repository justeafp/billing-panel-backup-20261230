import babel from '@rolldown/plugin-babel';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import base from './vite.config';

const b = base as any;

// Varian build hemat memori: tanpa plugin kompresi (brotli/gzip tidak dipakai nginx),
// dan transform file dijalankan satu per satu agar puncak memori rendah.
export default {
    ...b,
    plugins: [
        react(),
        babel({ plugins: ['babel-plugin-macros', 'babel-plugin-styled-components'] }),
        laravel({ input: 'resources/scripts/index.tsx' }),
    ],
    build: {
        ...b.build,
        minify: false,
        cssMinify: false,
        reportCompressedSize: false,
        sourcemap: false,
        rollupOptions: {
            ...b.build?.rollupOptions,
            maxParallelFileOps: 1,
        },
    },
};
