
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  ImagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  UNIT_LABELS,
  type FoodResponse,
} from '../../components/types/food.types';
import { DietaryBadge } from './DietaryBadge';

interface FoodDetailDrawerProps {
  food: FoodResponse | null;
  onClose: () => void;
  onQuickLog?: (food: FoodResponse, quantity: number) => void;
  onEdit?: (food: FoodResponse) => void;
  onDeactivate?: (food: FoodResponse) => void;
  isDeactivating?: boolean;
  onUploadImage?: (foodId: number, file: File) => void;
  onRemoveImage?: (foodId: number) => void;
  isUploadingImage?: boolean;
  isRemovingImage?: boolean;
}

export const FoodDetailDrawer: React.FC<FoodDetailDrawerProps> = ({
  food,
  onClose,
  onQuickLog,
  onEdit,
  onDeactivate,
  isDeactivating = false,
  onUploadImage,
  onRemoveImage,
  isUploadingImage = false,
  isRemovingImage = false,
}) => {
  if (!food) return null;

  return (
    <FoodDetailDrawerContent
      key={food.id}
      food={food}
      onClose={onClose}
      onQuickLog={onQuickLog}
      onEdit={onEdit}
      onDeactivate={onDeactivate}
      isDeactivating={isDeactivating}
      onUploadImage={onUploadImage}
      onRemoveImage={onRemoveImage}
      isUploadingImage={isUploadingImage}
      isRemovingImage={isRemovingImage}
    />
  );
};

interface FoodDetailDrawerContentProps {
  food: FoodResponse;
  onClose: () => void;
  onQuickLog?: (food: FoodResponse, quantity: number) => void;
  onEdit?: (food: FoodResponse) => void;
  onDeactivate?: (food: FoodResponse) => void;
  isDeactivating?: boolean;
  onUploadImage?: (foodId: number, file: File) => void;
  onRemoveImage?: (foodId: number) => void;
  isUploadingImage?: boolean;
  isRemovingImage?: boolean;
}

