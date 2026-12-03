// Global defaults (ownerUserId: null) seeded once. Keep item lists short and
// sensible rather than exhaustive — users add their own on top of these.
export const DEFAULT_EXPENSE_CATEGORIES = [
  { name: 'Food & Drinks', icon: 'utensils', items: ['Breakfast', 'Lunch', 'Dinner', 'Tea', 'Coffee', 'Snacks', 'Restaurant', 'Fast Food'] },
  { name: 'Transportation', icon: 'car', items: ['Petrol', 'Diesel', 'Bus', 'Auto', 'Taxi', 'Train', 'Parking', 'Vehicle Maintenance'] },
  { name: 'Groceries', icon: 'shopping-basket', items: ['Milk', 'Vegetables', 'Fruits', 'Bread', 'Eggs', 'Household Supplies'] },
  { name: 'Shopping', icon: 'shopping-bag', items: ['Clothes', 'Shoes', 'Electronics', 'Accessories'] },
  { name: 'Bills & Utilities', icon: 'receipt', items: ['Electricity', 'Internet', 'Mobile Recharge', 'Water', 'Gas'] },
  { name: 'Housing', icon: 'home', items: ['Rent', 'Maintenance', 'Furniture', 'Repairs'] },
  { name: 'Health', icon: 'heart-pulse', items: ['Medicine', 'Doctor', 'Medical Tests', 'Gym'] },
  { name: 'Entertainment', icon: 'clapperboard', items: ['Movies', 'Games', 'Streaming', 'Events'] },
  { name: 'Education', icon: 'graduation-cap', items: ['Tuition', 'Books', 'Courses'] },
  { name: 'Travel', icon: 'plane', items: ['Flights', 'Hotel', 'Sightseeing'] },
  { name: 'Personal Care', icon: 'sparkles', items: ['Haircut', 'Spa', 'Cosmetics'] },
  { name: 'Family', icon: 'users', items: ['Childcare', 'Pet Care'] },
  { name: 'Gifts & Donations', icon: 'gift', items: ['Gifts', 'Donations'] },
  { name: 'Insurance', icon: 'shield', items: ['Health Insurance', 'Vehicle Insurance'] },
  { name: 'Other', icon: 'more-horizontal', items: ['Miscellaneous'] },
];

export const DEFAULT_INCOME_CATEGORIES = [
  { name: 'Salary', icon: 'briefcase', items: ['Monthly Salary', 'Overtime', 'Salary Arrears', 'Incentive'] },
  { name: 'Freelance', icon: 'laptop', items: ['Project Payment'] },
  { name: 'Business', icon: 'store', items: ['Business Income'] },
  { name: 'Investments', icon: 'trending-up', items: ['Dividends', 'Interest'] },
  { name: 'Bonus', icon: 'badge-percent', items: ['Bonus'] },
  { name: 'Gifts', icon: 'gift', items: ['Gift Received'] },
  { name: 'Refunds', icon: 'rotate-ccw', items: ['Refund'] },
  { name: 'Other Income', icon: 'more-horizontal', items: ['Miscellaneous'] },
];
