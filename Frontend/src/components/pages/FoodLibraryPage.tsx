
import type React from 'react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpDown,
  Database,
  Flame,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../hooks/useAuth';
import {
  useCreateFood,
  useDeactivateFood,
  useFoods,
  useUpdateFood,
  useUploadFoodImage,
  useRemoveFoodImage,
} from '../../hooks/useFoods';
import {
  CATEGORY_LABELS,
  DIETARY_LABELS,
  DIETARY_TYPES,
  FOOD_CATEGORIES,
  UNIT_LABELS,
  type DietaryType,
  type FoodCategory,
  type FoodRequest,
  type FoodResponse,
  type FoodSortOption,
} from '../types/food.types';
import { FoodCard } from '../foods/FoodCard';
import { FoodDetailDrawer } from '../foods/FoodDetailDrawer';
import { DietaryBadge } from '../foods/DietaryBadge';
import { FoodFormModal } from '../foods/FoodFormModal';

const DIETARY_OPTIONS: Array<{ value: DietaryType | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All Diets' },
  ...DIETARY_TYPES.map((type) => ({ value: type, label: DIETARY_LABELS[type] })),
];

const CATEGORIES: Array<FoodCategory | 'ALL'> = ['ALL', ...FOOD_CATEGORIES];

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  return fallback;
};

const hasAdminRole = (role?: string | null): boolean => {
  if (!role) return false;
  const normalized = role.toUpperCase();
  return normalized === 'ADMIN' || normalized === 'ROLE_ADMIN';
};

