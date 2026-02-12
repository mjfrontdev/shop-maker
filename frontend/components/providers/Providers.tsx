'use client';

import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './ThemeProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            fontFamily: 'Vazirmatn, Tahoma, sans-serif',
            direction: 'rtl',
          },
        }}
      />
    </ThemeProvider>
  );
}
