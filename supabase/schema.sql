-- 모아보드 Supabase 스키마
-- 테이블 2개(boards, cards), 보안 규칙(RLS), 접근 권한(grant), 사진 저장소, 실시간 반영.
-- Supabase 프로젝트 moa-board(zojbyetagicrqdjegnnj)에 migration "moa_board_schema"로 적용함.
--
-- 접근 모델
--   보드: 누구나 읽기(링크로 연다) / 로그인한 사람만 만들기(주인 = 본인) / 주인만 고치기·지우기
--   카드: 누구나 읽기, 누구나 붙이기(가입 없이) / 지우기는 그 보드 주인만 / 고치기 없음
--   사진: 공개 버킷 card-images, 누구나 올리기(이미지만, 2MB 이하)

-- ---------- 테이블 ----------

create table public.boards (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 60),
  description text check (char_length(description) <= 200),
  created_at  timestamptz not null default now()
);

create table public.cards (
  id          uuid primary key default gen_random_uuid(),
  board_id    uuid not null references public.boards (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 20),
  content     text not null check (char_length(content) between 1 and 1000),
  color       text not null default 'butter'
              check (color in ('butter', 'peach', 'mint', 'sky', 'lilac', 'paper')),
  image_url   text check (char_length(image_url) <= 1000),
  created_at  timestamptz not null default now()
);

-- 내 보드 목록(owner), 보드의 카드 최신순(board_id, created_at)
create index boards_owner_idx on public.boards (owner);
create index cards_board_id_created_at_idx on public.cards (board_id, created_at desc);

-- ---------- 접근 권한: 기본 권한을 모두 거두고 필요한 것만 준다 ----------

revoke all on public.boards, public.cards from anon, authenticated;

grant select on public.boards to anon, authenticated;
grant insert, update, delete on public.boards to authenticated;

grant select, insert on public.cards to anon, authenticated;
grant delete on public.cards to authenticated;

-- ---------- 보안 규칙(RLS) ----------

alter table public.boards enable row level security;
alter table public.cards enable row level security;

create policy "보드는 누구나 읽는다" on public.boards
  for select to anon, authenticated
  using (true);

create policy "로그인한 사람이 자기 보드를 만든다" on public.boards
  for insert to authenticated
  with check ((select auth.uid()) = owner);

create policy "주인만 보드를 고친다" on public.boards
  for update to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);

create policy "주인만 보드를 지운다" on public.boards
  for delete to authenticated
  using ((select auth.uid()) = owner);

create policy "카드는 누구나 읽는다" on public.cards
  for select to anon, authenticated
  using (true);

create policy "카드는 누구나 붙인다" on public.cards
  for insert to anon, authenticated
  with check (true);

create policy "보드 주인만 카드를 지운다" on public.cards
  for delete to authenticated
  using (
    exists (
      select 1 from public.boards b
      where b.id = cards.board_id
        and b.owner = (select auth.uid())
    )
  );

-- ---------- 실시간 반영 ----------
-- 카드가 붙거나 지워지면 보고 있는 모든 화면에 알린다.
-- 참고: 지우기 알림은 보드별로 거를 수 없고 카드 id만 온다 → 화면에서 id로 찾아 지운다.

alter publication supabase_realtime add table public.cards;

-- ---------- 사진 저장소 ----------
-- 공개 버킷: 주소만 알면 누구나 사진을 볼 수 있다(읽기 규칙 불필요).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'card-images', 'card-images', true, 2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

create policy "카드 사진은 누구나 올린다" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'card-images');