export const FoodLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = hasAdminRole(user?.role);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'ALL'>('ALL');
  const [dietaryType, setDietaryType] = useState<DietaryType | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<FoodSortOption>('protein_desc');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedFood, setSelectedFood] = useState<FoodResponse | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodResponse | null>(null);

  const { data: foods = [], isLoading, isError, refetch, isFetching } = useFoods({
    search,
    category,
    dietaryType,
    sortBy,
    onlyActive: true,
  });

  const createFood = useCreateFood();
  const updateFood = useUpdateFood();
  const deactivateFood = useDeactivateFood();

  const uploadFoodImage = useUploadFoodImage();
  const removeFoodImage = useRemoveFoodImage();

  const stats = useMemo(() => {
    const highProtein = foods.filter((f) => (f.protein ?? 0) >= 15).length;
    const avgCalories =
      foods.length > 0
        ? Math.round(
            foods.reduce((acc, f) => acc + (f.calories ?? 0), 0) / foods.length
          )
        : 0;
    return { total: foods.length, highProtein, avgCalories };
  }, [foods]);

  const hasActiveFilters =
    search !== '' || category !== 'ALL' || dietaryType !== 'ALL';

  const resetFilters = () => {
    setSearch('');
    setCategory('ALL');
    setDietaryType('ALL');
  };

  const handleQuickLog = (food: FoodResponse, quantity: number) => {
    setSelectedFood(null);
    navigate('/nutrition', { state: { prefillFood: food, quantity } });
  };

  const handleOpenCreate = () => {
    if (!isAdmin) return;
    setEditingFood(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (food: FoodResponse) => {
    if (!isAdmin) return;
    setEditingFood(food);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (payload: FoodRequest) => {
    if (!isAdmin) return;

    if (editingFood) {
      updateFood.mutate(
        { id: editingFood.id, payload },
        {
          onSuccess: (updated) => {
            toast.success(`Updated "${updated.name}"`);
            setIsFormOpen(false);
            setEditingFood(null);
            if (selectedFood?.id === updated.id) {
              setSelectedFood(updated);
            }
          },
          onError: (err) => {
            toast.error(getErrorMessage(err, 'Failed to update food'));
          },
        }
      );
    } else {
      createFood.mutate(payload, {
        onSuccess: (created) => {
          toast.success(`Added "${created.name}" to Food Library`);
          setIsFormOpen(false);
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, 'Failed to create food'));
        },
      });
    }
  };

  const handleDeactivate = (food: FoodResponse) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      `Remove "${food.name}" from your active Food Library?`
    );
    if (!confirmed) return;

    deactivateFood.mutate(food.id, {
      onSuccess: () => {
        toast.success(`Removed "${food.name}"`);
        setSelectedFood(null);
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, 'Failed to deactivate food'));
      },
    });
  };

  // Upload or replace a food image.
  const handleUploadImage = (foodId: number, file: File) => {
    if (!isAdmin) return;

    uploadFoodImage.mutate(
      { foodId, file },
      {
        onSuccess: (updatedFood) => {
          toast.success(`Image updated for "${updatedFood.name}"`);

          if (selectedFood?.id === updatedFood.id) {
            setSelectedFood(updatedFood);
          }
        },
        onError: (err) => {
          toast.error(
            getErrorMessage(err, 'Failed to upload food image')
          );
        },
      }
    );
  };

  // Remove an existing food image.
  const handleRemoveImage = (foodId: number) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      'Are you sure you want to remove this food image?'
    );

    if (!confirmed) return;

    removeFoodImage.mutate(foodId, {
      onSuccess: (updatedFood) => {
        toast.success(`Image removed from "${updatedFood.name}"`);

        if (selectedFood?.id === updatedFood.id) {
          setSelectedFood(updatedFood);
        }
      },
      onError: (err) => {
        toast.error(
          getErrorMessage(err, 'Failed to remove food image')
        );
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Food Library
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Browse verified nutritional profiles, compare macros, and scale servings for your meal log.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#111622] dark:text-white dark:hover:bg-white/[0.04]"
            >
              <Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Add Food
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/nutrition')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" />
            Open Nutrition Workbench
          </button>
        </div>
      </div>

      {/* Bento KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Matching Foods
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.total}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <Database className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              High Protein (15g+)
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {stats.highProtein}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600 dark:bg-[#0D111A] dark:text-slate-300">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Avg. Energy / Basis
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.avgCalories}{' '}
              <span className="text-sm font-normal text-slate-400">kcal</span>
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600 dark:bg-[#0D111A] dark:text-slate-300">
            <Flame className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Filter & Controls Surface */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search foods, descriptions, or nutrients (e.g. Magnesium, Paneer, Oats)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Dietary Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50 p-1 dark:bg-[#0D111A]">
            {DIETARY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDietaryType(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  dietaryType === opt.value
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Sort & View Toggle */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as FoodSortOption)}
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200"
              >
                <option value="protein_desc">Highest Protein</option>
                <option value="calories_asc">Lowest Calories</option>
                <option value="calories_desc">Highest Calories</option>
                <option value="fiber_desc">Highest Fiber</option>
                <option value="name_asc">Name (A–Z)</option>
              </select>
            </div>

            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/[0.08] dark:bg-[#0D111A]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`rounded-lg p-1.5 ${
                  viewMode === 'grid'
                    ? 'bg-white text-emerald-600 shadow-sm dark:bg-[#111622] dark:text-emerald-400'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`rounded-lg p-1.5 ${
                  viewMode === 'table'
                    ? 'bg-white text-emerald-600 shadow-sm dark:bg-[#111622] dark:text-emerald-400'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : CATEGORY_LABELS[cat]}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto shrink-0 text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      {isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white py-14 text-center dark:border-rose-500/20 dark:bg-[#111622]">
          <AlertCircle className="h-8 w-8 text-rose-500" />
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            Could not load the food database
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Make sure your Spring Boot server is running on port 8080 and try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#111622]"
            />
          ))}
        </div>
      ) : foods.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-center dark:border-white/[0.08] dark:bg-[#111622]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            No foods match your filters
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search query or switching dietary filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            Reset all filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div
          className={`grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3 ${
            isFetching ? 'opacity-70' : 'opacity-100'
          }`}
        >
          {foods.map((food) => (
            <FoodCard key={food.id} food={food} onSelect={setSelectedFood} />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#111622]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Food</th>
                  <th className="px-4 py-3.5 font-medium">Basis</th>
                  <th className="px-4 py-3.5 text-right font-medium">Calories</th>
                  <th className="px-4 py-3.5 text-right font-medium">Protein</th>
                  <th className="px-4 py-3.5 text-right font-medium">Carbs</th>
                  <th className="px-4 py-3.5 text-right font-medium">Fats</th>
                  <th className="px-4 py-3.5 text-right font-medium">Fiber</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {foods.map((food) => (
                  <tr
                    key={food.id}
                    onClick={() => setSelectedFood(food)}
                    className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <DietaryBadge type={food.dietaryType} compact />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {food.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {CATEGORY_LABELS[food.category] ?? food.category}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {food.nutritionBasisQuantity}{' '}
                      {UNIT_LABELS[food.nutritionBasisUnit] ??
                        food.nutritionBasisUnit}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                      {Math.round(food.calories)} kcal
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {food.protein.toFixed(1)} g
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {food.carbohydrates.toFixed(1)} g
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {food.fats.toFixed(1)} g
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {food.fiber.toFixed(1)} g
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-Over Detail & Serving Calculator */}
      <FoodDetailDrawer
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onQuickLog={handleQuickLog}
        onEdit={isAdmin ? handleOpenEdit : undefined}
        onDeactivate={isAdmin ? handleDeactivate : undefined}
        isDeactivating={deactivateFood.isPending}
        onUploadImage={isAdmin ? handleUploadImage : undefined}
        onRemoveImage={isAdmin ? handleRemoveImage : undefined}
        isUploadingImage={uploadFoodImage.isPending}
        isRemovingImage={removeFoodImage.isPending}
      />

      {/* Add / Edit Food Modal (ADMIN only) */}
      {isAdmin && (
        <FoodFormModal
          isOpen={isFormOpen}
          initialFood={editingFood}
          isSubmitting={createFood.isPending || updateFood.isPending}
          onClose={() => {
            setIsFormOpen(false);
            setEditingFood(null);
          }}
          onSubmit={handleFormSubmit}
        />
      )}
    </div>
  );
};