const FoodDetailDrawerContent: React.FC<FoodDetailDrawerContentProps> = ({
  food,
  onClose,
  onQuickLog,
  onEdit,
  onDeactivate,
  isDeactivating = false,
  onUploadImage,
  onRemoveImage,
  isUploadingImage = false,
  isRemovingImage = false,
}) => {
  const [quantity, setQuantity] = useState<number>(
    food.nutritionBasisQuantity
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleImageSelection = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      window.alert('Only JPEG, PNG and WEBP images are allowed.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      window.alert('Image size must not exceed 5 MB.');
      event.target.value = '';
      return;
    }

    onUploadImage?.(food.id, file);
    event.target.value = '';
  };

  const basisQty = food.nutritionBasisQuantity || 1;
  const multiplier = quantity > 0 ? quantity / basisQty : 0;

  const scaled = {
    calories: (food.calories ?? 0) * multiplier,
    protein: (food.protein ?? 0) * multiplier,
    carbs: (food.carbohydrates ?? 0) * multiplier,
    fats: (food.fats ?? 0) * multiplier,
    fiber: (food.fiber ?? 0) * multiplier,
  };

  const highlights = food.nutrientHighlights ?? [];

  const unitLabel =
    UNIT_LABELS[food.nutritionBasisUnit] ?? food.nutritionBasisUnit;

  const presets =
    food.nutritionBasisUnit === 'PIECE' ? [1, 2, 3, 4] : [50, 100, 150, 200];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/[0.08] dark:bg-[#111622]"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-6 dark:border-white/[0.08]">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2.5">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:bg-[#0D111A] dark:text-slate-400">
                {CATEGORY_LABELS[food.category] ?? food.category}
              </span>

              <DietaryBadge type={food.dietaryType} />
            </div>

            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {food.name}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(food)}
                aria-label="Edit food"
                title="Edit food"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}

            {onDeactivate && (
              <button
                type="button"
                onClick={() => onDeactivate(food)}
                disabled={isDeactivating}
                aria-label="Deactivate food"
                title="Deactivate food"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Food Image */}
          <div className="space-y-3">
            {food.imageUrl ? (
              <img
                src={food.imageUrl}
                alt={food.name}
                className="h-52 w-full rounded-2xl border border-slate-200 object-cover dark:border-white/[0.08]"
              />
            ) : (
              <div className="flex h-52 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 dark:border-white/[0.12] dark:bg-[#0D111A]">
                <ImagePlus className="h-8 w-8 text-slate-400" />

                <span className="text-xs text-slate-500 dark:text-slate-400">
                  No food image available
                </span>
              </div>
            )}

            {onUploadImage && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageSelection}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={isUploadingImage || isRemovingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ImagePlus className="h-4 w-4" />

                  {isUploadingImage
                    ? 'Uploading...'
                    : food.imageUrl
                      ? 'Replace Image'
                      : 'Upload Image'}
                </button>

                {food.imageUrl && onRemoveImage && (
                  <button
                    type="button"
                    disabled={isUploadingImage || isRemovingImage}
                    onClick={() => onRemoveImage(food.id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/20 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />

                    {isRemovingImage ? 'Removing...' : 'Remove Image'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Description */}
          {food.description && (
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {food.description}
            </p>
          )}

          {/* Serving Calculator */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#0D111A]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Serving Calculator
              </span>

              <button
                type="button"
                onClick={() => setQuantity(food.nutritionBasisQuantity)}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
              >
                <RotateCcw className="h-3 w-3" />
                Reset ({food.nutritionBasisQuantity} {unitLabel})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                step={food.nutritionBasisUnit === 'PIECE' ? 1 : 10}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(0, Number(e.target.value)))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-base font-semibold tabular-nums text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
              />

              <span className="shrink-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 dark:border-white/[0.08] dark:bg-[#111622] dark:text-slate-300">
                {unitLabel}
              </span>
            </div>

            <div className="mt-3 flex gap-2">
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setQuantity(val)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-medium tabular-nums transition-colors ${
                    quantity === val
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#111622] dark:text-slate-300'
                  }`}
                >
                  {val} {unitLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Scaled Nutrition Breakdown */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between rounded-xl border border-emerald-500/20 bg-emerald-50/60 px-4 py-3 dark:bg-emerald-500/10">
              <span className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
                Total Energy
              </span>

              <span className="text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {Math.round(scaled.calories)} kcal
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  label: 'Protein',
                  value: scaled.protein,
                  accent: 'text-emerald-600 dark:text-emerald-400',
                },
                {
                  label: 'Carbohydrates',
                  value: scaled.carbs,
                  accent: 'text-slate-900 dark:text-white',
                },
                {
                  label: 'Fats',
                  value: scaled.fats,
                  accent: 'text-slate-900 dark:text-white',
                },
                {
                  label: 'Dietary Fiber',
                  value: scaled.fiber,
                  accent: 'text-slate-900 dark:text-white',
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/[0.08] dark:bg-[#0D111A]"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {m.label}
                  </div>

                  <div
                    className={`mt-0.5 text-lg font-bold tabular-nums ${m.accent}`}
                  >
                    {m.value.toFixed(1)} g
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Nutrient Highlights */}
          {highlights.length > 0 && (
            <div>
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Micronutrient & Trait Highlights
              </div>

              <div className="flex flex-wrap gap-2">
                {highlights.map((highlight, idx) => (
                  <span
                    key={`${highlight}-${idx}`}
                    className="rounded-lg border border-emerald-500/20 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                  >
                    {highlight}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="border-t border-slate-200 p-4 dark:border-white/[0.08]">
          <button
            type="button"
            disabled={quantity <= 0}
            onClick={() => onQuickLog?.(food, quantity)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Log {quantity} {unitLabel} to Nutrition Workbench
          </button>
        </div>
      </div>
    </div>
  );
};
