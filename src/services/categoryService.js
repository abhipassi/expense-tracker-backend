import { Category } from '../models/Category.js';
import { UserCategoryPreference } from '../models/UserCategoryPreference.js';
import { ApiError } from '../utils/apiResponse.js';

// Merges global categories (with this user's hide/reorder preferences) and
// their own personal categories — never duplicates a global one per user.
export async function listCategoriesForUser(userId, type) {
  const filter = type ? { type } : {};
  const [globalCategories, personalCategories, preferences] = await Promise.all([
    Category.find({ ...filter, ownerUserId: null, isArchived: false }).sort({ order: 1 }),
    Category.find({ ...filter, ownerUserId: userId, isArchived: false }).sort({ order: 1 }),
    UserCategoryPreference.find({ userId }),
  ]);

  const prefByCategory = new Map(preferences.map((p) => [p.categoryId.toString(), p]));

  const merged = [...globalCategories, ...personalCategories]
    .map((category) => {
      const pref = prefByCategory.get(category._id.toString());
      return {
        ...category.toJSON(),
        isGlobal: category.ownerUserId === null,
        hidden: pref?.hidden || false,
        order: pref?.order ?? category.order,
      };
    })
    .filter((category) => !category.hidden)
    .sort((a, b) => a.order - b.order);

  return merged;
}

export async function createPersonalCategory(userId, { type, name, icon, color }) {
  const existing = await Category.findOne({
    type,
    nameLower: name.toLowerCase().trim(),
    $or: [{ ownerUserId: null }, { ownerUserId: userId }],
  });
  if (existing) throw new ApiError(409, 'A category with this name already exists');

  return Category.create({ ownerUserId: userId, type, name, icon, color });
}

export async function updatePersonalCategory(userId, categoryId, payload) {
  const category = await Category.findOne({ _id: categoryId, ownerUserId: userId });
  if (!category) throw new ApiError(404, 'Category not found or not editable');
  Object.assign(category, payload);
  await category.save();
  return category;
}

export async function archivePersonalCategory(userId, categoryId) {
  const category = await Category.findOne({ _id: categoryId, ownerUserId: userId });
  if (!category) throw new ApiError(404, 'Category not found or not editable');
  category.isArchived = true;
  await category.save();
  return category;
}

// Hiding a global category is a per-user preference, not a mutation of the
// shared category.
export async function setCategoryVisibility(userId, categoryId, hidden) {
  return UserCategoryPreference.findOneAndUpdate(
    { userId, categoryId },
    { hidden },
    { upsert: true, returnDocument: 'after', setDefaultOptions: true }
  );
}
