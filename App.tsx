import React from 'react';
import { RootNavigator } from '@/src/navigation/RootNavigator';
import { QueryProvider } from '@/src/providers/QueryProvider';

export default function App() {
  return (
    <QueryProvider>
      <RootNavigator />
    </QueryProvider>
  );
}
