-- Qrew: sample providers (optional). Run after 0001_init.sql.
-- They are marked (تجريبي) and have no owner account. Delete them before launch:
--   delete from public.providers where owner_id is null;

with p as (
  insert into public.providers (name, tagline, about, city, categories, subs, response_hours, verified, price_from, tone)
  values ('استوديو الضوء (تجريبي)', 'تصوير منتجات وإعلانات بجودة سينمائية', 'فريق صغير متخصص في تصوير المنتجات والإعلانات القصيرة للمتاجر والمطاعم، من الفكرة حتى المونتاج النهائي.', 'الدوحة', array['photo', 'video']::text[], array['منتجات', 'طعام', 'إعلانات', 'محتوى سوشال']::text[], 1, true, 800, '#8A1538')
  returning id
),
s as (
  insert into public.services (provider_id, name, description, price, position)
  select p.id, v.name, v.description, v.price, v.position from p, (values
    ('تصوير منتجات', 'حتى 20 صورة بخلفية بيضاء أو مشهدية', 800, 0),
    ('فيديو إعلاني قصير', 'حتى 30 ثانية لإنستغرام وتيك توك', 2500, 1),
    ('تصوير قائمة مطعم', 'تصوير الأطباق مع التنسيق', 1500, 2)
  ) as v(name, description, price, position)
),
w as (
  insert into public.portfolio_items (provider_id, tone, position)
  select p.id, v.tone, v.position from p, (values ('#14110F', 0), ('#8A1538', 1), ('#3A322D', 2), ('#6B6460', 3), ('#5E0F27', 4), ('#D9A55B', 5)) as v(tone, position)
)
insert into public.reviews (provider_id, author_name, rating, text, service)
select p.id, v.author_name, v.rating, v.text, v.service from p, (values
  ('عميل تجريبي', 5, 'التزام بالموعد وجودة ممتازة في الإضاءة.', 'تصوير منتجات'),
  ('عميل تجريبي', 5, 'الفيديو فاق توقعاتنا والتعديلات كانت سريعة.', 'فيديو إعلاني قصير')
) as v(author_name, rating, text, service);

with p as (
  insert into public.providers (name, tagline, about, city, categories, subs, response_hours, verified, price_from, tone)
  values ('عدسة لوسيل (تجريبي)', 'تغطية الفعاليات والمؤتمرات والبورتريه', 'مصورون محترفون لتغطية المؤتمرات وحفلات الشركات وجلسات البورتريه للفرق والإدارات.', 'لوسيل', array['photo']::text[], array['فعاليات', 'بورتريه']::text[], 2, true, 1200, '#14110F')
  returning id
),
s as (
  insert into public.services (provider_id, name, description, price, position)
  select p.id, v.name, v.description, v.price, v.position from p, (values
    ('تغطية فعالية', 'حتى 4 ساعات مع تسليم خلال 48 ساعة', 1800, 0),
    ('بورتريه للشركات', 'جلسة لفريق حتى 10 أشخاص', 1200, 1)
  ) as v(name, description, price, position)
),
w as (
  insert into public.portfolio_items (provider_id, tone, position)
  select p.id, v.tone, v.position from p, (values ('#3A322D', 0), ('#14110F', 1), ('#B8AEA6', 2), ('#8A1538', 3), ('#6B6460', 4), ('#3A322D', 5)) as v(tone, position)
)
insert into public.reviews (provider_id, author_name, rating, text, service)
select p.id, v.author_name, v.rating, v.text, v.service from p, (values
  ('عميل تجريبي', 5, 'تغطية احترافية لمؤتمرنا.', 'تغطية فعالية')
) as v(author_name, rating, text, service);

