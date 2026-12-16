'use client';

import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/loader';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { api } from '@/lib/api';
import { formatCfa } from '@/lib/format';
import { mediaUrl } from '@/lib/media';
import { FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';

const emptyForm = {
  name: '',
  reference: '',
  brand: '',
  description: '',
  categoryId: '',
  sellingPrice: '',
  purchasePrice: '',
  stockQuantity: '0',
  minStock: '2',
  availabilityType: 'IN_STOCK',
  imageUrl: '',
  isActive: true,
};

type Product = {
  id: string;
  name: string;
  slug: string;
  brand: string;
  reference: string;
  description?: string;
  sellingPrice: number;
  purchasePrice?: number;
  stockQuantity: number;
  minStock?: number;
  availabilityType: string;
  isActive?: boolean;
  category?: { id: string; name: string };
  images?: { id: string; imageUrl: string; isPrimary: boolean }[];
};

function toForm(p: Product) {
  return {
    name: p.name,
    reference: p.reference,
    brand: p.brand,
    description: p.description ?? '',
    categoryId: p.category?.id ?? '',
    sellingPrice: String(p.sellingPrice ?? ''),
    purchasePrice: String(p.purchasePrice ?? ''),
    stockQuantity: String(p.stockQuantity ?? 0),
    minStock: String(p.minStock ?? 2),
    availabilityType: p.availabilityType ?? 'IN_STOCK',
    imageUrl: '',
    isActive: p.isActive !== false,
  };
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [editImages, setEditImages] = useState<Product['images']>([]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [listLoading, setListLoading] = useState(true);

  const load = () =>
    api<{ data: Product[] }>('/admin/products?limit=80')
      .then((r) => setProducts(r.data ?? []))
      .finally(() => setListLoading(false));

  useEffect(() => {
    load().catch(() => toast.error('Impossible de charger les produits'));
    api<{ id: string; name: string }[]>('/categories', { auth: false }).then(setCats);
  }, []);

  async function startEdit(p: Product) {
    setEditId(p.id);
    setForm(toForm(p));
    setFile(null);
    setEditImages(p.images ?? []);
    setPreview(mediaUrl(p.images?.[0]?.imageUrl));
    try {
      const full = await api<Product>(`/admin/products/${p.id}`);
      setForm(toForm(full));
      setEditImages(full.images ?? []);
      setPreview(mediaUrl(full.images?.[0]?.imageUrl));
    } catch {
      /* liste déjà suffisante */
    }
  }

  function resetForm() {
    setEditId(null);
    setForm(emptyForm);
    setFile(null);
    setPreview('');
    setEditImages([]);
  }

  async function uploadPhoto(): Promise<string | undefined> {
    if (file) {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api<{ url: string }>('/admin/uploads', { method: 'POST', body: fd });
      return res.url || undefined;
    }
    return form.imageUrl.trim() || undefined;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const imageUrl = await uploadPhoto();
      const payload = {
        name: form.name,
        reference: form.reference,
        brand: form.brand,
        description: form.description,
        categoryId: form.categoryId,
        sellingPrice: Number(form.sellingPrice),
        purchasePrice: Number(form.purchasePrice),
        stockQuantity: Number(form.stockQuantity),
        minStock: Number(form.minStock),
        availabilityType: form.availabilityType as 'IN_STOCK' | 'ON_ORDER' | 'OUT_OF_STOCK',
        isActive: form.isActive,
      };
      if (editId) {
        await api(`/admin/products/${editId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        if (imageUrl) {
          await api(`/admin/products/${editId}/images`, {
            method: 'POST',
            body: JSON.stringify({ imageUrl, isPrimary: true }),
          });
        }
        const full = await api<Product>(`/admin/products/${editId}`);
        setForm({ ...toForm(full), imageUrl: '' });
        setEditImages(full.images ?? []);
        setPreview(mediaUrl(full.images?.[0]?.imageUrl));
        setFile(null);
        toast.success('Produit mis à jour');
      } else {
        await api('/admin/products', {
          method: 'POST',
          body: JSON.stringify({ ...payload, ...(imageUrl ? { imageUrl } : {}) }),
        });
        toast.success('Produit ajouté');
        resetForm();
      }
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h1 className="display text-3xl">Produits & pièces</h1>
        <p className="mt-1 text-sm text-muted">Cliquez sur une pièce pour la modifier (photo, prix, stock).</p>
        {listLoading && products.length === 0 && <PageLoader label="Chargement des pièces…" />}
        <div className="mt-4 space-y-2">
          {products.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-3 rounded-2xl bg-white p-3 text-sm ring-1 ${
                editId === p.id ? 'ring-amber' : 'ring-line'
              }`}
            >
              <div
                className="h-14 w-14 shrink-0 rounded-xl bg-sand bg-cover bg-center"
                style={{ backgroundImage: p.images?.[0]?.imageUrl ? `url(${mediaUrl(p.images[0].imageUrl)})` : undefined }}
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {p.name}
                  {p.isActive === false ? <span className="ml-2 text-xs font-normal text-muted">(inactif)</span> : null}
                </p>
                <p className="text-muted">
                  {p.brand} · {p.reference} · {formatCfa(p.sellingPrice)}
                  {p.purchasePrice != null ? ` · achat ${formatCfa(p.purchasePrice)}` : ''}
                </p>
                <p className="text-xs text-muted">Stock {p.stockQuantity}</p>
              </div>
              <Button type="button" variant="ghost" className="shrink-0 px-3 py-2" onClick={() => startEdit(p)}>
                Modifier
              </Button>
            </div>
          ))}
        </div>
      </div>
      <form className="h-fit space-y-3 rounded-3xl bg-white p-4 ring-1 ring-line lg:sticky lg:top-4" onSubmit={onSubmit}>
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold">{editId ? 'Modifier le produit' : 'Nouveau produit'}</p>
          {editId && (
            <button type="button" className="text-sm text-muted underline" onClick={resetForm}>
              Nouveau
            </button>
          )}
        </div>
        {(preview || form.imageUrl) && (
          <div
            className="h-40 rounded-2xl bg-sand bg-cover bg-center"
            style={{ backgroundImage: `url(${preview || mediaUrl(form.imageUrl)})` }}
          />
        )}
        <Field label="Photo (Cloudinary)">
          <Input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => {
              const next = e.target.files?.[0] ?? null;
              setFile(next);
              setPreview(next ? URL.createObjectURL(next) : preview);
            }}
          />
        </Field>
        <Field label="ou URL de la photo">
          <Input
            placeholder="https://…"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
        </Field>
        {editId && editImages && editImages.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {editImages.map((img) => (
              <div key={img.id} className="relative">
                <div
                  className="h-16 w-16 rounded-xl bg-cover bg-center ring-1 ring-line"
                  style={{ backgroundImage: `url(${mediaUrl(img.imageUrl)})` }}
                />
                <button
                  type="button"
                  className="absolute -right-1 -top-1 rounded-full bg-navy px-1 text-[10px] text-white"
                  onClick={async () => {
                    await api(`/admin/products/${editId}/images/${img.id}`, { method: 'DELETE' });
                    const next = editImages.filter((i) => i.id !== img.id);
                    setEditImages(next);
                    load();
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <Field label="Nom">
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </Field>
        <Field label="Référence">
          <Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} required />
        </Field>
        <Field label="Marque">
          <Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required />
        </Field>
        <Field label="Catégorie">
          <Select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
            <option value="">Choisir</option>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prix de vente (FCFA)">
            <Input
              type="number"
              min={0}
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
              required
            />
          </Field>
          <Field label="Prix d’achat (FCFA)">
            <Input
              type="number"
              min={0}
              value={form.purchasePrice}
              onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
              required
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Stock">
            <Input
              type="number"
              min={0}
              value={form.stockQuantity}
              onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
            />
          </Field>
          <Field label="Stock minimum">
            <Input
              type="number"
              min={0}
              value={form.minStock}
              onChange={(e) => setForm({ ...form, minStock: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Disponibilité">
          <Select
            value={form.availabilityType}
            onChange={(e) => setForm({ ...form, availabilityType: e.target.value })}
          >
            <option value="IN_STOCK">En stock</option>
            <option value="ON_ORDER">Sur commande</option>
            <option value="OUT_OF_STOCK">Rupture</option>
          </Select>
        </Field>
        {editId && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Produit visible en boutique
          </label>
        )}
        <Field label="Description">
          <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <Button className="w-full" type="submit" disabled={saving}>
          {saving ? 'Enregistrement…' : editId ? 'Enregistrer les modifications' : 'Ajouter'}
        </Button>
      </form>
    </div>
  );
}
