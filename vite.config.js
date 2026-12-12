import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [{
    name: 'modelo-del-chaman',
    handleHotUpdate({ file,server }) {
      if (!file.endsWith('/orco-chaman/modelo.glb')) return;
      server.ws.send({type:'full-reload'});
      return [];
    },
  }],
  server: {
    watch: { ignored: ['**/.preview/**', '**/.pnpm-store/**', '**/*.blend*', '**/.pendiente.glb'] },
  },
});
