# LINEGYMIQ لاين جم

متجر أجهزة رياضية بالعربية مع لوحة تحكم ونظام إدارة محتوى. Next.js 16، TypeScript، Tailwind CSS 4، مكونات بأسلوب shadcn/ui على Radix، Framer Motion، وSupabase (PostgreSQL، Auth، Storage، Realtime).

## التشغيل
1. قاعدة الإنتاج هي مشروع `linegymiq` في Supabase، والجداول والمحتوى الأولي مطبّقة عليها. لقاعدة جديدة نفّذ ملفات `supabase/migrations` بالترتيب.
2. من Authentication أوقف التسجيل العام (Allow new users to sign up).
3. من Authentication ثم Users أنشئ حسابك (Add user مع Auto Confirm). **أول حساب يُنشأ من هنا يصبح مالك الموقع.** التسجيل العام لا يمنح الملكية.
4. انسخ `.env.example` إلى `.env.local` واملأ القيم، ثم `npm install` و`npm run dev`.
5. ادخل من `/admin/login`.

للنشر على Vercel: اربط المستودع وأضف المتغيرات نفسها. `NEXT_PUBLIC_SITE_URL` اختياري هناك.

## البنية
- `src/app/(store)` صفحات المتجر، و`src/app/admin` لوحة التحكم، و`src/app/preview` إطار معاينة المحرر.
- `src/components/store/sections.tsx` رسم أقسام الصفحات، و`src/components/admin/section-types.ts` حقولها في المحرر. لإضافة نوع قسم عدّل الملفين.
- `src/lib/data.ts` القراءة العامة المخزّنة مؤقتاً. تُحدَّث فور كل حفظ من اللوحة.
- `supabase/migrations` الجداول وسياسات الحماية والدوال والمحتوى الأولي.

## الحماية
الصلاحيات مفروضة في القاعدة بسياسات RLS، لا في الواجهة وحدها. سعر الطلب ومخزونه يُحسبان في القاعدة. اختبار الحماية: `npm run test:db` على قاعدة محلية فقط.
