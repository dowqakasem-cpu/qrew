# Qrew كرو

منصة تجمع شركات التصوير والتصميم والكاستينج والفويس أوفر وتأجير المعدات في قطر.
A marketplace app connecting clients in Qatar with photography, video, design, casting, voice-over and equipment-rental providers.

## الحالة الحالية (المرحلة ٢)

- تطبيق ويب يعمل على الجوال (PWA) بالعربية من اليمين لليسار، بهوية Qrew.
- **يعمل بوضعين:**
  - **وضع تجريبي** (بدون إعدادات): بيانات في ذاكرة الخادم، وصفحة «حسابي» تبدّل بين العميل والمزود التجريبي.
  - **وضع Supabase** (عند ضبط متغيرات البيئة): حسابات حقيقية بالبريد وكلمة المرور، وقاعدة بيانات بصلاحيات وصول (RLS) تحمي كل طلب ورسالة.

### الشاشات

| المسار | الشاشة |
|---|---|
| `/` | الرئيسية: بحث، أقسام، الأعلى تقييماً |
| `/c/[slug]` | قسم مع فلاتر فرعية |
| `/search?q=` | البحث |
| `/p/[id]` | ملف المزود: الأعمال، الخدمات والأسعار، التقييمات |
| `/request/new` | طلب عرض سعر |
| `/requests` و `/requests/[id]` | طلباتي، ومقارنة العروض وقبولها |
| `/messages` و `/messages/[id]` | المحادثات |
| `/dashboard` | لوحة المزود: الطلبات الجديدة، إرسال العروض وسحبها |
| `/login` | تسجيل الدخول وإنشاء حساب (عميل أو مزود) |
| `/onboarding` | إنشاء ملف المزود بعد التسجيل |
| `/account` | الحساب وتسجيل الخروج (أو التبديل في الوضع التجريبي) |

## التشغيل محلياً

```bash
npm install
npm run dev
```

ثم افتح http://localhost:3000 (يعمل بالوضع التجريبي إن لم تضبط Supabase).

## ربط Supabase

1. **قاعدة البيانات:** في لوحة Supabase افتح **SQL Editor** وشغّل محتوى `supabase/migrations/0001_init.sql` كاملاً مرة واحدة، ثم `supabase/migrations/0002_grants.sql` (صلاحيات الجداول؛ يمكن تشغيله أكثر من مرة).
2. **بيانات تجريبية (اختياري):** شغّل `supabase/seed.sql` لإضافة ٨ مزودين تجريبيين. احذفهم قبل الإطلاق بـ `delete from public.providers where owner_id is null;`
3. **المفاتيح:** من **Project Settings → API Keys** انسخ **Project URL** و **Publishable key** (يبدأ بـ `sb_publishable_`). لا تستخدم مفاتيح anon/service_role القديمة.
4. **مفاتيح توقيع JWT:** من **Project Settings → JWT Keys** تأكد أن المفتاح الحالي غير متماثل (ECC أو RSA). المشاريع الجديدة كذلك افتراضياً؛ المشاريع القديمة تحتاج «Migrate» ثم «Rotate».
5. **البريد:** من **Authentication → Sign In / Providers → Email** قرر هل تريد تأكيد البريد. إن كان مفعلاً، يصل المستخدم رابط تأكيد قبل الدخول. أضف رابط موقعك في **Authentication → URL Configuration → Site URL**.
6. **متغيرات البيئة:** انسخ `.env.example` إلى `.env.local` واملأ القيمتين، وأضفهما بنفس الأسماء في Vercel (Settings → Environment Variables).

القيمتان `NEXT_PUBLIC_*` عامتان ويراهما المتصفح، والحماية تأتي من سياسات RLS في قاعدة البيانات. أما `SUPABASE_SECRET_KEY` فسري ولا يحتاجه التطبيق حالياً.

## النشر على Vercel

1. من [vercel.com](https://vercel.com) سجّل بحساب GitHub، ثم **Add New → Project** واختر المستودع `qrew` (امنح Vercel صلاحية الوصول إليه إن طُلب).
2. قبل الضغط على **Deploy** افتح **Environment Variables** وأضف `NEXT_PUBLIC_SUPABASE_URL` و `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. اضغط **Deploy**. بعدها كل دفع إلى `main` يُنشر تلقائياً.
4. **المنطقة:** اعرف منطقة قاعدة البيانات من Supabase (**Project Settings → General → Region**)، واختر الأقرب لها في Vercel (**Settings → Functions → Function Region**)، ثم أعد النشر. كل صفحة تستعلم من القاعدة عدة مرات، فتباعد المنطقتين يبطئ التطبيق.
5. **روابط البريد:** في Supabase افتح **Authentication → URL Configuration** وضع رابط الموقع في **Site URL**، وأضفه في **Redirect URLs**.

## البنية

- `src/lib/data/`: الوصول للبيانات. `index.ts` يختار `supabase.ts` عند ضبط المتغيرات وإلا `demo.ts`؛ للملفين الدوال نفسها.
- `src/lib/supabase/`: عميل Supabase. `@supabase/ssr` يقرأ جلسة المستخدم من الكوكيز، و `@supabase/server` يتحقق من التوكن وينشئ عميلاً بصلاحيات المستخدم.
- `src/proxy.ts`: يجدد جلسة الدخول تلقائياً.
- `src/lib/session.ts`: الجلسة (تجريبية أو حقيقية) و `requireUser` / `requireVendor` لحماية الصفحات.
- `src/app/actions.ts`: عمليات الخادم (الدخول، إنشاء طلب، قبول عرض، الرسائل، العروض، ملف المزود).
- `supabase/migrations/0001_init.sql`: الجداول وسياسات RLS ودالة قبول العرض.
- `supabase/migrations/0002_grants.sql`: صلاحيات الجداول لكل دور (زائر، مستخدم مسجل).
- `supabase/seed.sql`: مزودون تجريبيون.
- `src/lib/demo-seed.ts`: بيانات الوضع التجريبي.

التقنيات: Next.js 16 (App Router)، React 19، Tailwind CSS 4، خط Cairo للعربية و Google Sans Flex للإنجليزية.

## الخطوات القادمة

1. **ملف المزود:** تعديل الملف وإضافة الخدمات ورفع صور الأعمال (Supabase Storage).
2. **التقييمات:** يقيّم العميل المزود بعد قبول عرضه.
3. **الإشعارات:** بريد أو واتساب عند وصول طلب أو عرض جديد، ورسائل فورية (Realtime).
4. **الدفع:** ربط بوابة دفع قطرية.
5. **النشر:** Vercel، ثم تطبيقات المتاجر.
