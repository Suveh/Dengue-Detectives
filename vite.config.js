import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps asset paths relative, so the build works on Firebase Hosting and in a sub-folder
export default defineConfig({ plugins: [react()], base: './' })