with p as (
  insert into public.providers (name, tagline, about, city, categories, subs, response_hours, verified, price_from, tone)
  values ('بيت الإنتاج (تجريبي)', 'إنتاج إعلانات وأفلام قصيرة وموشن جرافيك', 'شركة إنتاج متكاملة: كتابة السيناريو، التصوير، المونتاج، والموشن جرافيك.', 'الدوحة', array['video', 'design']::text[], array['إعلانات', 'أفلام وثائقية', 'موشن جرافيك', 'مونتاج']::text[], 4, true, 5000, '#3A322D')
  returning id
),
s as (
  insert into public.services (provider_id, name, description, price, position)
  select p.id, v.name, v.description, v.price, v.position from p, (values
    ('إعلان تلفزيوني', 'من السيناريو حتى التسليم', 15000, 0),
    ('موشن جرافيك', 'فيديو توضيحي حتى 60 ثانية', 5000, 1)
  ) as v(name, description, price, position)
),
w as (
  insert into public.portfolio_items (provider_id, tone, position)
  select p.id, v.tone, v.position from p, (values ('#5E0F27', 0), ('#14110F', 1), ('#D9A55B', 2), ('#3A322D', 3), ('#8A1538', 4), ('#6B6460', 5)) as v(tone, position)
)
insert into public.reviews (provider_id, author_name, rating, text, service)
select p.id, v.author_name, v.rating, v.text, v.service from p, (values
  ('عميل تجريبي', 5, 'فريق مبدع ومنظم.', 'موشن جرافيك')
) as v(author_name, rating, text, service);

with p as (
  insert into public.providers (name, tagline, about, city, categories, subs, response_hours, verified, price_from, tone)
  values ('صوت الخليج (تجريبي)', 'تعليق صوتي عربي وخليجي وإنجليزي', 'معلقون صوتيون بأصوات رجالية ونسائية، مع استوديو تسجيل ومعالجة صوتية.', 'الدوحة', array['voice']::text[], array['عربي فصحى', 'خليجي', 'إنجليزي']::text[], 1, true, 400, '#5E0F27')
  returning id
),
s as (
  insert into public.services (provider_id, name, description, price, position)
  select p.id, v.name, v.description, v.price, v.position from p, (values
    ('تعليق إعلان', 'حتى 30 ثانية مع تعديلين', 400, 0),
    ('تعليق فيديو تعريفي', 'حتى 3 دقائق', 1200, 1)
  ) as v(name, description, price, position)
),
w as (
  insert into public.portfolio_items (provider_id, tone, position)
  select p.id, v.tone, v.position from p, (values ('#5E0F27', 0), ('#8A1538', 1), ('#14110F', 2), ('#D9A55B', 3), ('#3A322D', 4), ('#6B6460', 5)) as v(tone, position)
)
insert into public.reviews (provider_id, author_name, rating, text, service)
select p.id, v.author_name, v.rating, v.text, v.service from p, (values
  ('عميل تجريبي', 5, 'صوت دافئ وتسليم في نفس اليوم.', 'تعليق إعلان')
) as v(author_name, rating, text, service);

with p as (
  insert into public.providers (name, tagline, about, city, categories, subs, response_hours, verified, price_from, tone)
  values ('وكالة المواهب (تجريبي)', 'ممثلون وموديلز للإعلانات والأفلام', 'قاعدة مواهب متنوعة للإعلانات والفعاليات، مع تنظيم جلسات تجارب الأداء.', 'الدوحة', array['casting']::text[], array['ممثلون', 'موديلز', 'مؤثرون']::text[], 6, false, 1000, '#6B6460')
  returning id
),
s as (
  insert into public.services (provider_id, name, description, price, position)
  select p.id, v.name, v.description, v.price, v.position from p, (values
    ('ترشيح مواهب', 'قائمة مختصرة مع تجارب أداء', 1000, 0)
  ) as v(name, description, price, position)
),
w as (
  insert into public.portfolio_items (provider_id, tone, position)
  select p.id, v.tone, v.position from p, (values ('#6B6460', 0), ('#3A322D', 1), ('#B8AEA6', 2), ('#14110F', 3), ('#8A1538', 4), ('#5E0F27', 5)) as v(tone, position)
)
select 1 from p;

