'use client';
import { AppProvider } from '@/lib/AppContext';

// This wrapper exists purely to bridge the server layout → client provider boundary.
export default function Providers({ children }) {
  return <AppProvider>{children}</AppProvider>;
}
