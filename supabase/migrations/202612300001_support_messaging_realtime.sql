-- Balmart in-app support messaging: indexes and Realtime delivery.
create index if not exists support_tickets_updated_at_idx on public.support_tickets (updated_at desc);
create index if not exists support_messages_ticket_created_idx on public.support_messages (ticket_id, created_at asc);
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'support_tickets'
  ) then
    alter publication supabase_realtime add table public.support_tickets;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'support_messages'
  ) then
    alter publication supabase_realtime add table public.support_messages;
  end if;
end $$;