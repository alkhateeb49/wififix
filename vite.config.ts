import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// GitHub Pages يخدم الموقع من /wififix/
export default defineConfig(({ command }) => ({ base: command === 'build' ? '/wififix/' : '/', plugins: [react()] }));
