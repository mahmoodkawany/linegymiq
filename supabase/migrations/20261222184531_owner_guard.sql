-- الملكية لأول حساب يُنشأ من لوحة Supabase أو من الخادم فقط. التسجيل العام يرسل رسالة تأكيد، فلا يمنح الملكية أبداً
create or replace function private.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name) values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, ''), '@', 1))) on conflict (id) do nothing;
  if new.email_confirmed_at is not null and new.confirmation_sent_at is null then
    perform pg_advisory_xact_lock(7201);
    update public.profiles set role = 'owner' where id = new.id and role is null and not exists (select 1 from public.profiles where role = 'owner');
  end if;
  return new;
end $$;
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null) execute function private.new_user();
