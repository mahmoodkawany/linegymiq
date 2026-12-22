-- LINEGYMIQ: الجداول والأدوار والحماية
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create type public.app_role as enum ('owner', 'manager', 'content', 'sales');
create type public.order_status as enum ('new', 'prep', 'ship', 'done', 'cancel');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '', name text not null default '', role public.app_role, created_at timestamptz not null default now()
);
create unique index one_owner on public.profiles (role) where role = 'owner';

create table public.categories (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,60}$'), name text not null check (length(trim(name)) between 1 and 120), description text not null default '',
  image text not null default '', sort int not null default 0, active boolean not null default true, created_at timestamptz not null default now()
);
create table public.brands (
  id uuid primary key default gen_random_uuid(), name text not null check (length(trim(name)) between 1 and 120), image text not null default '', sort int not null default 0,
  active boolean not null default true, created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(), slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,80}$'), name text not null check (length(trim(name)) between 1 and 200), description text not null default '',
  category_id text references public.categories (id) on update cascade on delete set null, brand_id uuid references public.brands (id) on delete set null,
  price int not null check (price > 0), sale_price int check (sale_price > 0 and sale_price < price), qty int not null default 0 check (qty >= 0), sku text unique check (sku <> ''),
  specs jsonb not null default '[]' check (jsonb_typeof(specs) = 'array'), images text[] not null default '{}' check (cardinality(images) <= 3),
  featured boolean not null default false, active boolean not null default true, sample boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.products (category_id); create index on public.products (brand_id); create index on public.products (created_at desc);

create table public.offers (
  id uuid primary key default gen_random_uuid(), title text not null check (length(trim(title)) > 0), description text not null default '', percent int not null check (percent between 1 and 90),
  starts_on date, ends_on date, active boolean not null default true, created_at timestamptz not null default now(), check (ends_on is null or starts_on is null or ends_on >= starts_on)
);
create table public.offer_products (offer_id uuid references public.offers (id) on delete cascade, product_id uuid references public.products (id) on delete cascade, primary key (offer_id, product_id));
create index on public.offer_products (product_id);
create table public.banners (
  id uuid primary key default gen_random_uuid(), title text not null check (length(trim(title)) > 0), description text not null default '', image text not null default '', button text not null default '', link text not null default '',
  sort int not null default 0, active boolean not null default true, created_at timestamptz not null default now()
);
create table public.pages (
  id uuid primary key default gen_random_uuid(), slug text not null unique check (slug ~ '^[a-z][a-z0-9-]{1,60}$' and slug not in ('products', 'categories', 'cart', 'admin', 'api', 'preview', 'offers')),
  title text not null check (length(trim(title)) > 0), published boolean not null default false, sections jsonb not null default '[]' check (jsonb_typeof(sections) = 'array'),
  in_menu boolean not null default false, in_footer boolean not null default false, seo_title text not null default '', seo_desc text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.menus (id text primary key check (id in ('main', 'footer')), items jsonb not null default '[]' check (jsonb_typeof(items) = 'array'));
create table public.settings (id text primary key default 'site' check (id = 'site'), data jsonb not null default '{}');

create table public.customers (phone text primary key, name text not null, city text not null default '', note text not null default '', created_at timestamptz not null default now());
create table public.orders (
  id uuid primary key default gen_random_uuid(), no text not null unique, phone text not null references public.customers (phone) on update cascade, name text not null, city text not null default '', address text not null default '', note text not null default '',
  total bigint not null default 0, status public.order_status not null default 'new', source text not null default 'site' check (source in ('site', 'manual')), stocked boolean not null default false, created_at timestamptz not null default now()
);
create index on public.orders (created_at desc); create index on public.orders (phone);
create table public.order_items (
  id bigint generated always as identity primary key, order_id uuid not null references public.orders (id) on delete cascade, product_id uuid references public.products (id) on delete set null,
  name text not null, sku text not null default '', price int not null, qty int not null check (qty > 0)
);
create index on public.order_items (order_id); create index on public.order_items (product_id);
create table public.messages (
  id uuid primary key default gen_random_uuid(), name text not null, phone text not null, email text not null default '', subject text not null, body text not null, read boolean not null default false, created_at timestamptz not null default now()
);
create index on public.messages (created_at desc);

-- أدوات مساعدة
create function private.touch() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;
create trigger touch before update on public.products for each row execute function private.touch();
create trigger touch before update on public.pages for each row execute function private.touch();

create function private.has_role(variadic roles public.app_role[]) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and (p.role in ('owner', 'manager') or p.role = any (roles)));
$$;
create function private.is_owner() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'owner');
$$;
revoke all on function private.has_role(public.app_role[]), private.is_owner() from public;
grant execute on function private.has_role(public.app_role[]), private.is_owner() to anon, authenticated;

