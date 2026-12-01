import React, { useMemo, useState } from 'react';
import { CatalogPerfume, SkinProfile } from '../types/perfume';
import { computePrediction } from '../services/skinTwins';
import { getPerfumeImageSrc } from '../utils/perfumeImage';
import {
  Search,
  Star,
  Sparkles,
  Droplets,
  ArrowUpRight,
  Filter,
  Users,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react';

interface CatalogSectionProps {
  perfumes: CatalogPerfume[];
  skinProfile: SkinProfile | null;
  onSelectPerfume: (perfume: CatalogPerfume) => void;
  onFindDupes: (perfume: CatalogPerfume) => void;
  onAddToCart: (perfume: CatalogPerfume) => void;
  onOpenAdmin: () => void;
}

const ITEMS_PER_PAGE = 10;

const CATEGORY_OPTIONS: Array<{ id: 'all' | 'hombre' | 'mujer' | 'unisex'; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'hombre', label: 'Hombre' },
  { id: 'mujer', label: 'Mujer' },
  { id: 'unisex', label: 'Unisex' },
];

const CONCENTRATION_OPTIONS = ['all', 'Eau de Parfum', 'Eau de Toilette'];

const CATEGORY_BADGE_STYLES: Record<string, string> = {
  hombre: 'bg-slate-100 text-slate-700 border-slate-200',
  mujer: 'bg-rose-50 text-rose-700 border-rose-200/70',
  unisex: 'bg-indigo-50 text-indigo-800 border-indigo-200/70',
};

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  perfumes,
  skinProfile,
  onSelectPerfume,
  onFindDupes,
  onAddToCart,
  onOpenAdmin,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'hombre' | 'mujer' | 'unisex'>('all');
  const [concFilter, setConcFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return perfumes.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        `${p.notes.top} ${p.notes.heart} ${p.notes.base}`.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
      const matchesConc = concFilter === 'all' || p.concentration === concFilter;
      return matchesSearch && matchesCat && matchesConc;
    });
  }, [perfumes, searchQuery, categoryFilter, concFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, safePage]);

  const handleFilterChange = (updater: () => void) => {
    updater();
    setCurrentPage(1);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-white/80 shadow-2xs text-[11px] font-medium text-slate-600 mb-3 tracking-wide uppercase">
          <Droplets className="w-3 h-3 text-indigo-500" />
          <span>Tienda & Enciclopedia Olfativa · SILLAGE IA</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-normal tracking-tight text-slate-950 font-serif-luxury">
          Catálogo de Fragancias
        </h2>
        <p className="mt-2 text-sm text-slate-500 max-w-xl mx-auto">
          Explora notas, agrega perfumes al carrito o abre su página dedicada con reseñas reales y análisis para tu piel.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white/65 backdrop-blur-xl rounded-2xl border border-white/80 shadow-sm p-4 sm:p-5 mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleFilterChange(() => setSearchQuery(e.target.value))}
              placeholder="Buscar por nombre, marca o nota olfativa (ej. vainilla, bergamota, Creed)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200/80 bg-white/75 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-hidden transition-all"
            />
          </div>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shrink-0"
          >
            <Shield className="w-3.5 h-3.5 text-emerald-300" />
            <span>Admin CRUD</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          {/* Category pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Género:
            </span>
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleFilterChange(() => setCategoryFilter(opt.id))}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  categoryFilter === opt.id
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-white/70 text-slate-600 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Concentration pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {CONCENTRATION_OPTIONS.map((conc) => (
              <button
                key={conc}
                type="button"
                onClick={() => handleFilterChange(() => setConcFilter(conc))}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  concFilter === conc
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-white/70 text-slate-600 hover:bg-white'
                }`}
              >
                {conc === 'all' ? 'Todas las concentraciones' : conc}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
        <span>
          Mostrando <strong className="text-slate-900">{paginated.length}</strong> de{' '}
          <strong className="text-slate-900">{filtered.length}</strong> fragancias (Página {safePage} de {totalPages})
        </span>
      </div>

      {/* Grid */}
      {paginated.length === 0 ? (
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/80 p-10 text-center text-slate-500 text-sm">
          No se encontraron fragancias con esos filtros. Intenta con otra búsqueda.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginated.map((p) => {
            const skinPred = skinProfile ? computePrediction(p, skinProfile) : null;
            return (
              <article
                key={p.id}
                onClick={() => onSelectPerfume(p)}
                className="group bg-white/70 backdrop-blur-xl rounded-2xl border border-white/80 hover:border-slate-300 p-4 sm:p-5 transition-all duration-300 hover:shadow-xl hover:shadow-slate-900/5 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Image */}
                  <div className="relative h-44 w-full rounded-xl overflow-hidden bg-slate-100 mb-4 border border-slate-200/50">
                    <img
                      src={getPerfumeImageSrc(p)}
                      alt={`${p.name} - ${p.brand}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span
                      className={`absolute top-2.5 right-2.5 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border backdrop-blur-md ${
                        CATEGORY_BADGE_STYLES[p.category] || CATEGORY_BADGE_STYLES.unisex
                      }`}
                    >
                      {p.category}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                      {p.brand}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-amber-50/90 border border-amber-200/60 px-2 py-0.5 rounded-full">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      {skinPred ? skinPred.rating : p.rating.toFixed(1)}
                      <span className="text-slate-400 font-normal">({p.reviews})</span>
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-950 font-serif-luxury group-hover:text-slate-700 transition-colors">
                    {p.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {p.concentration} · {p.volume} · {p.year}
                  </p>

                  {skinPred && skinProfile && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full">
                      <Users className="w-3 h-3 text-emerald-600" />
                      <span>
                        Piel {skinProfile.skinType}: {skinPred.match}% match · {skinPred.duration}
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-slate-950">
                      ${p.price.toLocaleString('es-MX')} MXN
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onFindDupes(p);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 hover:text-indigo-900"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Buscar Dupes</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPerfume(p);
                      }}
                      className="flex items-center justify-center gap-1 py-2 px-3 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 transition-colors"
                    >
                      <span>Ver página</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(p);
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Agregar</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination Controls (10 per page) */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/75 border border-white/80 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-white transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Anterior
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setCurrentPage(pageNum)}
              className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                safePage === pageNum
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white/75 text-slate-700 border border-white/80 hover:bg-white'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/75 border border-white/80 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-white transition-colors"
          >
            Siguiente
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
};
