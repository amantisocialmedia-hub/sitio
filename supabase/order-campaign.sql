begin;
create table public.order_campaigns as
  select id as order_id, null::text as code from public.orders with no data;
alter table public.order_campaigns
  add primary key (order_id),
  add foreign key (order_id) references public.orders(id) on delete cascade,
  alter column code set not null,
  add check (length(code) <= 64);
alter table public.order_campaigns enable row level security;
revoke all on public.order_campaigns from public, anon, authenticated;
grant select,insert on public.order_campaigns to service_role;
commit;
