import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useApp } from '../contex/AppContext';

export default function IndexScreen() {
  const { auth } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!auth.loading) {
      if (auth.isAuthenticated) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/login');
      }
    }
  }, [auth.loading, auth.isAuthenticated]);

  return <LoadingSpinner />;
}