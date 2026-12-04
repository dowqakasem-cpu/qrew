import type { Conversation, Message, Offer, ProjectRequest, Provider } from "./types";

const H = 3600_000;
const now = Date.now();

const p = (x: Omit<Provider, "name"> & { name: string }): Provider => ({ ...x, name: `${x.name} (تجريبي)` });

export const SEED_PROVIDERS: Provider[] = [
  p({
    id: "p1", name: "استوديو الضوء", tagline: "تصوير منتجات وإعلانات بجودة سينمائية", city: "الدوحة",
    about: "فريق صغير متخصص في تصوير المنتجات والإعلانات القصيرة للمتاجر والمطاعم، من الفكرة حتى المونتاج النهائي.",
    categories: ["photo", "video"], subs: ["منتجات", "طعام", "إعلانات", "محتوى سوشال"],
    rating: 4.9, reviewsCount: 38, completed: 120, responseHours: 1, verified: true, priceFrom: 800, tone: "#8A1538",
    services: [
      { name: "تصوير منتجات", description: "حتى 20 صورة بخلفية بيضاء أو مشهدية", price: 800 },
      { name: "فيديو إعلاني قصير", description: "حتى 30 ثانية لإنستغرام وتيك توك", price: 2500 },
      { name: "تصوير قائمة مطعم", description: "تصوير الأطباق مع التنسيق", price: 1500 },
    ],
    portfolio: ["#14110F", "#8A1538", "#3A322D", "#6B6460", "#5E0F27", "#D9A55B"],
    reviews: [
      { author: "عميل تجريبي", rating: 5, text: "التزام بالموعد وجودة ممتازة في الإضاءة.", service: "تصوير منتجات" },
      { author: "عميل تجريبي", rating: 5, text: "الفيديو فاق توقعاتنا والتعديلات كانت سريعة.", service: "فيديو إعلاني قصير" },
    ],
  }),
  p({
    id: "p2", name: "عدسة لوسيل", tagline: "تغطية الفعاليات والمؤتمرات والبورتريه", city: "لوسيل",
    about: "مصورون محترفون لتغطية المؤتمرات وحفلات الشركات وجلسات البورتريه للفرق والإدارات.",
    categories: ["photo"], subs: ["فعاليات", "بورتريه"],
    rating: 4.8, reviewsCount: 24, completed: 85, responseHours: 2, verified: true, priceFrom: 1200, tone: "#14110F",
    services: [
      { name: "تغطية فعالية", description: "حتى 4 ساعات مع تسليم خلال 48 ساعة", price: 1800 },
      { name: "بورتريه للشركات", description: "جلسة لفريق حتى 10 أشخاص", price: 1200 },
    ],
    portfolio: ["#3A322D", "#14110F", "#B8AEA6", "#8A1538", "#6B6460", "#3A322D"],
    reviews: [{ author: "عميل تجريبي", rating: 5, text: "تغطية احترافية لمؤتمرنا.", service: "تغطية فعالية" }],
  }),
  p({
    id: "p3", name: "بيت الإنتاج", tagline: "إنتاج إعلانات وأفلام قصيرة وموشن جرافيك", city: "الدوحة",
    about: "شركة إنتاج متكاملة: كتابة السيناريو، التصوير، المونتاج، والموشن جرافيك.",
    categories: ["video", "design"], subs: ["إعلانات", "أفلام وثائقية", "موشن جرافيك", "مونتاج"],
    rating: 4.7, reviewsCount: 19, completed: 64, responseHours: 4, verified: true, priceFrom: 5000, tone: "#3A322D",
    services: [
      { name: "إعلان تلفزيوني", description: "من السيناريو حتى التسليم", price: 15000 },
      { name: "موشن جرافيك", description: "فيديو توضيحي حتى 60 ثانية", price: 5000 },
    ],
    portfolio: ["#5E0F27", "#14110F", "#D9A55B", "#3A322D", "#8A1538", "#6B6460"],
    reviews: [{ author: "عميل تجريبي", rating: 5, text: "فريق مبدع ومنظم.", service: "موشن جرافيك" }],
  }),
  p({
    id: "p4", name: "صوت الخليج", tagline: "تعليق صوتي عربي وخليجي وإنجليزي", city: "الدوحة",
    about: "معلقون صوتيون بأصوات رجالية ونسائية، مع استوديو تسجيل ومعالجة صوتية.",
    categories: ["voice"], subs: ["عربي فصحى", "خليجي", "إنجليزي"],
    rating: 4.9, reviewsCount: 41, completed: 210, responseHours: 1, verified: true, priceFrom: 400, tone: "#5E0F27",
    services: [
      { name: "تعليق إعلان", description: "حتى 30 ثانية مع تعديلين", price: 400 },
      { name: "تعليق فيديو تعريفي", description: "حتى 3 دقائق", price: 1200 },
    ],
    portfolio: ["#5E0F27", "#8A1538", "#14110F", "#D9A55B", "#3A322D", "#6B6460"],
    reviews: [{ author: "عميل تجريبي", rating: 5, text: "صوت دافئ وتسليم في نفس اليوم.", service: "تعليق إعلان" }],
  }),
  p({
    id: "p5", name: "وكالة المواهب", tagline: "ممثلون وموديلز للإعلانات والأفلام", city: "الدوحة",
    about: "قاعدة مواهب متنوعة للإعلانات والفعاليات، مع تنظيم جلسات تجارب الأداء.",
    categories: ["casting"], subs: ["ممثلون", "موديلز", "مؤثرون"],
    rating: 4.6, reviewsCount: 12, completed: 40, responseHours: 6, verified: false, priceFrom: 1000, tone: "#6B6460",
    services: [{ name: "ترشيح مواهب", description: "قائمة مختصرة مع تجارب أداء", price: 1000 }],
    portfolio: ["#6B6460", "#3A322D", "#B8AEA6", "#14110F", "#8A1538", "#5E0F27"],
    reviews: [],
  }),
  p({
    id: "p6", name: "ركن المعدات", tagline: "تأجير كاميرات وإضاءة وصوت يومياً", city: "الريان",
    about: "معدات تصوير احترافية بالإيجار اليومي والأسبوعي مع خدمة التوصيل.",
    categories: ["gear"], subs: ["كاميرات", "إضاءة", "صوت", "استوديوهات"],
    rating: 4.8, reviewsCount: 30, completed: 300, responseHours: 2, verified: true, priceFrom: 250, tone: "#D9A55B",
    services: [
      { name: "كاميرا سينمائية", description: "إيجار يومي مع عدسات", price: 900 },
      { name: "طقم إضاءة", description: "3 كشافات مع حوامل", price: 250 },
      { name: "استوديو تصوير", description: "إيجار بالساعة", price: 300 },
    ],
    portfolio: ["#D9A55B", "#14110F", "#3A322D", "#6B6460", "#8A1538", "#B8AEA6"],
    reviews: [{ author: "عميل تجريبي", rating: 5, text: "معدات نظيفة وتوصيل في الموعد.", service: "طقم إضاءة" }],
  }),
  p({
    id: "p7", name: "مصمم حر: هوية", tagline: "هويات بصرية وتصاميم سوشال ميديا", city: "الوكرة",
    about: "مصمم مستقل يعمل مع المشاريع الناشئة على الهويات والمحتوى المرئي.",
    categories: ["design"], subs: ["هوية بصرية", "سوشال ميديا"],
    rating: 4.7, reviewsCount: 15, completed: 52, responseHours: 3, verified: false, priceFrom: 1500, tone: "#B8AEA6",
    services: [{ name: "هوية بصرية", description: "شعار وألوان وخطوط ودليل استخدام", price: 3500 }],
    portfolio: ["#B8AEA6", "#8A1538", "#D9A55B", "#14110F", "#3A322D", "#5E0F27"],
    reviews: [],
  }),
  p({
    id: "p8", name: "استوديو الوكرة", tagline: "تصوير العقارات والفنادق والأطعمة", city: "الوكرة",
    about: "تصوير داخلي وخارجي للعقارات والفنادق، وتصوير جوي بترخيص.",
    categories: ["photo", "video"], subs: ["عقارات", "طعام", "تصوير جوي"],
    rating: 4.6, reviewsCount: 9, completed: 33, responseHours: 5, verified: true, priceFrom: 1000, tone: "#14110F",
    services: [{ name: "تصوير عقار", description: "حتى 25 صورة مع معالجة", price: 1000 }],
    portfolio: ["#14110F", "#6B6460", "#D9A55B", "#3A322D", "#B8AEA6", "#8A1538"],
    reviews: [],
  }),
];

