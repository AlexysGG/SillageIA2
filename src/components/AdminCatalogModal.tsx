import React, { useState } from 'react';
import { CatalogPerfume } from '../types/perfume';
import { X, Plus, Pencil, Trash2, Shield, Save } from 'lucide-react';

interface AdminCatalogModalProps {
  isOpen: boolean;
  perfumes: CatalogPerfume[];
  onClose: () => void;
  onCatalogUpdated: () => Promise<void>;
}

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: 'unisex' as 'hombre' | 'mujer' | 'unisex',
  concentration: 'Eau de Parfum',
  volume: '100ml',
  price: 1450,
  year: 2025,
  imageUrl: '',
  top: 'Bergamota, Pimienta rosa',
  heart: 'Lavanda, Jazmín',
  base: 'Sándalo, Almizcle, Ámbar',
  description: '',
};

export const AdminCatalogModal: React.FC<AdminCatalogModalProps> = ({
  isOpen,
  perfumes,
  onClose,
  onCatalogUpdated,
}) => {
  const [adminKey, setAdminKey] = useState('sillage-admin-2026');
  const [unlocked, setUnlocked] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const startEdit = (p: CatalogPerfume) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      brand: p.brand,
      category: p.category,
      concentration: p.concentration,
      volume: p.volume,
      price: p.price,
      year: p.year,
      imageUrl: p.imageUrl || '',
      top: p.notes.top,
      heart: p.notes.heart,
      base: p.notes.base,
      description: p.description,
    });
    setStatus(null);
    setError(null);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setStatus(null);

    try {
      const payload = {
        name: form.name,
        brand: form.brand,
        category: form.category,
        concentration: form.concentration,
        volume: form.volume,
        price: Number(form.price),
        year: Number(form.year),
        imageUrl: form.imageUrl.trim() || undefined,
        description: form.description,
        notes: { top: form.top, heart: form.heart, base: form.base },
      };

      const url = editingId ? `/api/admin/perfumes/${editingId}` : '/api/admin/perfumes';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error guardando perfume');

      await onCatalogUpdated();
      setStatus(editingId ? 'Perfume actualizado correctamente.' : 'Perfume agregado al catálogo.');
      resetForm();
    } catch (err: any) {
      setError(err.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`¿Eliminar "${name}" del catálogo?`)) return;
    setError(null);
    setStatus(null);
    try {
      const res = await fetch(`/api/admin/perfumes/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo eliminar');
      await onCatalogUpdated();
      setStatus(`"${name}" eliminado del catálogo.`);
      if (editingId === id) resetForm();
    } catch (err: any) {
      setError(err.message || 'Error al eliminar');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white/95 backdrop-blur-2xl border border-white/80 shadow-2xl p-6 sm:p-7 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Shield className="w-4 h-4 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-lg font-serif-luxury font-bold text-slate-950">
                Panel Admin · CRUD de Catálogo
              </h3>
              <p className="text-xs text-slate-500">
                Crea, edita o elimina perfumes del catálogo de compras
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!unlocked ? (
          <div className="max-w-sm mx-auto py-8 space-y-4 text-center">
            <p className="text-xs text-slate-600">
              Ingresa la clave de administrador (por defecto en dev: <code>sillage-admin-2026</code>)
            </p>
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-center"
              placeholder="Clave admin"
            />
            <button
              type="button"
              onClick={() => setUnlocked(true)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              Desbloquear CRUD Admin
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form */}
            <form onSubmit={handleSave} className="lg:col-span-5 space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/70">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  {editingId ? `Editando #${editingId}` : 'Nuevo Perfume'}
                </h4>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-[11px] text-slate-500 underline"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nombre"
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="Marca"
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                  className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                >
                  <option value="hombre">Hombre</option>
                  <option value="mujer">Mujer</option>
                  <option value="unisex">Unisex</option>
                </select>
                <input
                  type="number"
                  required
                  min={100}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  placeholder="Precio MXN"
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  value={form.volume}
                  onChange={(e) => setForm({ ...form, volume: e.target.value })}
                  placeholder="100ml"
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>

              <input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="URL de imagen (opcional, si se deja vacío genera frasco SVG)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <input
                value={form.top}
                onChange={(e) => setForm({ ...form, top: e.target.value })}
                placeholder="Notas de salida"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <input
                value={form.heart}
                onChange={(e) => setForm({ ...form, heart: e.target.value })}
                placeholder="Notas de corazón"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <input
                value={form.base}
                onChange={(e) => setForm({ ...form, base: e.target.value })}
                placeholder="Notas de fondo"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Descripción del perfume..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs resize-none"
              />

              {status && <p className="text-xs text-emerald-700 font-medium">{status}</p>}
              {error && <p className="text-xs text-rose-700 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Guardando...' : editingId ? 'Actualizar Perfume' : 'Crear Perfume'}</span>
              </button>
            </form>

            {/* Existing list */}
            <div className="lg:col-span-7 space-y-2 max-h-[55vh] overflow-y-auto pr-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Perfumes en catálogo ({perfumes.length})
              </h4>
              {perfumes.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-slate-200/80"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {p.name} <span className="font-normal text-slate-500">· {p.brand}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      ${p.price.toLocaleString('es-MX')} MXN · {p.category} · {p.concentration}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="Editar"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
