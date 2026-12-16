'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function RecapRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/diagnostic/vehicule');
  }, [router]);
  return null;
}
