import React, { useEffect, useMemo, useState } from 'react';
import { AuthUser, CatalogPerfume, SkinProfile } from '../types/perfume';
import {
  computePrediction,
  generatePerfumeReviews,
  PerfumeReview,
  shareCatalogPerfume,
} from '../services/skinTwins';
import { getPerfumeImageSrc } from '../utils/perfumeImage';
import {
  ArrowLeft,
  Star,
  Droplets,
  AlertTriangle,
  Sparkles,
  Share2,
  ShoppingBag,
  Users,
  Globe,
  Clock,
  MessageSquare,
  Layers,
} from 'lucide-react';

interface PerfumePageProps {
  perfume: CatalogPerfume;
  skinProfile: SkinProfile | null;
  authUser: AuthUser | null;
  onBack: () => void;
  onFindDupes: (perfume: CatalogPerfume) => void;
  onAddToCart: (perfume: CatalogPerfume) => void;
  onPerfumeUpdated?: (updated: CatalogPerfume) => void;
}

export const PerfumePage: React.FC<PerfumePageProps> = ({
  perfume,
  skinProfile,
  authUser,
  onBack,
  onFindDupes,
  onAddToCart,
  onPerfumeUpdated,
}) => {
  // Default 'all' so user's reviews NEVER disappear when switching skin profiles or devices
  const [mode, setMode] = useState<'all' | 'global' | 'twins'>('all');
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [userReviews, setUserReviews] = useState<PerfumeReview[]>([]);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewTarget, setNewReviewTarget] = useState<'global' | 'twins' | 'both'>('both');
  const [newReviewDuration, setNewReviewDuration] = useState('7-9 horas');
  const [newReviewSillage, setNewReviewSillage] = useState('Moderada');
  const [newReviewOccasion, setNewReviewOccasion] = useState('Uso diario');

  useEffect(() => {
    const loadReviews = async () => {
      const storageKey = `aura_perfume_reviews_${perfume.id}`;
      let localList: PerfumeReview[] = [];
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) localList = JSON.parse(saved);
      } catch {
        localList = [];
      }

      if (navigator.onLine) {
        try {
          const res = await fetch(`/api/perfumes/${perfume.id}/reviews`);
          if (res.ok) {
            const serverList = await res.json();
            if (Array.isArray(serverList) && serverList.length > 0) {
              const mapped: PerfumeReview[] = serverList.map((r: any) => ({
                id: r.id,
                author: r.author || 'Usuario',
                skinType: r.skinType || 'General',
                hydration: r.hydration || 'Media',
                climate: r.climate || 'Templado',
                rating: Number(r.rating) || 5,
                duration: r.duration || '6-8 horas',
                sillage: r.sillage,
                occasion: r.occasion,
                target: r.target || 'both',
                comment: r.comment,
                date: r.createdAt
                  ? new Date(r.createdAt).toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'short',
                    })
                  : 'Reciente',
                twinMatch:
                  skinProfile && r.skinType === skinProfile.skinType ? 98 : undefined,
              }));
              // Merge any local-only reviews that haven't synced yet
              const serverIds = new Set(mapped.map((m) => m.id));
              const merged = [...mapped, ...localList.filter((l) => !serverIds.has(l.id))];
              setUserReviews(merged);
              try {
                localStorage.setItem(storageKey, JSON.stringify(merged));
              } catch {}
              return;
            }
          }
        } catch {
          // Fallback to localStorage
        }
      }
      setUserReviews(localList);
    };

    loadReviews();
  }, [perfume.id, skinProfile]);

  const generatedReviews = useMemo(() => {
    const genMode = mode === 'twins' ? 'twins' : 'global';
    return generatePerfumeReviews(perfume, genMode, skinProfile);
  }, [perfume, mode, skinProfile]);

  const displayedReviews = useMemo(() => {
    const filteredCustom = userReviews.filter((r) => {
      if (mode === 'all') return true;
      const t = r.target || 'both';
      if (mode === 'global') return t === 'global' || t === 'both';
      const matchesTarget = t === 'twins' || t === 'both';
      const matchesSkin =
        !skinProfile ||
        r.skinType === skinProfile.skinType ||
        (authUser && r.author.toLowerCase() === authUser.username.toLowerCase());
      return matchesTarget && matchesSkin;
    });
    return [...filteredCustom, ...generatedReviews];
  }, [userReviews, generatedReviews, mode, skinProfile, authUser]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;

    const payload = {
      author: authUser?.username || 'Invitado',
      skinType: skinProfile?.skinType || 'General',
      hydration: skinProfile?.hydration || 'Media',
      climate: skinProfile?.climate || 'Templado',
      rating: newReviewRating,
      duration: newReviewDuration,
      sillage: newReviewSillage,
      occasion: newReviewOccasion,
      target: newReviewTarget,
      comment: newReviewText.trim(),
    };

    let savedReview: PerfumeReview = {
      id: `user-${Date.now()}`,
      ...payload,
      date: 'Ahora mismo',
      twinMatch: skinProfile && newReviewTarget !== 'global' ? 100 : undefined,
    };

    if (navigator.onLine) {
      try {
        const res = await fetch(`/api/perfumes/${perfume.id}/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.review) {
            savedReview = {
              ...savedReview,
              id: data.review.id,
              author: data.review.author,
            };
          }
          if (data.perfume && onPerfumeUpdated) {
            onPerfumeUpdated(data.perfume);
          }
        }
      } catch {
        // Fallback to local save
      }
    }

    const updated = [savedReview, ...userReviews];
    setUserReviews(updated);
    try {
      localStorage.setItem(`aura_perfume_reviews_${perfume.id}`, JSON.stringify(updated));
    } catch {}
    setNewReviewText('');
  };

  const handleShare = async () => {
    const result = await shareCatalogPerfume(perfume);
    setShareFeedback(result.message);
    setTimeout(() => setShareFeedback(null), 3000);
  };

  const prediction = skinProfile ? computePrediction(perfume, skinProfile) : null;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/75 backdrop-blur-md border border-white/80 text-xs font-semibold text-slate-700 hover:text-slate-950 hover:bg-white transition-all shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al catálogo</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/75 backdrop-blur-md border border-white/80 text-xs font-semibold text-slate-700 hover:bg-white transition-all shadow-2xs"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Compartir enlace directo</span>
        </button>
      </div>

      {shareFeedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-medium">
          {shareFeedback}
        </div>
      )}

      {/* Main Product Hero */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl border border-white/80 shadow-xl shadow-slate-900/5 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5">
          <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/60 aspect-[4/4.5]">
            <img
              src={getPerfumeImageSrc(perfume)}
              alt={`${perfume.name} - ${perfume.brand}`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="md:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                {perfume.brand}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                {perfume.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/70">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                {prediction ? prediction.rating : perfume.rating.toFixed(1)} ({perfume.reviews} reseñas)
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold font-serif-luxury text-slate-950">
              {perfume.name}
            </h1>
            <p className="text-xs text-slate-500">
              {perfume.concentration} · {perfume.volume} · Perfumista: {perfume.perfumer} ({perfume.year})
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">{perfume.description}</p>

            {/* Olfactory Pyramid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <div className="p-3 rounded-xl bg-white/80 border border-slate-200/70">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block mb-1">
                  Salida
                </span>
                <p className="text-xs text-slate-700 font-medium">{perfume.notes.top}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-slate-200/70">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block mb-1">
                  Corazón
                </span>
                <p className="text-xs text-slate-700 font-medium">{perfume.notes.heart}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-slate-200/70">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block mb-1">
                  Fondo
                </span>
                <p className="text-xs text-slate-700 font-medium">{perfume.notes.base}</p>
              </div>
            </div>

            {/* Biological Match Alert */}
            {prediction && skinProfile && (
              <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>
                    Match en tu piel ({skinProfile.skinType}): {prediction.match}% · Duración estimada: {prediction.duration}
                  </span>
                </div>
                {prediction.alertaTwins && (
                  <p className="text-emerald-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{prediction.alertaTwins}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Price & Actions */}
          <div className="pt-4 border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-medium">
                Precio en Tienda
              </span>
              <span className="text-3xl font-bold text-slate-950 font-serif-luxury">
                ${perfume.price.toLocaleString('es-MX')} MXN
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onFindDupes(perfume)}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Buscar Dupes</span>
              </button>
              <button
                type="button"
                onClick={() => onAddToCart(perfume)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all shadow-md"
              >
                <ShoppingBag className="w-4 h-4 text-emerald-300" />
                <span>Agregar al Carrito</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl border border-white/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-serif-luxury text-slate-950 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              <span>Reseñas de la Comunidad ({userReviews.length} reales)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Todas tus reseñas publicadas se conservan visibles sin importar tu filtro de piel.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100/90 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode('all')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                mode === 'all' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Todas</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('global')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                mode === 'global' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Global</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('twins')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                mode === 'twins' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              <span>Gemelos</span>
            </button>
          </div>
        </div>

        {/* Add Review Form */}
        <form onSubmit={handleAddReview} className="bg-white/80 rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700">Publicar reseña:</span>
            <select
              value={newReviewRating}
              onChange={(e) => setNewReviewRating(Number(e.target.value))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-semibold"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} ★
                </option>
              ))}
            </select>
            <select
              value={newReviewDuration}
              onChange={(e) => setNewReviewDuration(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white"
            >
              <option value="3-5 horas">3-5 horas</option>
              <option value="5-7 horas">5-7 horas</option>
              <option value="7-9 horas">7-9 horas</option>
              <option value="10+ horas">10+ horas</option>
            </select>
            <select
              value={newReviewSillage}
              onChange={(e) => setNewReviewSillage(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white"
            >
              <option value="Íntima">Estela Íntima</option>
              <option value="Moderada">Estela Moderada</option>
              <option value="Fuerte">Estela Fuerte</option>
            </select>
            <select
              value={newReviewOccasion}
              onChange={(e) => setNewReviewOccasion(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white"
            >
              <option value="Uso diario">Uso diario</option>
              <option value="Oficina">Oficina</option>
              <option value="Noche / Cita">Noche / Cita</option>
              <option value="Clima cálido">Clima cálido</option>
            </select>
            <select
              value={newReviewTarget}
              onChange={(e) => setNewReviewTarget(e.target.value as any)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white"
            >
              <option value="both">Visible en Global y Gemelos</option>
              <option value="global">Solo Global</option>
              <option value="twins">Solo Gemelos de Piel</option>
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              value={newReviewText}
              onChange={(e) => setNewReviewText(e.target.value)}
              placeholder="Comparte cómo rindió este perfume en tu piel..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:border-slate-900 focus:outline-hidden"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0"
            >
              Publicar reseña
            </button>
          </div>
        </form>

        {/* Reviews List */}
        <div className="space-y-3">
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-2xl bg-white/85 border border-slate-200/70 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">{rev.author}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    Piel {rev.skinType} · {rev.climate}
                  </span>
                  {rev.twinMatch && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {rev.twinMatch}% Gemelo
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    {rev.rating}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {rev.duration}
                  </span>
                  <span>· {rev.date}</span>
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
