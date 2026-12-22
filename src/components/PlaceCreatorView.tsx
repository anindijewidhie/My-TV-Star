import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Cloud,
  Dices,
  Eye,
  EyeOff,
  Globe,
  Grid,
  Layers,
  Lock,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CustomPlaceData,
  CustomPlaceRecord,
  PlaceItem,
  PlaceItemKind,
  StarProfile,
} from '../types';
import {
  PLACE_ITEM_CATALOG,
  PLACE_LIGHTING_MOODS,
  PLACE_TILE_PATTERNS,
  PLACE_WEATHER_FX,
  WORLD_PLACES,
  generateRandomPlaceData,
} from '../data/worldPlaces';
import { OUTFIT_COLOR_MAP, UNIVERSAL_COLOR_SWATCHES } from '../utils/colorUtils';
import { FourColorBar } from './FourColorBar';
import { TvLogo } from './TvLogo';
import { IsometricPlaceCanvas } from './IsometricPlaceCanvas';
import { ColorPickerControl } from './ColorPickerControl';

interface PlaceCreatorViewProps {
  initialRecord: CustomPlaceRecord;
  isEditingExisting: boolean;
  isSignedIn: boolean;
  isSaving?: boolean;
  previewStar?: StarProfile | null;
  onSave: (record: CustomPlaceRecord, playAfterSave?: boolean) => void | Promise<void>;
  onCancel: () => void;
}

const ITEM_CATEGORIES: Array<'Broadcast' | 'World' | 'Leisure' | 'Build'> = [
  'Broadcast',
  'World',
  'Leisure',
  'Build',
];

const SEGMENT_SUGGESTIONS = [
  'Opening Monologue',
  'Runway Showcase',
  'Live Concert Set',
  'Celebrity Interview',
  'Townsville Rescue',
  'Grand Finale Showdown',
  'Party World Crossover',
  'Creator Showcase',
];

