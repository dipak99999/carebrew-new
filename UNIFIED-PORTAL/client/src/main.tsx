import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { PortalProvider } from '@/contexts/PortalContext';
import { MenuProvider } from '@/contexts/MenuContext';
import App from './App';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60000, refetchOnWindowFocus: false, retry: 1 },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PortalProvider>
          <MenuProvider>
            <App />
            <Toaster position="top-right" richColors theme="dark" />
          </MenuProvider>
        </PortalProvider>
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