-- أول حساب يُنشأ يصبح مالك الموقع، وما بعده بلا صلاحية حتى يمنحها المالك
create function private.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(7201);
  insert into public.profiles (id, email, name, role) values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, ''), '@', 1)),
    case when exists (select 1 from public.profiles where role = 'owner') then null else 'owner'::public.app_role end);
  return new;
end $$;
revoke all on function private.new_user() from public;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.new_user();

create function public.norm_ar(t text) returns text language sql immutable set search_path = '' as $$
  select translate(regexp_replace(lower(coalesce(t, '')), '[\u064B-\u0652\u0640]', '', 'g'), 'أإآةى', 'اااهي');
$$;

-- المنتجات مع السعر النهائي بعد التخفيض والعروض السارية
create view public.store_products with (security_invoker = true) as
select p.*, c.name as category_name, b.name as brand_name, least(coalesce(p.sale_price, p.price), coalesce(o.v, p.price)) as now_price,
  round((1 - least(coalesce(p.sale_price, p.price), coalesce(o.v, p.price))::numeric / p.price) * 100)::int as off,
  case when o.v < coalesce(p.sale_price, p.price) then o.title end as offer_title, case when o.v < coalesce(p.sale_price, p.price) then o.ends_on end as offer_ends,
  public.norm_ar(concat_ws(' ', p.name, p.sku, p.description, c.name, b.name)) as search
from public.products p left join public.categories c on c.id = p.category_id left join public.brands b on b.id = p.brand_id
left join lateral (
  select greatest(250, round(p.price * (100 - f.percent) / 25000.0) * 250)::int as v, f.title, f.ends_on from public.offer_products x join public.offers f on f.id = x.offer_id
  where x.product_id = p.id and f.active and coalesce(f.starts_on, '-infinity') <= (now() at time zone 'Asia/Baghdad')::date and coalesce(f.ends_on, 'infinity') >= (now() at time zone 'Asia/Baghdad')::date
  order by f.percent desc limit 1
) o on true;

-- الحماية على مستوى الصفوف
alter table public.profiles enable row level security; alter table public.categories enable row level security; alter table public.brands enable row level security; alter table public.products enable row level security;
alter table public.offers enable row level security; alter table public.offer_products enable row level security; alter table public.banners enable row level security; alter table public.pages enable row level security;
alter table public.menus enable row level security; alter table public.settings enable row level security; alter table public.customers enable row level security; alter table public.orders enable row level security;
alter table public.order_items enable row level security; alter table public.messages enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.categories, public.brands, public.products, public.store_products, public.offers, public.offer_products, public.banners, public.pages, public.menus, public.settings to anon, authenticated;
grant insert, update, delete on public.categories, public.brands, public.products, public.offers, public.offer_products, public.banners, public.pages, public.menus, public.settings to authenticated;
grant select on public.profiles, public.orders, public.order_items, public.customers, public.messages to authenticated;
grant update (name, role) on public.profiles to authenticated;
grant delete on public.orders, public.messages to authenticated;
grant update (note) on public.customers to authenticated; grant update (read) on public.messages to authenticated;

grant all on all tables in schema public to service_role;

create policy read on public.categories for select using (active or (select private.has_role('content', 'sales')));
create policy read on public.brands for select using (active or (select private.has_role('content', 'sales')));
create policy read on public.products for select using ((select private.has_role('content', 'sales')) or (active and (category_id is null or exists (select 1 from public.categories c where c.id = category_id and c.active))));
create policy read on public.offers for select using ((select private.has_role('content', 'sales')) or (active and coalesce(starts_on, '-infinity') <= (now() at time zone 'Asia/Baghdad')::date and coalesce(ends_on, 'infinity') >= (now() at time zone 'Asia/Baghdad')::date));
create policy read on public.offer_products for select using (exists (select 1 from public.offers o where o.id = offer_id));
create policy read on public.banners for select using (active or (select private.has_role('content')));
create policy read on public.pages for select using (published or (select private.has_role('content')));
create policy read on public.menus for select using (true);
create policy read on public.settings for select using (true);

