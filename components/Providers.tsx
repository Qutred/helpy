'use client';

import { AuthProvider } from '@/components/Auth/AuthProvider';
import I18nProvider from '@/components/I18nProvider';
import { type ReactNode } from 'react';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <AuthProvider>{children}</AuthProvider>
    </I18nProvider>
  );
}
