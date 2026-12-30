-- TaskBoard schema, default-list trigger, privileges, and Row Level Security.

create table public.boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  constraint boards_title_not_empty check (char_length(btrim(title)) > 0)
);

create index boards_user_id_idx on public.boards (user_id);

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  title text not null,
  position double precision not null,
  constraint lists_title_not_empty check (char_length(btrim(title)) > 0),
  constraint lists_id_board_id_key unique (id, board_id)
);

create index lists_board_id_idx on public.lists (board_id);
create index lists_board_id_position_idx on public.lists (board_id, position);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null,
  list_id uuid not null,
  title text not null,
  description text,
  position double precision not null,
  created_at timestamptz not null default now(),
  constraint cards_title_not_empty check (char_length(btrim(title)) > 0),
  constraint cards_list_board_fkey foreign key (list_id, board_id)
    references public.lists (id, board_id) on delete cascade
);

create index cards_board_id_idx on public.cards (board_id);
create index cards_list_id_board_id_idx on public.cards (list_id, board_id);
create index cards_list_id_position_idx on public.cards (list_id, position);

-- Automatically create the three default lists whenever a board is inserted.
create or replace function public.create_default_lists()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.lists (board_id, title, position)
  values
    (new.id, 'To Do', 1024),
    (new.id, 'In Progress', 2048),
    (new.id, 'Done', 3072);
  return new;
end;
$$;

create trigger on_board_created_create_default_lists
  after insert on public.boards
  for each row
  execute function public.create_default_lists();

-- Table privileges: authenticated role only.
revoke all on table public.boards, public.lists, public.cards from public, anon;
grant select, insert, update, delete on table public.boards, public.lists, public.cards to authenticated;

-- Row Level Security
alter table public.boards enable row level security;
alter table public.lists enable row level security;
alter table public.cards enable row level security;

-- Boards policies
create policy boards_select_own
  on public.boards
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy boards_insert_own
  on public.boards
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy boards_update_own
  on public.boards
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy boards_delete_own
  on public.boards
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Lists policies
create policy lists_select_own
  on public.lists
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.boards b
      where b.id = lists.board_id
        and b.user_id = (select auth.uid())
    )
  );

create policy lists_insert_own
  on public.lists
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.boards b
      where b.id = lists.board_id
        and b.user_id = (select auth.uid())
    )
  );

create policy lists_update_own
  on public.lists
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.boards b
      where b.id = lists.board_id
        and b.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.boards b
      where b.id = lists.board_id
        and b.user_id = (select auth.uid())
    )
  );

create policy lists_delete_own
  on public.lists
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.boards b
      where b.id = lists.board_id
        and b.user_id = (select auth.uid())
    )
  );

-- Cards policies
create policy cards_select_own
  on public.cards
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.boards b
      where b.id = cards.board_id
        and b.user_id = (select auth.uid())
    )
  );

create policy cards_insert_own
  on public.cards
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.boards b
      where b.id = cards.board_id
        and b.user_id = (select auth.uid())
    )
  );

create policy cards_update_own
  on public.cards
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.boards b
      where b.id = cards.board_id
        and b.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.boards b
      where b.id = cards.board_id
        and b.user_id = (select auth.uid())
    )
  );

create policy cards_delete_own
  on public.cards
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.boards b
      where b.id = cards.board_id
        and b.user_id = (select auth.uid())
    )
  );