do $$ declare t text; r text; begin
  foreach t in array array['categories', 'brands', 'products', 'offers', 'offer_products', 'banners', 'pages', 'menus', 'settings'] loop
    r := case t when 'products' then '''content'', ''sales''' when 'settings' then '''manager''' else '''content''' end;
    execute format('create policy ins on public.%I for insert to authenticated with check ((select private.has_role(%s)))', t, r);
    execute format('create policy upd on public.%I for update to authenticated using ((select private.has_role(%s))) with check ((select private.has_role(%s)))', t, r, r);
    execute format('create policy del on public.%I for delete to authenticated using ((select private.has_role(%s)))', t, r);
  end loop;
  foreach t in array array['orders', 'order_items', 'customers', 'messages'] loop execute format('create policy read on public.%I for select to authenticated using ((select private.has_role(''sales'')))', t); end loop;
end $$;
create policy del on public.orders for delete to authenticated using ((select private.has_role('sales')));
create policy del on public.messages for delete to authenticated using ((select private.has_role('sales')));
create policy upd on public.customers for update to authenticated using ((select private.has_role('sales'))) with check ((select private.has_role('sales')));
create policy upd on public.messages for update to authenticated using ((select private.has_role('sales'))) with check ((select private.has_role('sales')));
create policy read on public.profiles for select to authenticated using (id = (select auth.uid()) or (select private.is_owner()));
create policy upd on public.profiles for update to authenticated using ((select private.is_owner()) and role is distinct from 'owner') with check (role is distinct from 'owner');

-- الطلبات: السعر والمخزون يُحسبان في القاعدة ولا يُؤخذ أي سعر من المتصفح
create function private.norm_phone(t text) returns text language plpgsql immutable set search_path = '' as $$
declare d text := regexp_replace(translate(coalesce(t, ''), '٠١٢٣٤٥٦٧٨٩', '0123456789'), '\D', '', 'g');
begin
  d := regexp_replace(d, '^00', ''); if left(d, 1) = '0' then d := '964' || substr(d, 2); end if;
  if length(d) not between 10 and 15 then raise exception 'bad_phone'; end if; return d;
end $$;

