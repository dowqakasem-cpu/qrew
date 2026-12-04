import type { Budget, Category, CategorySlug } from "./types";

export const CATEGORIES: Category[] = [
  { slug: "photo", name: "تصوير", description: "مصورو الفوتو للمنتجات والفعاليات والأشخاص", subs: ["منتجات", "فعاليات", "بورتريه", "عقارات", "طعام"] },
  { slug: "video", name: "فيديو", description: "إنتاج الإعلانات والأفلام القصيرة والمحتوى", subs: ["إعلانات", "محتوى سوشال", "أفلام وثائقية", "تصوير جوي"] },
  { slug: "design", name: "تصميم", description: "الهويات البصرية والموشن جرافيك والمونتاج", subs: ["هوية بصرية", "موشن جرافيك", "مونتاج", "سوشال ميديا"] },
  { slug: "casting", name: "كاستينج", description: "ممثلون وموديلز ومواهب للإعلانات والأفلام", subs: ["ممثلون", "موديلز", "مؤثرون", "أطفال"] },
  { slug: "voice", name: "فويس أوفر", description: "معلقون صوتيون بالعربية والإنجليزية ولهجات الخليج", subs: ["عربي فصحى", "خليجي", "إنجليزي", "دبلجة"] },
  { slug: "gear", name: "معدات", description: "تأجير الكاميرات والإضاءة والصوت والاستوديوهات", subs: ["كاميرات", "إضاءة", "صوت", "استوديوهات"] },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c])) as Record<CategorySlug, Category>;

export const BUDGETS: { value: Budget; label: string }[] = [
  { value: "economy", label: "اقتصادية" },
  { value: "medium", label: "متوسطة" },
  { value: "high", label: "مرتفعة" },
  { value: "flexible", label: "مرنة" },
];

export const BUDGET_LABEL = Object.fromEntries(BUDGETS.map((b) => [b.value, b.label])) as Record<Budget, string>;

export const CITIES = ["الدوحة", "لوسيل", "الوكرة", "الريان", "الخور", "أم صلال"];

export function isCategorySlug(v: string): v is CategorySlug {
  return v in CATEGORY_MAP;
}
