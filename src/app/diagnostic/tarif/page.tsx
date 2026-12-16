'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function TarifRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/diagnostic/creneaux');
  }, [router]);
  return null;
}