create function private.create_order(p jsonb, src text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_phone text := private.norm_phone(p ->> 'phone'); v_name text := trim(coalesce(p ->> 'name', '')); v_id uuid; v_no text; v_total bigint := 0; r record; n int := 0;
begin
  if length(v_name) not between 2 and 120 or length(coalesce(p ->> 'address', '')) > 300 or length(coalesce(p ->> 'note', '')) > 1000 or length(coalesce(p ->> 'city', '')) > 60 then raise exception 'bad_input'; end if;
  if jsonb_typeof(p -> 'items') is distinct from 'array' or jsonb_array_length(p -> 'items') not between 1 and 30 then raise exception 'bad_items'; end if;
  if src = 'site' and ((select count(*) from public.orders where phone = v_phone and created_at > now() - interval '10 minutes') >= 3 or (select count(*) from public.orders where source = 'site' and created_at > now() - interval '1 minute') >= 60) then raise exception 'rate_limited'; end if;
  insert into public.customers (phone, name, city) values (v_phone, v_name, coalesce(p ->> 'city', '')) on conflict (phone) do update set name = excluded.name, city = case when excluded.city = '' then public.customers.city else excluded.city end;
  v_no := 'LG-' || to_char(now() at time zone 'Asia/Baghdad', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
  insert into public.orders (no, phone, name, city, address, note, source) values (v_no, v_phone, v_name, coalesce(p ->> 'city', ''), coalesce(p ->> 'address', ''), coalesce(p ->> 'note', ''), src) returning id into v_id;
  for r in select s.id, s.name, s.sku, s.now_price, s.qty as stock, i.q from (select (x ->> 'id')::uuid as id, sum((x ->> 'q')::int) as q from jsonb_array_elements(p -> 'items') x group by 1) i
    join public.store_products s on s.id = i.id where src = 'manual' or (s.active and not exists (select 1 from public.categories c where c.id = s.category_id and not c.active)) loop
    if r.q not between 1 and 999 then raise exception 'bad_items'; end if;
    if src = 'site' and r.q > r.stock then raise exception 'out_of_stock:%', r.name; end if;
    insert into public.order_items (order_id, product_id, name, sku, price, qty) values (v_id, r.id, r.name, coalesce(r.sku, ''), r.now_price, r.q); v_total := v_total + r.now_price::bigint * r.q; n := n + 1;
  end loop;
  if n <> (select count(distinct x ->> 'id') from jsonb_array_elements(p -> 'items') x) then raise exception 'item_unavailable'; end if;
  update public.orders set total = v_total where id = v_id;
  return jsonb_build_object('no', v_no, 'total', v_total);
end $$;
revoke all on function private.create_order(jsonb, text), private.norm_phone(text) from public;

create function public.place_order(p jsonb) returns jsonb language sql security definer set search_path = '' as $$ select private.create_order(p, 'site') $$;
create function public.admin_create_order(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$ begin if not private.has_role('sales') then raise exception 'forbidden'; end if; return private.create_order(p, 'manual'); end $$;

create function public.set_order_status(p_id uuid, p_status public.order_status) returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders; use boolean := p_status in ('prep', 'ship', 'done'); r record;
begin
  if not private.has_role('sales') then raise exception 'forbidden'; end if;
  select * into o from public.orders where id = p_id for update; if not found then raise exception 'not_found'; end if;
  if use <> o.stocked then
    for r in select product_id, name, sum(qty)::int as q from public.order_items where order_id = p_id and product_id is not null group by 1, 2 order by 1 loop
      if use then update public.products set qty = qty - r.q where id = r.product_id and qty >= r.q; if not found then raise exception 'out_of_stock:%', r.name; end if;
      else update public.products set qty = qty + r.q where id = r.product_id; end if;
    end loop;
  end if;
  update public.orders set status = p_status, stocked = use where id = p_id;
end $$;

create function public.send_message(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare v_phone text := private.norm_phone(p ->> 'phone');
begin
  if length(trim(coalesce(p ->> 'name', ''))) not between 2 and 120 or length(trim(coalesce(p ->> 'subject', ''))) not between 2 and 200 or length(trim(coalesce(p ->> 'body', ''))) not between 2 and 4000 or length(coalesce(p ->> 'email', '')) > 200 then raise exception 'bad_input'; end if;
  if (select count(*) from public.messages where phone = v_phone and created_at > now() - interval '10 minutes') >= 3 or (select count(*) from public.messages where created_at > now() - interval '1 minute') >= 40 then raise exception 'rate_limited'; end if;
  insert into public.messages (name, phone, email, subject, body) values (trim(p ->> 'name'), v_phone, coalesce(p ->> 'email', ''), trim(p ->> 'subject'), trim(p ->> 'body'));
end $$;

create function public.save_offer(p_id uuid, p jsonb) returns uuid language plpgsql security invoker set search_path = '' as $$
declare v uuid := coalesce(p_id, gen_random_uuid());
begin
  insert into public.offers (id, title, description, percent, starts_on, ends_on, active) values (v, p ->> 'title', coalesce(p ->> 'description', ''), (p ->> 'percent')::int, nullif(p ->> 'starts_on', '')::date, nullif(p ->> 'ends_on', '')::date, coalesce((p ->> 'active')::boolean, true))
  on conflict (id) do update set title = excluded.title, description = excluded.description, percent = excluded.percent, starts_on = excluded.starts_on, ends_on = excluded.ends_on, active = excluded.active;
  delete from public.offer_products where offer_id = v;
  insert into public.offer_products select v, x::uuid from jsonb_array_elements_text(p -> 'products') x; return v;
end $$;

revoke all on function public.place_order(jsonb), public.admin_create_order(jsonb), public.set_order_status(uuid, public.order_status), public.send_message(jsonb), public.save_offer(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb), public.send_message(jsonb) to anon, authenticated;
grant execute on function public.admin_create_order(jsonb), public.set_order_status(uuid, public.order_status), public.save_offer(uuid, jsonb) to authenticated;

-- مخزن الصور
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('media', 'media', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']) on conflict (id) do nothing;
create policy "media read" on storage.objects for select to authenticated using (bucket_id = 'media' and (select private.has_role('content', 'sales')));
create policy "media insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select private.has_role('content', 'sales')));
create policy "media delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select private.has_role('content')));

-- وصول الطلبات والرسائل لحظياً إلى لوحة التحكم
do $$ begin if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then alter publication supabase_realtime add table public.orders, public.messages; end if; end $$;
