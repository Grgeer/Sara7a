-- شغّل هذا الملف في Supabase > SQL Editor > New query.
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  profile_slug text not null,
  sender_name text,
  message text not null,
  created_at timestamptz not null default now(),
  constraint sender_name_length check (sender_name is null or char_length(sender_name) <= 60),
  constraint message_length check (char_length(message) between 1 and 1000)
);

alter table public.messages enable row level security;

-- الزائر يستطيع إرسال رسالة فقط.
drop policy if exists "Anyone can send a message" on public.messages;
create policy "Anyone can send a message"
on public.messages for insert
to anon, authenticated
with check (
  char_length(message) between 1 and 1000
  and (sender_name is null or char_length(sender_name) <= 60)
  and profile_slug = 'ameer'
);

-- لا توجد سياسة SELECT عامة: الزوار لا يستطيعون قراءة الرسائل.
-- اقرأ الرسائل من لوحة Supabase Dashboard بعد تسجيل الدخول بحسابك.
