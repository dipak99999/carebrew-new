import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Unified portal's own source
      '@': path.resolve(__dirname, './src'),
      // Cross-portal page imports (pages use @/ internally, which resolves to unified src)
      '@doctor-pages': path.resolve(__dirname, '../../DOCTOR-PORTAL/client/src/pages'),
      '@hospital-pages': path.resolve(__dirname, '../../HOSPITAL-ADMIN-PORTAL/client/src/pages'),
      '@mgmt-pages': path.resolve(__dirname, '../../HOSPITAL-MANAGEMENT-PORTAL/client/src/pages'),
      '@patient-pages': path.resolve(__dirname, '../../PATIENT-PORTAL/client/src/pages'),
    },
  },
  server: {
    port: 8010,
    open: true,
  },
});
