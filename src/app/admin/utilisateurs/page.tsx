'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';

export default function UsersAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const load = () =>
    api<{ data: any[] }>('/admin/users?limit=50').then((r) => setItems(r.data ?? []));
  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h1 className="display text-3xl">Utilisateurs</h1>
      <div className="mt-4 space-y-3">
        {items.map((u) => (
          <div key={u.id} className="flex items-center justify-between rounded-3xl bg-white p-4 ring-1 ring-line">
            <div>
              <p className="font-semibold">
                {u.firstName} {u.lastName}
              </p>
              <p className="text-sm text-muted">
                {u.phone} · {u.role}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={u.isActive ? 'ok' : 'bad'}>{u.isActive ? 'Actif' : 'Inactif'}</Badge>
              <Button
                variant="ghost"
                onClick={async () => {
                  await api(`/admin/users/${u.id}/status`, {
                    method: 'PATCH',
                    body: JSON.stringify({ isActive: !u.isActive }),
                  });
                  load();
                }}
              >
                {u.isActive ? 'Désactiver' : 'Activer'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
