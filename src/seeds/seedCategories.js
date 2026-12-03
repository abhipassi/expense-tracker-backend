import { connectDB, disconnectDB } from '../config/db.js';
import { Category } from '../models/Category.js';
import { CategoryItem } from '../models/CategoryItem.js';
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from '../constants/defaultCategories.js';

async function seedGroup(categories, type) {
  let order = 0;
  for (const def of categories) {
    const category = await Category.findOneAndUpdate(
      { ownerUserId: null, type, nameLower: def.name.toLowerCase() },
      { ownerUserId: null, type, name: def.name, icon: def.icon, order: order++ },
      { upsert: true, returnDocument: 'after', setDefaultOptions: true }
    );

    for (const itemName of def.items) {
      await CategoryItem.findOneAndUpdate(
        { categoryId: category._id, ownerUserId: null, nameLower: itemName.toLowerCase() },
        { categoryId: category._id, ownerUserId: null, name: itemName },
        { upsert: true, setDefaultOptions: true }
      );
    }
  }
}

async function run() {
  await connectDB();
  await seedGroup(DEFAULT_EXPENSE_CATEGORIES, 'expense');
  await seedGroup(DEFAULT_INCOME_CATEGORIES, 'income');
  console.log('Default categories and items seeded.');
  await disconnectDB();
}

run().catch((err) => {
  console.error('Failed to seed categories:', err);
  process.exit(1);
});