export const PlaceCreatorView: React.FC<PlaceCreatorViewProps> = ({
  initialRecord,
  isEditingExisting,
  isSignedIn,
  isSaving = false,
  previewStar = null,
  onSave,
  onCancel,
}) => {
  const [data, setData] = useState<CustomPlaceData>(() => ({
    ...initialRecord.data,
    tags: [...(initialRecord.data.tags || [])],
    items: (initialRecord.data.items || []).map((it) => ({ ...it })),
  }));
  const [isPublic, setIsPublic] = useState<boolean>(initialRecord.isPublic ?? true);
  const [history, setHistory] = useState<CustomPlaceData[]>([]);
  const [activeTab, setActiveTab] = useState<'info' | 'world' | 'objects'>('objects');
  const [activeCategory, setActiveCategory] = useState<'Broadcast' | 'World' | 'Leisure' | 'Build'>('Broadcast');
  const [selectedKind, setSelectedKind] = useState<PlaceItemKind>('stage');
  const [brushColor, setBrushColor] = useState<string>(initialRecord.data.accent || '#FF00FF');
  const [brushScale, setBrushScale] = useState<number>(1);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [showGridLines, setShowGridLines] = useState<boolean>(true);
  const [showStarPreview, setShowStarPreview] = useState<boolean>(Boolean(previewStar));
  const [newTagInput, setNewTagInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedItem = useMemo(
    () => (data.items || []).find((it) => it.id === selectedItemId) || null,
    [data.items, selectedItemId]
  );

  const pushHistory = () => {
    setHistory((prev) => [
      ...prev.slice(-24),
      {
        ...data,
        tags: [...data.tags],
        items: data.items.map((it) => ({ ...it })),
      },
    ]);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setData(prev);
    setSelectedItemId(null);
  };

  const updateField = <K extends keyof CustomPlaceData>(key: K, value: CustomPlaceData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg(null);
  };

  const handleTileClick = (gx: number, gy: number) => {
    // If user clicked a tile while an item is selected, move the selected item there if unoccupied
    const existing = data.items.find((it) => it.gx === gx && it.gy === gy);
    if (existing) {
      setSelectedItemId(existing.id);
      setBrushColor(existing.color);
      setBrushScale(existing.scale ?? 1);
      return;
    }

    if (selectedItemId) {
      pushHistory();
      setData((prev) => ({
        ...prev,
        items: prev.items.map((it) => (it.id === selectedItemId ? { ...it, gx, gy } : it)),
      }));
      return;
    }

    if (data.items.length >= 200) {
      setErrorMsg('Maximum 200 pieces per single isometric map reached.');
      return;
    }

    pushHistory();
    const newItem: PlaceItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: selectedKind,
      gx,
      gy,
      color: brushColor,
      scale: brushScale,
    };
    setData((prev) => ({ ...prev, items: [...prev.items, newItem] }));
    setSelectedItemId(newItem.id);
  };

  const handleItemClick = (item: PlaceItem) => {
    if (selectedItemId === item.id) {
      setSelectedItemId(null);
      return;
    }
    setSelectedItemId(item.id);
    setBrushColor(item.color);
    setBrushScale(item.scale ?? 1);
  };

  const updateSelectedItem = (patch: Partial<PlaceItem>) => {
    if (!selectedItemId) return;
    setData((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === selectedItemId ? { ...it, ...patch } : it)),
    }));
  };

  const deleteSelectedItem = () => {
    if (!selectedItemId) return;
    pushHistory();
    setData((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== selectedItemId),
    }));
    setSelectedItemId(null);
  };

  const handleClearObjects = () => {
    if (data.items.length === 0) return;
    pushHistory();
    setData((prev) => ({ ...prev, items: [] }));
    setSelectedItemId(null);
  };

  const handleRandomize = () => {
    pushHistory();
    const next = generateRandomPlaceData(data.name.trim() ? data.name : undefined);
    setData(next);
    setSelectedItemId(null);
  };

  const handleLoadTemplate = (templateId: string) => {
    const found = WORLD_PLACES.find((w) => w.id === templateId);
    if (!found) return;
    pushHistory();
    setData({
      ...found.data,
      name: data.name.trim() || `${found.shortName} Remix`,
      shortName: data.shortName.trim() || found.shortName,
      tags: [...found.data.tags],
      items: found.data.items.map((it, idx) => ({
        ...it,
        id: `tpl-${Date.now()}-${idx}`,
      })),
    });
    setSelectedItemId(null);
  };

  const handleAddTag = () => {
    const clean = newTagInput.trim();
    if (!clean) return;
    if (data.tags.includes(clean)) {
      setNewTagInput('');
      return;
    }
    if (data.tags.length >= 30) {
      setErrorMsg('You can add up to 30 tags per place.');
      return;
    }
    updateField('tags', [...data.tags, clean.slice(0, 28)]);
    setNewTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    updateField(
      'tags',
      data.tags.filter((t) => t !== tag)
    );
  };

  const handleGridSizeChange = (nextSize: number) => {
    const clamped = Math.max(4, Math.min(14, nextSize));
    setData((prev) => ({
      ...prev,
      gridSize: clamped,
      items: prev.items.map((it) => ({
        ...it,
        gx: Math.min(clamped - 1, Math.max(0, it.gx)),
        gy: Math.min(clamped - 1, Math.max(0, it.gy)),
      })),
    }));
  };

  const buildRecord = (): CustomPlaceRecord | null => {
    const name = data.name.trim();
    if (!name) {
      setErrorMsg('Please give your isometric place a name.');
      setActiveTab('info');
      return null;
    }
    const shortName = (data.shortName.trim() || name).slice(0, 24);
    return {
      ...initialRecord,
      isPublic,
      updatedAtMs: Date.now(),
      data: {
        ...data,
        name: name.slice(0, 80),
        shortName,
        districtLabel: (data.districtLabel.trim() || 'Player World').slice(0, 60),
        description: data.description.trim().slice(0, 320),
        defaultSegment: (data.defaultSegment.trim() || 'Live Showcase').slice(0, 80),
        tags: data.tags.slice(0, 30),
        items: data.items.slice(0, 200),
      },
    };
  };

  const handleSaveClick = async (playAfterSave = false) => {
    const rec = buildRecord();
    if (!rec) return;
    await onSave(rec, playAfterSave);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC] dark:bg-[#0B0912] text-[#0D0D12] dark:text-[#F8FAFC]">
      <FourColorBar heightClass="h-2" />

      {/* Top Sticky Editor Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#120F1B]/95 backdrop-blur-md border-b border-[#0D0D12]/12 dark:border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-2 rounded-xl border border-[#0D0D12]/15 dark:border-white/20 hover:border-[#0080FF] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <div className="hidden sm:flex items-center shrink-0">
              <TvLogo size="sm" layout="lockup" />
            </div>
            <div className="min-w-0 border-l border-[#0D0D12]/15 dark:border-white/15 pl-3">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C25600] dark:text-[#FF9E3D]">
                {isEditingExisting ? 'Editing Isometric Place' : 'New Isometric Place'} · Unlimited
              </div>
              <div className="font-brand text-sm sm:text-base font-bold truncate">
                {data.name || 'Untitled World'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPublic((p) => !p)}
              className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isPublic
                  ? 'border-[#00E038] bg-[#00E038]/15 text-[#0F5132] dark:text-[#7CFF96]'
                  : 'border-[#0D0D12]/20 dark:border-white/20 opacity-80'
              }`}
              title={
                isSignedIn
                  ? 'Choose whether other players can discover and visit this place'
                  : 'Sign in with Google to share publicly across devices'
              }
            >
              {isPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{isPublic ? 'Public' : 'Private'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveClick(false)}
              disabled={isSaving}
              className="px-3.5 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#1A1628] hover:border-[#FF00FF] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveClick(true)}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-[#00E038] hover:bg-[#2EE652] text-[#0D0D12] border border-[#0D0D12]/20 text-xs font-brand font-bold uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Save &amp; Play</span>
            </button>
          </div>
        </div>
        <FourColorBar heightClass="h-1" />
      </header>

      {errorMsg && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-xl border border-[#FF00FF] bg-[#FF00FF]/10 px-4 py-2.5 text-xs font-bold flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Split Builder Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Interactive Isometric Canvas */}
        <section className="lg:col-span-7 lg:sticky lg:top-24 space-y-3">
          <div className="rounded-3xl border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] overflow-hidden shadow-sm">
            {/* Viewport toolbar */}
            <div className="px-4 py-2.5 border-b border-[#0D0D12]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-mono font-bold text-[11px] opacity-80">
                <span>{data.gridSize}×{data.gridSize} Iso Grid</span>
                <span>·</span>
                <span>{data.items.length} pieces</span>
                <span>·</span>
                <span>{selectedItemId ? 'Click tile to move selected' : `Click tile to place ${selectedKind}`}</span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowGridLines((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    showGridLines
                      ? 'border-[#0080FF] bg-[#0080FF]/12 text-[#0055B3] dark:text-[#7CC4FF]'
                      : 'border-[#0D0D12]/15 dark:border-white/15'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Grid</span>
                </button>

                {previewStar && (
                  <button
                    type="button"
                    onClick={() => setShowStarPreview((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                      showStarPreview
                        ? 'border-[#FF00FF] bg-[#FF00FF]/12 text-[#9B009B] dark:text-[#FF9BFF]'
                        : 'border-[#0D0D12]/15 dark:border-white/15'
                    }`}
                  >
                    {showStarPreview ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>Star Preview</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0}
                  className="px-2.5 py-1 rounded-lg border border-[#0D0D12]/15 dark:border-white/15 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-40"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>

                <button
                  type="button"
                  onClick={handleRandomize}
                  className="px-2.5 py-1 rounded-lg border border-[#0D0D12]/15 dark:border-white/15 bg-[#FF8000] text-[#0D0D12] text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer hover:brightness-105"
                >
                  <Dices className="w-3.5 h-3.5" />
                  <span>Randomize</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearObjects}
                  disabled={data.items.length === 0}
                  className="px-2.5 py-1 rounded-lg border border-[#0D0D12]/15 dark:border-white/15 hover:border-red-500 hover:text-red-500 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="aspect-[16/10] w-full">
              <IsometricPlaceCanvas
                data={data}
                interactive
                selectedItemId={selectedItemId}
                selectedPlacementKind={selectedItemId ? null : selectedKind}
                onTileClick={handleTileClick}
                onItemClick={handleItemClick}
                showGridLines={showGridLines}
                previewStar={showStarPreview ? previewStar : null}
              />
            </div>

            <FourColorBar heightClass="h-1.5" />
          </div>

          {/* Selected Piece Inspector Strip */}
          {selectedItem && (
            <div className="rounded-2xl border border-[#FF00FF]/45 bg-white dark:bg-[#14101E] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#B800B8] dark:text-[#FF85FF]">
                    Selected Piece · Tile ({selectedItem.gx}, {selectedItem.gy})
                  </div>
                  <div className="text-sm font-bold capitalize">
                    {PLACE_ITEM_CATALOG.find((c) => c.kind === selectedItem.kind)?.label || selectedItem.kind}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItemId(null)}
                    className="px-3 py-1.5 rounded-lg border border-[#0D0D12]/15 dark:border-white/20 text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    Done Moving
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelectedItem}
                    className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer hover:bg-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <ColorPickerControl
                  label="Piece Color"
                  value={selectedItem.color}
                  onChange={(hex) => {
                    setBrushColor(hex);
                    updateSelectedItem({ color: hex });
                  }}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#FF00FF"
                  compact
                />
                <div className="rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 bg-zinc-50 dark:bg-[#0B0912] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Scale</span>
                    <span className="font-mono tabular-nums">{(selectedItem.scale ?? 1).toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={selectedItem.scale ?? 1}
                    onChange={(e) => {
                      const sc = Number(e.target.value);
                      setBrushScale(sc);
                      updateSelectedItem({ scale: sc });
                    }}
                    className="w-full accent-[#FF00FF]"
                  />
                  <div className="text-[11px] opacity-65">
                    Tip: Click any empty tile on the isometric grid to move this piece there.
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right: Tabbed Unlimited Place Controls */}
        <section className="lg:col-span-5 space-y-4">
          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E]">
            {[
              { id: 'objects' as const, label: 'Objects', icon: Layers },
              { id: 'world' as const, label: 'World & Colors', icon: Palette },
              { id: 'info' as const, label: 'Info & Tags', icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0D0D12] dark:bg-white text-white dark:text-[#0D0D12]'
                      : 'hover:bg-zinc-100 dark:hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Objects Palette */}
          {activeTab === 'objects' && (
            <div className="space-y-4 rounded-3xl border border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-brand text-lg font-bold">Isometric Props &amp; Sets</h2>
                  <p className="text-xs opacity-70">
                    Pick any piece and click a diamond tile to place it.
                  </p>
                </div>
                {selectedItemId && (
                  <button
                    type="button"
                    onClick={() => setSelectedItemId(null)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#00E038] text-[#0D0D12] text-[11px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    + Place Mode
                  </button>
                )}
              </div>

              {/* Category selector */}
              <div className="flex flex-wrap gap-1.5">
                {ITEM_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap cursor-pointer transition-colors ${
                      activeCategory === cat
                        ? 'bg-[#FF00FF] text-white border-[#FF00FF]'
                        : 'border-[#0D0D12]/15 dark:border-white/15 hover:border-[#FF00FF]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Prop grid */}
              <div className="grid grid-cols-2 gap-2">
                {PLACE_ITEM_CATALOG.filter((item) => item.category === activeCategory).map(
                  (item) => {
                    const active = selectedKind === item.kind && !selectedItemId;
                    return (
                      <button
                        key={item.kind}
                        type="button"
                        onClick={() => {
                          setSelectedItemId(null);
                          setSelectedKind(item.kind);
                          setBrushColor(item.defaultColor);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                          active
                            ? 'border-[#0080FF] bg-[#0080FF]/12 ring-2 ring-[#0080FF]/30'
                            : 'border-[#0D0D12]/12 dark:border-white/15 hover:border-[#0080FF]'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-lg border border-[#0D0D12]/25 shrink-0"
                          style={{ backgroundColor: item.defaultColor }}
                        />
                        <span className="text-xs font-bold truncate">{item.label}</span>
                      </button>
                    );
                  }
                )}
              </div>

              {/* Placement Brush Color & Scale */}
              <div className="pt-2 border-t border-[#0D0D12]/10 dark:border-white/10 space-y-3">
                <ColorPickerControl
                  label="Next Piece Color"
                  value={brushColor}
                  onChange={setBrushColor}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#FF00FF"
                  compact
                />
                <div className="flex items-center gap-3 px-1">
                  <span className="text-xs font-bold whitespace-nowrap">Next Scale</span>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={brushScale}
                    onChange={(e) => setBrushScale(Number(e.target.value))}
                    className="flex-1 accent-[#0080FF]"
                  />
                  <span className="text-xs font-mono font-bold tabular-nums w-12 text-right">
                    {brushScale.toFixed(2)}×
                  </span>
                </div>
              </div>

              {/* Placed objects list */}
              {data.items.length > 0 && (
                <div className="pt-2 border-t border-[#0D0D12]/10 dark:border-white/10 space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                    Placed Pieces ({data.items.length})
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {data.items.map((it) => {
                      const entry = PLACE_ITEM_CATALOG.find((c) => c.kind === it.kind);
                      const isSel = it.id === selectedItemId;
                      return (
                        <div
                          key={it.id}
                          onClick={() => handleItemClick(it)}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                            isSel
                              ? 'border-[#FF00FF] bg-[#FF00FF]/12'
                              : 'border-[#0D0D12]/10 dark:border-white/10 hover:border-[#FF00FF]/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-3.5 h-3.5 rounded border border-[#0D0D12]/25 shrink-0"
                              style={{ backgroundColor: it.color }}
                            />
                            <span className="font-bold truncate">{entry?.label || it.kind}</span>
                            <span className="font-mono text-[10px] opacity-60">
                              ({it.gx},{it.gy})
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              pushHistory();
                              setData((prev) => ({
                                ...prev,
                                items: prev.items.filter((x) => x.id !== it.id),
                              }));
                              if (selectedItemId === it.id) setSelectedItemId(null);
                            }}
                            className="p-1 opacity-60 hover:opacity-100 hover:text-red-500 cursor-pointer"
                            aria-label="Remove piece"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: World & Full-Spectrum Colors */}
          {activeTab === 'world' && (
            <div className="space-y-4 rounded-3xl border border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] p-4 sm:p-5">
              {/* Grid Size */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Isometric Grid Size</span>
                  <span className="font-mono tabular-nums">{data.gridSize} × {data.gridSize} tiles</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={14}
                  value={data.gridSize}
                  onChange={(e) => handleGridSizeChange(Number(e.target.value))}
                  className="w-full accent-[#00E038]"
                />
              </div>

              {/* Tile Pattern */}
              <div className="space-y-2">
                <div className="text-xs font-bold">Tile Pattern</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {PLACE_TILE_PATTERNS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => updateField('tilePattern', pat.id)}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-colors ${
                        data.tilePattern === pat.id
                          ? 'bg-[#0080FF] text-white border-[#0080FF]'
                          : 'border-[#0D0D12]/15 dark:border-white/15 hover:border-[#0080FF]'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lighting Mood */}
              <div className="space-y-2">
                <div className="text-xs font-bold">Sky &amp; Lighting Mood</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {PLACE_LIGHTING_MOODS.map((mood) => (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => {
                        setData((prev) => ({
                          ...prev,
                          lightingMood: mood.id,
                          skyTopColor: mood.skyTop,
                          skyBottomColor: mood.skyBottom,
                        }));
                      }}
                      className={`p-2 rounded-xl border text-[11px] font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                        data.lightingMood === mood.id
                          ? 'border-[#FF8000] ring-2 ring-[#FF8000]/35'
                          : 'border-[#0D0D12]/15 dark:border-white/15 hover:border-[#FF8000]'
                      }`}
                    >
                      <span
                        className="w-6 h-5 rounded-md border border-[#0D0D12]/20 shrink-0"
                        style={{
                          background: `linear-gradient(180deg, ${mood.skyTop}, ${mood.skyBottom})`,
                        }}
                      />
                      <span className="truncate">{mood.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Weather FX */}
              <div className="space-y-2">
                <div className="text-xs font-bold">Atmosphere &amp; Weather FX</div>
                <div className="flex flex-wrap gap-1.5">
                  {PLACE_WEATHER_FX.map((fx) => (
                    <button
                      key={fx.id}
                      type="button"
                      onClick={() => updateField('weatherFx', fx.id)}
                      className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
                        data.weatherFx === fx.id
                          ? 'bg-[#00E038] text-[#0D0D12] border-[#00E038]'
                          : 'border-[#0D0D12]/15 dark:border-white/15 hover:border-[#00E038]'
                      }`}
                    >
                      {fx.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Full-spectrum Color Pickers */}
              <div className="space-y-3 pt-2 border-t border-[#0D0D12]/10 dark:border-white/10">
                <ColorPickerControl
                  label="Sky Top"
                  value={data.skyTopColor}
                  onChange={(hex) => updateField('skyTopColor', hex)}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#38BDF8"
                  compact
                />
                <ColorPickerControl
                  label="Sky Horizon"
                  value={data.skyBottomColor}
                  onChange={(hex) => updateField('skyBottomColor', hex)}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#E0F2FE"
                  compact
                />
                <ColorPickerControl
                  label="Platform Ground"
                  value={data.groundColor}
                  onChange={(hex) => updateField('groundColor', hex)}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#E2E8F0"
                  compact
                />
                <ColorPickerControl
                  label="Slab Edge"
                  value={data.edgeColor}
                  onChange={(hex) => updateField('edgeColor', hex)}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#334155"
                  compact
                />
                <ColorPickerControl
                  label="Primary Accent"
                  value={data.accent}
                  onChange={(hex) => updateField('accent', hex)}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#FF00FF"
                  compact
                />
                <ColorPickerControl
                  label="Secondary Accent"
                  value={data.secondaryHex}
                  onChange={(hex) => updateField('secondaryHex', hex)}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#0080FF"
                  compact
                />
              </div>
            </div>
          )}

          {/* Tab 3: Info, Tags & Starter Templates */}
          {activeTab === 'info' && (
            <div className="space-y-4 rounded-3xl border border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] p-4 sm:p-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold">Place Name</label>
                <input
                  type="text"
                  value={data.name}
                  onChange={(e) => {
                    const v = e.target.value;
                    setData((prev) => ({
                      ...prev,
                      name: v,
                      shortName: prev.shortName === prev.name.slice(0, 24) ? v.slice(0, 24) : prev.shortName,
                    }));
                  }}
                  placeholder="e.g. Sunset Sky Rooftop"
                  maxLength={80}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] text-sm font-bold outline-none focus:border-[#FF00FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold">Short Name</label>
                  <input
                    type="text"
                    value={data.shortName}
                    onChange={(e) => updateField('shortName', e.target.value)}
                    placeholder="Sky Rooftop"
                    maxLength={24}
                    className="w-full px-3 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] text-xs font-bold outline-none focus:border-[#0080FF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold">District / Channel</label>
                  <input
                    type="text"
                    value={data.districtLabel}
                    onChange={(e) => updateField('districtLabel', e.target.value)}
                    placeholder="CH 9 · Creator Zone"
                    maxLength={60}
                    className="w-full px-3 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] text-xs font-bold outline-none focus:border-[#0080FF]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold">Description</label>
                <textarea
                  rows={3}
                  value={data.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe your custom broadcast world..."
                  maxLength={320}
                  className="w-full px-3 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] text-xs outline-none focus:border-[#FF00FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold">Default Show Segment</label>
                <input
                  type="text"
                  list="segment-suggestions"
                  value={data.defaultSegment}
                  onChange={(e) => updateField('defaultSegment', e.target.value)}
                  placeholder="Type any custom segment name..."
                  maxLength={80}
                  className="w-full px-3 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] text-xs font-bold outline-none focus:border-[#00E038]"
                />
                <datalist id="segment-suggestions">
                  {SEGMENT_SUGGESTIONS.map((seg) => (
                    <option key={seg} value={seg} />
                  ))}
                </datalist>
              </div>

              {/* Unlimited Custom Tags */}
              <div className="space-y-2">
                <label className="text-xs font-bold">Custom Tags ({data.tags.length})</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Add any tag..."
                    maxLength={28}
                    className="flex-1 px-3 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] text-xs outline-none focus:border-[#FF8000]"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-2 rounded-xl bg-[#FF8000] text-[#0D0D12] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
                {data.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {data.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-white/10 text-[11px] font-bold"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="opacity-65 hover:opacity-100 cursor-pointer"
                          aria-label={`Remove ${tag}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Visibility */}
              <div className="pt-2 border-t border-[#0D0D12]/10 dark:border-white/10 space-y-2">
                <div className="text-xs font-bold">Visibility</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPublic(true)}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      isPublic
                        ? 'border-[#00E038] bg-[#00E038]/15'
                        : 'border-[#0D0D12]/15 dark:border-white/15'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Public World</span>
                    {isPublic && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPublic(false)}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      !isPublic
                        ? 'border-[#0080FF] bg-[#0080FF]/15'
                        : 'border-[#0D0D12]/15 dark:border-white/15'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Private Draft</span>
                    {!isPublic && <Check className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {!isSignedIn && (
                  <p className="text-[11px] opacity-65 flex items-center gap-1.5">
                    <Cloud className="w-3.5 h-3.5 shrink-0" />
                    <span>Saved locally in this browser. Sign in with Google to sync and share online.</span>
                  </p>
                )}
              </div>

              {/* Load Starter Template */}
              <div className="pt-2 border-t border-[#0D0D12]/10 dark:border-white/10 space-y-2">
                <div className="text-xs font-bold">Start from a Built-In Template</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {WORLD_PLACES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleLoadTemplate(tpl.id)}
                      className="px-2.5 py-2 rounded-xl border border-[#0D0D12]/12 dark:border-white/15 hover:border-[#0080FF] text-[11px] font-bold text-left truncate cursor-pointer"
                    >
                      {tpl.shortName}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
