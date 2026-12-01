import React, { useState } from 'react';
import { CartItem } from '../types/perfume';
import { getPerfumeImageSrc } from '../utils/perfumeImage';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  Mail,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (perfumeId: number, delta: number) => void;
  onRemoveItem: (perfumeId: number) => void;
  onClearCart: () => void;
}

interface OrderConfirmation {
  orderId: string;
  emailStatus: string;
  customerName: string;
  customerEmail: string;
  address: string;
  totalMXN: number;
  items: Array<{ name: string; brand: string; quantity: number; price: number }>;
  createdAt: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.perfume.price * i.quantity, 0);
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || items.length === 0) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          address: address.trim() || 'Envío estándar (Simulación Dev)',
          items: items.map((i) => ({
            id: i.perfume.id,
            name: i.perfume.name,
            brand: i.perfume.brand,
            price: i.perfume.price,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo procesar el pedido');
      setConfirmation(data);
      onClearCart();
    } catch (err: any) {
      setError(err.message || 'Error al confirmar el pedido');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full bg-white/90 backdrop-blur-2xl border-l border-white/70 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Carrito de Compras</h3>
              <p className="text-[11px] text-slate-500">
                {totalCount} {totalCount === 1 ? 'artículo' : 'artículos'} · Simulación Dev
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmation(null);
              onClose();
            }}
            className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {confirmation ? (
            <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Pedido Confirmado ({confirmation.orderId})
                  </span>
                  <h4 className="text-base font-bold text-slate-950">
                    ¡Gracias, {confirmation.customerName}!
                  </h4>
                </div>
              </div>

              <div className="bg-white/90 rounded-xl p-3.5 border border-emerald-200/70 text-xs space-y-2">
                <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                  <Mail className="w-3.5 h-3.5" />
                  <span>
                    {confirmation.emailStatus === 'sent_via_resend'
                      ? `Confirmación enviada por Resend a ${confirmation.customerEmail}`
                      : `Confirmación generada para ${confirmation.customerEmail} (Modo Desarrollo)`}
                  </span>
                </div>
                <div className="border-t border-slate-100 pt-2 space-y-1">
                  {confirmation.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700">
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-semibold">
                        ${Math.round(item.price * item.quantity).toLocaleString('es-MX')} MXN
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-slate-100 pt-2 flex justify-between font-bold text-slate-950 text-sm">
                  <span>Total pagado (simulado)</span>
                  <span>${confirmation.totalMXN.toLocaleString('es-MX')} MXN</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmation(null);
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                Seguir explorando perfumes
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-700">Tu carrito está vacío</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Explora el catálogo y agrega tus fragancias favoritas para probar el checkout simulado.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map(({ perfume, quantity }) => (
                  <div
                    key={perfume.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs"
                  >
                    <img
                      src={getPerfumeImageSrc(perfume)}
                      alt={perfume.name}
                      className="w-14 h-16 rounded-xl object-cover shrink-0 border border-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        {perfume.brand}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 truncate">{perfume.name}</h4>
                      <span className="text-xs font-semibold text-emerald-700">
                        ${Math.round(perfume.price * quantity).toLocaleString('es-MX')} MXN
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(perfume.id, -1)}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(perfume.id, 1)}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(perfume.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="pt-4 border-t border-slate-200/70 space-y-3">
                <div className="flex items-center justify-between text-sm font-bold text-slate-950">
                  <span>Total estimado</span>
                  <span>${Math.round(subtotal).toLocaleString('es-MX')} MXN</span>
                </div>

                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/60 text-[11px] text-indigo-900 flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                  <span>
                    Compra simulada (sin cobro real). Se generará un comprobante y confirmación por correo (compatible con API gratuita Resend).
                  </span>
                </div>

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Tu nombre completo"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:border-slate-900 focus:outline-hidden"
                />
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Correo para recibir confirmación"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:border-slate-900 focus:outline-hidden"
                />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ciudad / Dirección de envío (opcional)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:border-slate-900 focus:outline-hidden"
                />

                {error && (
                  <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-semibold transition-all shadow-md"
                >
                  <span>{isSubmitting ? 'Procesando pedido...' : 'Confirmar Compra Simulada'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
