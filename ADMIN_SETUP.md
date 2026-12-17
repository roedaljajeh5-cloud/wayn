# إعداد لوحة الإدارة

1. أنشئ مشروعاً في Supabase.
2. افتح SQL Editor ونفّذ محتوى `supabase/schema.sql`.
3. من Authentication > Users أنشئ مستخدم البريد وكلمة المرور المخصصين للمسؤول.
4. انسخ UUID للمستخدم، ثم نفّذ في SQL Editor:

```sql
insert into public.admin_users (user_id)
values ('ضع-UUID-المستخدم-هنا');
```

5. انسخ `.env.example` إلى `.env` وضع عنوان مشروع Supabase ومفتاح `anon` في المتغيرين:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. شغّل المشروع باستخدام `npm install` ثم `npm run dev`.
7. افتح `/admin` لتسجيل الدخول إلى لوحة الإدارة.

لا تضع مفتاح `service_role` في الواجهة الأمامية أو في ملف `.env` الذي يبدأ بـ `VITE_`. تسجيل الدخول وحده لا يكفي؛ يجب إضافة UUID إلى جدول `admin_users` حتى يحصل الحساب على صلاحيات الإدارة.
