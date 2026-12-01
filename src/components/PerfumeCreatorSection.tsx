import React, { useMemo, useState } from 'react';
import { CatalogPerfume } from '../types/perfume';
import {
  FlaskConical,
  BookOpen,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  Droplets,
  Clock,
  Wind,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';

interface Material {
  id: string;
  name: string;
  layer: 'top' | 'heart' | 'base';
  family: string;
  intensity: number; // 1-3 weight
  longevityBoost: number; // hours contribution
  scentProfile: string;
}

const MATERIALS: Material[] = [
  // Salida
  { id: 'bergamota', name: 'Bergamota de Calabria', layer: 'top', family: 'Cítrico', intensity: 2, longevityBoost: 0.4, scentProfile: 'chispeante, fresca y luminosa' },
  { id: 'limon', name: 'Limón Italiano', layer: 'top', family: 'Cítrico', intensity: 2, longevityBoost: 0.3, scentProfile: 'ácida, limpia y energética' },
  { id: 'pimienta-rosa', name: 'Pimienta Rosa', layer: 'top', family: 'Especiado', intensity: 2, longevityBoost: 0.6, scentProfile: 'especiada vibrante con toque frutal' },
  { id: 'cardamomo', name: 'Cardamomo Verde', layer: 'top', family: 'Especiado', intensity: 2, longevityBoost: 0.8, scentProfile: 'aromática cálida y sofisticada' },
  { id: 'pina', name: 'Acorde de Piña Jugosa', layer: 'top', family: 'Frutal', intensity: 2, longevityBoost: 0.5, scentProfile: 'dulce tropical con filo fresco' },
  { id: 'menta', name: 'Menta Fresca', layer: 'top', family: 'Aromático', intensity: 2, longevityBoost: 0.4, scentProfile: 'herbal helada y revitalizante' },

  // Corazón
  { id: 'lavanda', name: 'Lavanda Francesa', layer: 'heart', family: 'Aromático', intensity: 2, longevityBoost: 1.0, scentProfile: 'limpia, herbal y elegante' },
  { id: 'rosa', name: 'Rosa de Damasco', layer: 'heart', family: 'Floral', intensity: 3, longevityBoost: 1.4, scentProfile: 'aterciopelada, romántica y profunda' },
  { id: 'jazmin', name: 'Jazmín Sambac', layer: 'heart', family: 'Floral', intensity: 3, longevityBoost: 1.3, scentProfile: 'floral blanca opulenta y luminosa' },
  { id: 'iris', name: 'Iris Mantecoso', layer: 'heart', family: 'Floral', intensity: 2, longevityBoost: 1.5, scentProfile: 'empolvada, limpia y de lujo nicho' },
  { id: 'cafe', name: 'Café Tostado', layer: 'heart', family: 'Gourmand', intensity: 3, longevityBoost: 1.6, scentProfile: 'oscura, adictiva y tostada' },
  { id: 'canela', name: 'Canela de Ceilán', layer: 'heart', family: 'Especiado', intensity: 3, longevityBoost: 1.5, scentProfile: 'cálida, dulce y envolvente' },

  // Fondo
  { id: 'sandalo', name: 'Sándalo Cremoso', layer: 'base', family: 'Amaderado', intensity: 2, longevityBoost: 2.0, scentProfile: 'leñosa suave, láctea y serena' },
  { id: 'cedro', name: 'Cedro del Atlas', layer: 'base', family: 'Amaderado', intensity: 2, longevityBoost: 1.8, scentProfile: 'seca, limpia y estructurada' },
  { id: 'vetiver', name: 'Vetiver Terroso', layer: 'base', family: 'Amaderado', intensity: 3, longevityBoost: 2.2, scentProfile: 'tierra húmeda, raíz verde y bosque' },
  { id: 'vainilla', name: 'Vainilla de Madagascar', layer: 'base', family: 'Gourmand', intensity: 3, longevityBoost: 2.4, scentProfile: 'dulce cremosa y reconfortante' },
  { id: 'ambar', name: 'Ámbar Resinoso', layer: 'base', family: 'Ámbar', intensity: 3, longevityBoost: 2.5, scentProfile: 'dorada, cálida y magnética' },
  { id: 'almizcle', name: 'Almizcle Blanco', layer: 'base', family: 'Limpio', intensity: 2, longevityBoost: 2.0, scentProfile: 'piel limpia, algodón y suavidad' },
  { id: 'oud', name: 'Madera de Oud', layer: 'base', family: 'Amaderado', intensity: 3, longevityBoost: 3.0, scentProfile: 'ahumada, resinosa y majestuosa' },
  { id: 'ambroxan', name: 'Ambroxan Puro', layer: 'base', family: 'Ámbar', intensity: 3, longevityBoost: 2.6, scentProfile: 'mineral moderna con estela expansiva' },
];

interface SelectedIngredient {
  material: Material;
  drops: number;
}

interface PerfumeCreatorSectionProps {
  catalog: CatalogPerfume[];
  onSelectPerfume: (perfume: CatalogPerfume) => void;
}

const LAYER_LABELS: Record<'top' | 'heart' | 'base', { title: string; ratio: string; badge: string }> = {
  top: { title: 'Notas de Salida', ratio: 'Ideal: 20–30%', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  heart: { title: 'Notas de Corazón', ratio: 'Ideal: 30–40%', badge: 'bg-rose-50 text-rose-800 border-rose-200' },
  base: { title: 'Notas de Fondo', ratio: 'Ideal: 35–50%', badge: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
};

export const PerfumeCreatorSection: React.FC<PerfumeCreatorSectionProps> = ({
  catalog,
  onSelectPerfume,
}) => {
  const [formulaName, setFormulaName] = useState('Mi Creación Sillage #01');
  const [selected, setSelected] = useState<SelectedIngredient[]>([
    { material: MATERIALS[0], drops: 2 }, // Bergamota
    { material: MATERIALS[6], drops: 2 }, // Lavanda
    { material: MATERIALS[12], drops: 3 }, // Sándalo
  ]);
  const [showGuide, setShowGuide] = useState(true);

  const addMaterial = (mat: Material) => {
    setSelected((prev) => {
      const existing = prev.find((i) => i.material.id === mat.id);
      if (existing) {
        return prev.map((i) =>
          i.material.id === mat.id ? { ...i, drops: Math.min(8, i.drops + 1) } : i
        );
      }
      return [...prev, { material: mat, drops: 2 }];
    });
  };

  const updateDrops = (id: string, delta: number) => {
    setSelected((prev) =>
      prev
        .map((i) => (i.material.id === id ? { ...i, drops: i.drops + delta } : i))
        .filter((i) => i.drops > 0)
    );
  };

  const removeMaterial = (id: string) => {
    setSelected((prev) => prev.filter((i) => i.material.id !== id));
  };

  const preview = useMemo(() => {
    const totalDrops = selected.reduce((s, i) => s + i.drops, 0);
    if (totalDrops === 0) return null;

    const topDrops = selected.filter((i) => i.material.layer === 'top').reduce((s, i) => s + i.drops, 0);
    const heartDrops = selected.filter((i) => i.material.layer === 'heart').reduce((s, i) => s + i.drops, 0);
    const baseDrops = selected.filter((i) => i.material.layer === 'base').reduce((s, i) => s + i.drops, 0);

    const familyScores: Record<string, number> = {};
    let totalIntensity = 0;
    let totalLongevity = 2.5;

    for (const item of selected) {
      const fam = item.material.family;
      familyScores[fam] = (familyScores[fam] || 0) + item.drops * item.material.intensity;
      totalIntensity += item.drops * item.material.intensity;
      totalLongevity += item.material.longevityBoost * (item.drops / 3);
    }

    const sortedFamilies = Object.entries(familyScores).sort((a, b) => b[1] - a[1]);
    const mainFamily = sortedFamilies[0]?.[0] || 'Equilibrada';
    const secondaryFamily = sortedFamilies[1]?.[0];
    const olfactoryFamily = secondaryFamily ? `${mainFamily} ${secondaryFamily}` : mainFamily;

    const estHours = Math.min(13, Math.max(3, Math.round(totalLongevity)));
    const avgIntensity = totalIntensity / totalDrops;
    const sillage = avgIntensity >= 2.6 ? 'Potente / Envolvente' : avgIntensity >= 2.1 ? 'Moderada' : 'Íntima / Limpia';

    const topDesc = selected.filter((i) => i.material.layer === 'top').map((i) => i.material.name);
    const heartDesc = selected.filter((i) => i.material.layer === 'heart').map((i) => i.material.name);
    const baseDesc = selected.filter((i) => i.material.layer === 'base').map((i) => i.material.name);

    const dominantTraits = selected
      .slice()
      .sort((a, b) => b.drops * b.material.intensity - a.drops * a.material.intensity)
      .slice(0, 3)
      .map((i) => i.material.scentProfile);

    const recommendations: string[] = [];
    if (baseDrops === 0) {
      recommendations.push('Agrega al menos 1 material de Fondo (Sándalo, Almizcle o Ámbar) para que el perfume dure más de 4 horas.');
    }
    if (topDrops === 0) {
      recommendations.push('Incluye una nota de Salida (Bergamota o Pimienta Rosa) para darle apertura fresca al atomizar.');
    }
    if (heartDrops === 0) {
      recommendations.push('Añade un puente en Corazón (Lavanda, Rosa o Iris) para unir la salida con el fondo.');
    }
    if (baseDrops > 0 && topDrops > 0 && heartDrops > 0) {
      recommendations.push('Pirámide equilibrada: evolución armónica desde la apertura hasta el secado final.');
    }
    if (selected.some((i) => i.material.id === 'oud') && selected.some((i) => i.material.id === 'vainilla')) {
      recommendations.push('Combinación estrella: Oud + Vainilla crea un contraste oscuro y dulce ideal para noches frescas.');
    }

    // Match similar perfumes from catalog by keyword overlap
    const selectedKeywords = selected.map((i) => i.material.name.split(' ')[0].toLowerCase());
    const similarPerfumes = catalog
      .map((p) => {
        const notesText = `${p.notes.top} ${p.notes.heart} ${p.notes.base}`.toLowerCase();
        const hits = selectedKeywords.filter((kw) => notesText.includes(kw)).length;
        return { perfume: p, hits };
      })
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3)
      .map((x) => x.perfume);

    return {
      totalDrops,
      topPct: Math.round((topDrops / totalDrops) * 100),
      heartPct: Math.round((heartDrops / totalDrops) * 100),
      basePct: Math.round((baseDrops / totalDrops) * 100),
      olfactoryFamily,
      estHours,
      sillage,
      topDesc,
      heartDesc,
      baseDesc,
      dominantTraits,
      recommendations,
      similarPerfumes,
    };
  }, [selected, catalog]);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-white/80 text-[11px] font-semibold text-indigo-700 mb-3 tracking-wide uppercase">
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Laboratorio Olfativo · Creador de Perfumes</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-normal tracking-tight text-slate-950 font-serif-luxury">
          Diseña tu propia fragancia
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-500">
          Combina materiales reales de perfumería, ajusta sus gotas y previsualiza el aroma final junto con recomendaciones de equilibrio y equivalencias.
        </p>
      </div>

      {/* Guía de uso de herramientas */}
      <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/80 shadow-sm p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span>Guía rápida: ¿Cómo usar el Creador de Perfumes?</span>
          </h2>
          <button
            type="button"
            onClick={() => setShowGuide(!showGuide)}
            className="text-xs font-semibold text-indigo-700 hover:underline"
          >
            {showGuide ? 'Ocultar guía' : 'Ver guía'}
          </button>
        </div>

        {showGuide && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-200/70 text-xs text-slate-600">
            <div className="p-3.5 rounded-xl bg-white/80 border border-slate-200/70 space-y-1">
              <span className="font-bold text-slate-900 block">1. Elige tus materiales</span>
              <p>Selecciona ingredientes de Salida (primeros 15 min), Corazón (el alma) y Fondo (lo que fija en piel).</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/80 border border-slate-200/70 space-y-1">
              <span className="font-bold text-slate-900 block">2. Ajusta las gotas</span>
              <p>Usa <strong>+ / -</strong> para controlar la intensidad. Una fórmula clásica usa ~25% Salida, ~35% Corazón y ~40% Fondo.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/80 border border-slate-200/70 space-y-1">
              <span className="font-bold text-slate-900 block">3. Previsualiza y mejora</span>
              <p>Observa el olor resultante, duración estimada, consejos de balance y perfumes reales parecidos del catálogo.</p>
            </div>
          </div>
        )}
      </div>

      {/* Workspace: Materials + Formula Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Materials Library */}
        <div className="lg:col-span-7 space-y-5">
          {(['top', 'heart', 'base'] as const).map((layer) => {
            const info = LAYER_LABELS[layer];
            const layerMats = MATERIALS.filter((m) => m.layer === layer);
            return (
              <div
                key={layer}
                className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/80 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">{info.title}</h3>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${info.badge}`}>
                    {info.ratio}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {layerMats.map((mat) => {
                    const active = selected.find((s) => s.material.id === mat.id);
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => addMaterial(mat)}
                        className={`text-left p-3 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-white/80 hover:bg-white text-slate-800 border-slate-200/80'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{mat.name}</div>
                          <div className={`text-[10px] mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                            {mat.family} · {mat.scentProfile}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            active ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {active ? `${active.drops} gotas` : '+ Añadir'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Active Formula & Scent Preview */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white/75 backdrop-blur-xl rounded-3xl border border-white/80 shadow-xl shadow-slate-900/5 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={formulaName}
                onChange={(e) => setFormulaName(e.target.value)}
                className="text-lg font-bold font-serif-luxury text-slate-950 bg-transparent border-b border-transparent focus:border-slate-300 focus:outline-hidden w-full"
              />
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="text-[11px] text-rose-600 hover:underline shrink-0"
                >
                  Limpiar
                </button>
              )}
            </div>

            {/* Selected drops list */}
            {selected.length === 0 ? (
              <div className="p-6 text-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                Selecciona al menos 1 material de la izquierda para empezar tu mezcla.
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {selected.map(({ material, drops }) => (
                  <div
                    key={material.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/90 border border-slate-200/70 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-900 block truncate">
                        {material.name}
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase">{material.layer}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateDrops(material.id, -1)}
                        className="p-1 rounded-md bg-slate-100 hover:bg-slate-200"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-bold">{drops}</span>
                      <button
                        type="button"
                        onClick={() => updateDrops(material.id, 1)}
                        className="p-1 rounded-md bg-slate-100 hover:bg-slate-200"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeMaterial(material.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Scent Preview */}
            {preview && (
              <div className="pt-4 border-t border-slate-200/70 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Previsualización del Olor Final
                  </span>
                  <span className="text-xs font-bold text-slate-900">{preview.olfactoryFamily}</span>
                </div>

                {/* Pyramid Balance Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                    <span>Salida {preview.topPct}%</span>
                    <span>Corazón {preview.heartPct}%</span>
                    <span>Fondo {preview.basePct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden flex bg-slate-200">
                    <div className="bg-amber-400 h-full" style={{ width: `${preview.topPct}%` }} />
                    <div className="bg-rose-400 h-full" style={{ width: `${preview.heartPct}%` }} />
                    <div className="bg-indigo-600 h-full" style={{ width: `${preview.basePct}%` }} />
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/90 p-3 rounded-xl border border-slate-200/60">
                  <strong>Perfil aromático:</strong> Fragancia{' '}
                  <span className="font-semibold">{preview.olfactoryFamily.toLowerCase()}</span> con carácter{' '}
                  {preview.dominantTraits.join(', ')}.
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/90 border border-slate-200/70 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Duración est.</span>
                      <span className="font-bold text-slate-900">~{preview.estHours} horas</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/90 border border-slate-200/70 flex items-center gap-2">
                    <Wind className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Estela</span>
                      <span className="font-bold text-slate-900 truncate">{preview.sillage}</span>
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-emerald-600" />
                    Recomendaciones del Laboratorio
                  </span>
                  {preview.recommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>

                {/* Similar Catalog Perfumes */}
                {preview.similarPerfumes.length > 0 && (
                  <div className="pt-3 border-t border-slate-200/70 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                      Perfumes reales con ADN similar:
                    </span>
                    <div className="space-y-1.5">
                      {preview.similarPerfumes.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onSelectPerfume(p)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 text-xs transition-colors"
                        >
                          <span className="font-semibold text-slate-900">
                            {p.name} <span className="font-normal text-slate-500">({p.brand})</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-indigo-700 font-semibold">
                            Ver <ArrowUpRight className="w-3 h-3" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
