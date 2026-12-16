'use client';

import { api } from '@/lib/api';
import { formatDate, formatTime } from '@/lib/format';
import { useEffect, useState } from 'react';

export default function LogsPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    api<any[]>('/admin/audit-logs').then(setItems);
  }, []);
  return (
    <div>
      <h1 className="display text-3xl">Journaux</h1>
      <div className="mt-4 space-y-2">
        {items.map((l) => (
          <div key={l.id} className="rounded-2xl bg-white p-3 text-sm ring-1 ring-line">
            <span className="font-semibold">{l.action}</span> · {l.entityType} · {l.user?.email ?? 'système'} ·{' '}
            {formatDate(l.createdAt)} {formatTime(l.createdAt)}
          </div>
        ))}
      </div>
    </div>
  );
}
