import type React from 'react';
import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  DIETARY_LABELS,
  DIETARY_TYPES,
  FOOD_CATEGORIES,
  NUTRITION_UNITS,
  UNIT_LABELS,
  type DietaryType,
  type FoodCategory,
  type FoodRequest,
  type FoodResponse,
  type NutritionUnit,
} from '../../components/types/food.types';

interface FoodFormModalProps {
  isOpen: boolean;
  initialFood?: FoodResponse | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: FoodRequest) => void;
}

const HTTP_URL_REGEX = /^https?:\/\/\S+$/i;

export const FoodFormModal: React.FC<FoodFormModalProps> = ({
  isOpen,
  initialFood,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <FoodFormModalContent
      key={initialFood?.id ?? 'new'}
      initialFood={initialFood}
      isSubmitting={isSubmitting}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
};

interface FoodFormModalContentProps {
  initialFood?: FoodResponse | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: FoodRequest) => void;
}

const FoodFormModalContent: React.FC<FoodFormModalContentProps> = ({
  initialFood,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(initialFood?.name ?? '');
  const [description, setDescription] = useState(
    initialFood?.description ?? ''
  );
  const [category, setCategory] = useState<FoodCategory>(
    initialFood?.category ?? 'GRAINS'
  );
  const [dietaryType, setDietaryType] = useState<DietaryType>(
    initialFood?.dietaryType ?? 'VEGETARIAN'
  );
  const [nutritionBasisQuantity, setNutritionBasisQuantity] = useState(
    initialFood ? String(initialFood.nutritionBasisQuantity) : '100'
  );
  const [nutritionBasisUnit, setNutritionBasisUnit] = useState<NutritionUnit>(
    initialFood?.nutritionBasisUnit ?? 'GRAM'
  );
  const [calories, setCalories] = useState(
    initialFood ? String(initialFood.calories) : ''
  );
  const [protein, setProtein] = useState(
    initialFood ? String(initialFood.protein) : ''
  );
  const [carbohydrates, setCarbohydrates] = useState(
    initialFood ? String(initialFood.carbohydrates) : ''
  );
  const [fats, setFats] = useState(
    initialFood ? String(initialFood.fats) : ''
  );
  const [fiber, setFiber] = useState(
    initialFood ? String(initialFood.fiber) : '0'
  );
  const [imageUrl, setImageUrl] = useState(initialFood?.imageUrl ?? '');
  const [highlightsText, setHighlightsText] = useState(
    (initialFood?.nutrientHighlights ?? []).join(', ')
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    const trimmedUrl = imageUrl.trim();

    if (!trimmedName) {
      setError('Food name is required.');
      return;
    }
    if (trimmedName.length > 150) {
      setError('Food name cannot exceed 150 characters.');
      return;
    }
    if (trimmedDesc.length > 500) {
      setError('Description cannot exceed 500 characters.');
      return;
    }
    if (trimmedUrl && !HTTP_URL_REGEX.test(trimmedUrl)) {
      setError('Image URL must be a valid HTTP or HTTPS URL.');
      return;
    }

    const basisQty = Number(nutritionBasisQuantity);
    const cal = Number(calories);
    const pro = Number(protein);
    const carb = Number(carbohydrates);
    const fat = Number(fats);
    const fib = Number(fiber);

    if (!Number.isFinite(basisQty) || basisQty < 0.01) {
      setError('Basis quantity must be greater than zero.');
      return;
    }
    if ([cal, pro, carb, fat, fib].some((n) => !Number.isFinite(n) || n < 0)) {
      setError('Calories and macro values must be 0 or greater.');
      return;
    }

    const nutrientHighlights = highlightsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload: FoodRequest = {
      name: trimmedName,
      description: trimmedDesc || undefined,
      category,
      dietaryType,
      nutritionBasisQuantity: basisQty,
      nutritionBasisUnit,
      calories: cal,
      protein: pro,
      carbohydrates: carb,
      fats: fat,
      fiber: fib,
      imageUrl: trimmedUrl || undefined,
      nutrientHighlights:
        nutrientHighlights.length > 0 ? nutrientHighlights : undefined,
    };

    onSubmit(payload);
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white';
  const labelClass =
    'mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/[0.08] dark:bg-[#111622]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/[0.08]">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {initialFood ? 'Edit Food' : 'Add Custom Food'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Nutritional values will be saved directly to your Food Library.
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className={labelClass}>Food Name *</label>
            <input
              type="text"
              required
              maxLength={150}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Low-Fat Paneer"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              rows={2}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional short notes about preparation or source..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FoodCategory)}
                className={inputClass}
              >
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Dietary Type *</label>
              <select
                value={dietaryType}
                onChange={(e) => setDietaryType(e.target.value as DietaryType)}
                className={inputClass}
              >
                {DIETARY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {DIETARY_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Basis Quantity *</label>
              <input
                type="number"
                required
                min="0.01"
                step="any"
                value={nutritionBasisQuantity}
                onChange={(e) => setNutritionBasisQuantity(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Basis Unit *</label>
              <select
                value={nutritionBasisUnit}
                onChange={(e) =>
                  setNutritionBasisUnit(e.target.value as NutritionUnit)
                }
                className={inputClass}
              >
                {NUTRITION_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit} ({UNIT_LABELS[unit]})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div>
              <label className={labelClass}>Calories *</label>
              <input
                type="number"
                required
                min="0"
                step="any"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="kcal"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Protein (g) *</label>
              <input
                type="number"
                required
                min="0"
                step="any"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Carbs (g) *</label>
              <input
                type="number"
                required
                min="0"
                step="any"
                value={carbohydrates}
                onChange={(e) => setCarbohydrates(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Fats (g) *</label>
              <input
                type="number"
                required
                min="0"
                step="any"
                value={fats}
                onChange={(e) => setFats(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className={labelClass}>Fiber (g) *</label>
              <input
                type="number"
                required
                min="0"
                step="any"
                value={fiber}
                onChange={(e) => setFiber(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Nutrient Highlights (comma-separated)
            </label>
            <input
              type="text"
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder="e.g. High Calcium, Complete Protein, Low GI"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Image URL (optional)</label>
            <input
              type="url"
              maxLength={500}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-white/[0.08]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.04]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {initialFood ? 'Save Changes' : 'Create Food'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};