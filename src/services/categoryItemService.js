import { CategoryItem } from '../models/CategoryItem.js';
import { Category } from '../models/Category.js';
import { Transaction } from '../models/Transaction.js';
import { ApiError } from '../utils/apiResponse.js';

async function assertCategoryVisible(categoryId, userId) {
  const category = await Category.findOne({
    _id: categoryId,
    $or: [{ ownerUserId: null }, { ownerUserId: userId }],
    isArchived: false,
  });
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
}

// Default items + the user's personal items + their 5 most recently used
// items in this category, so the entry flow never feels empty.
export async function listItemsForCategory(userId, categoryId) {
  await assertCategoryVisible(categoryId, userId);

  const [defaults, personal, recentTx] = await Promise.all([
    CategoryItem.find({ categoryId, ownerUserId: null, isArchived: false }),
    CategoryItem.find({ categoryId, ownerUserId: userId, isArchived: false }),
    Transaction.find({ userId, categoryId, itemId: { $ne: null } })
      .sort({ occurredAt: -1 })
      .limit(20)
      .select('itemId itemSnapshot'),
  ]);

  const seen = new Set();
  const recent = [];
  for (const tx of recentTx) {
    const key = tx.itemId.toString();
    if (!seen.has(key)) {
      seen.add(key);
      recent.push({ _id: tx.itemId, name: tx.itemSnapshot });
    }
    if (recent.length >= 5) break;
  }

  return { defaultItems: defaults, personalItems: personal, recentItems: recent };
}

export async function createPersonalItem(userId, { categoryId, name }) {
  await assertCategoryVisible(categoryId, userId);

  const existing = await CategoryItem.findOne({
    categoryId,
    nameLower: name.toLowerCase().trim(),
    $or: [{ ownerUserId: null }, { ownerUserId: userId }],
  });
  if (existing) return existing; // already usable, nothing to create

  return CategoryItem.create({ categoryId, ownerUserId: userId, name });
}

export async function archivePersonalItem(userId, itemId) {
  const item = await CategoryItem.findOne({ _id: itemId, ownerUserId: userId });
  if (!item) throw new ApiError(404, 'Item not found or not editable');
  item.isArchived = true;
  await item.save();
  return item;
}
