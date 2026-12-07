-- Website analytics detail. A page view now also records the referring site's host, a campaign tag and the device kind.
-- No IP address, no cookie, no full address. Additive only. The chat adds two more event names (chat_start, chat_done).
alter table public.site_events add column if not exists ref text check (ref is null or char_length(ref) <= 60);
alter table public.site_events add column if not exists utm text check (utm is null or char_length(utm) <= 60);
alter table public.site_events add column if not exists device text check (device is null or device in ('phone','tablet','computer'));
