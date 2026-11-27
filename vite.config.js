import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      proxy: {
        
        '/api/lba/search': {
        
          target: 'https://api.apprentissage.beta.gouv.fr',
          changeOrigin: true,
         
         rewrite: (chemin) => chemin.replace('/api/lba/search', '/api/job/v1/search'),
          
          headers: { Authorization: `Bearer ${env.LBA_API_KEY}` },
        },
      },
    },
  }
})