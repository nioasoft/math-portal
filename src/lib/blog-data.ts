export type BlogCategory = 'tips' | 'anxiety' | 'games' | 'curriculum' | 'homework';

export const blogCategories: { id: BlogCategory; label: string }[] = [
  { id: 'tips', label: 'טיפים ושיטות לימוד' },
  { id: 'anxiety', label: 'התמודדות עם קושי' },
  { id: 'games', label: 'משחקים ופעילויות' },
  { id: 'curriculum', label: 'תוכנית הלימודים' },
  { id: 'homework', label: 'שיעורי בית' },
];