with p as (
  insert into public.providers (name, tagline, about, city, categories, subs, response_hours, verified, price_from, tone)
  values ('ركن المعدات (تجريبي)', 'تأجير كاميرات وإضاءة وصوت يومياً', 'معدات تصوير احترافية بالإيجار اليومي والأسبوعي مع خدمة التوصيل.', 'الريان', array['gear']::text[], array['كاميرات', 'إضاءة', 'صوت', 'استوديوهات']::text[], 2, true, 250, '#D9A55B')
  returning id
),
s as (
  insert into public.services (provider_id, name, description, price, position)
  select p.id, v.name, v.description, v.price, v.position from p, (values
    ('كاميرا سينمائية', 'إيجار يومي مع عدسات', 900, 0),
    ('طقم إضاءة', '3 كشافات مع حوامل', 250, 1),
    ('استوديو تصوير', 'إيجار بالساعة', 300, 2)
  ) as v(name, description, price, position)
),
w as (
  insert into public.portfolio_items (provider_id, tone, position)
  select p.id, v.tone, v.position from p, (values ('#D9A55B', 0), ('#14110F', 1), ('#3A322D', 2), ('#6B6460', 3), ('#8A1538', 4), ('#B8AEA6', 5)) as v(tone, position)
)
insert into public.reviews (provider_id, author_name, rating, text, service)
select p.id, v.author_name, v.rating, v.text, v.service from p, (values
  ('عميل تجريبي', 5, 'معدات نظيفة وتوصيل في الموعد.', 'طقم إضاءة')
) as v(author_name, rating, text, service);

with p as (
  insert into public.providers (name, tagline, about, city, categories, subs, response_hours, verified, price_from, tone)
  values ('مصمم حر: هوية (تجريبي)', 'هويات بصرية وتصاميم سوشال ميديا', 'مصمم مستقل يعمل مع المشاريع الناشئة على الهويات والمحتوى المرئي.', 'الوكرة', array['design']::text[], array['هوية بصرية', 'سوشال ميديا']::text[], 3, false, 1500, '#B8AEA6')
  returning id
),
s as (
  insert into public.services (provider_id, name, description, price, position)
  select p.id, v.name, v.description, v.price, v.position from p, (values
    ('هوية بصرية', 'شعار وألوان وخطوط ودليل استخدام', 3500, 0)
  ) as v(name, description, price, position)
),
w as (
  insert into public.portfolio_items (provider_id, tone, position)
  select p.id, v.tone, v.position from p, (values ('#B8AEA6', 0), ('#8A1538', 1), ('#D9A55B', 2), ('#14110F', 3), ('#3A322D', 4), ('#5E0F27', 5)) as v(tone, position)
)
select 1 from p;

with p as (
  insert into public.providers (name, tagline, about, city, categories, subs, response_hours, verified, price_from, tone)
  values ('استوديو الوكرة (تجريبي)', 'تصوير العقارات والفنادق والأطعمة', 'تصوير داخلي وخارجي للعقارات والفنادق، وتصوير جوي بترخيص.', 'الوكرة', array['photo', 'video']::text[], array['عقارات', 'طعام', 'تصوير جوي']::text[], 5, true, 1000, '#14110F')
  returning id
),
s as (
  insert into public.services (provider_id, name, description, price, position)
  select p.id, v.name, v.description, v.price, v.position from p, (values
    ('تصوير عقار', 'حتى 25 صورة مع معالجة', 1000, 0)
  ) as v(name, description, price, position)
),
w as (
  insert into public.portfolio_items (provider_id, tone, position)
  select p.id, v.tone, v.position from p, (values ('#14110F', 0), ('#6B6460', 1), ('#D9A55B', 2), ('#3A322D', 3), ('#B8AEA6', 4), ('#8A1538', 5)) as v(tone, position)
)
select 1 from p;