export const SEED_REQUESTS: ProjectRequest[] = [
  {
    id: "r1", customerId: "demo-customer", title: "إعلان مطعم مع تعليق صوتي",
    description: "إعلان مدته 30 ثانية لمطعم في الدوحة، بطابع دافئ، مع معلق صوتي خليجي.",
    categories: ["video", "voice"], city: "الدوحة", date: "", budget: "medium", status: "open", createdAt: now - 26 * H,
  },
  {
    id: "r2", customerId: "other-1", title: "صور منتجات لمتجر عطور إلكتروني",
    description: "تصوير 15 منتجاً بخلفية بيضاء وصور مشهدية للحملة.",
    categories: ["photo"], city: "لوسيل", date: "", budget: "economy", status: "open", createdAt: now - 5 * H,
  },
  {
    id: "r3", customerId: "other-2", title: "تصوير فوتو وفيديو لمؤتمر ليوم واحد",
    description: "مؤتمر في الدوحة لمدة 6 ساعات، نحتاج مصوراً ومصور فيديو مع ملخص قصير.",
    categories: ["photo", "video"], city: "الدوحة", date: "", budget: "high", status: "open", createdAt: now - 2 * H,
  },
];

export const SEED_OFFERS: Offer[] = [
  { id: "o1", requestId: "r1", providerId: "p3", price: 6500, days: 7, note: "يشمل السيناريو والمونتاج", createdAt: now - 20 * H },
  { id: "o2", requestId: "r1", providerId: "p4", price: 450, days: 2, note: "التعليق الصوتي فقط", createdAt: now - 18 * H },
];

export const SEED_CONVERSATIONS: Conversation[] = [{ id: "c1", customerId: "demo-customer", providerId: "p3", requestId: "r1" }];

export const SEED_MESSAGES: Message[] = [
  { id: "m1", conversationId: "c1", sender: "provider", text: "أهلاً بك! اطلعت على طلبك. هل عندك أمثلة للأسلوب الذي تريده؟", createdAt: now - 19 * H },
  { id: "m2", conversationId: "c1", sender: "customer", text: "نعم، نريد طابعاً دافئاً يناسب المطعم.", createdAt: now - 18.5 * H },
  { id: "m3", conversationId: "c1", sender: "provider", text: "ممتاز، أرسلت لك عرض السعر ويشمل السيناريو والمونتاج.", createdAt: now - 18 * H },
];
