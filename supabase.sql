-- Ejecutar en el SQL Editor de Supabase.
-- Crea la tabla de actuals y restringe lectura/escritura a la lista blanca de emails
-- (debe coincidir con ALLOWED_EMAILS en lib/auth.ts).

create table if not exists revenue_actuals (
  line_id text not null,
  month smallint not null check (month between 1 and 12),
  amount numeric,
  updated_at timestamptz default now(),
  primary key (line_id, month)
);

alter table revenue_actuals enable row level security;

drop policy if exists "anon read" on revenue_actuals;
drop policy if exists "anon write" on revenue_actuals;
drop policy if exists "anon update" on revenue_actuals;
drop policy if exists "allowed users read" on revenue_actuals;
drop policy if exists "allowed users write" on revenue_actuals;
drop policy if exists "allowed users update" on revenue_actuals;

create policy "allowed users read" on revenue_actuals for select
  using (auth.jwt() ->> 'email' in ('blas.murno@agrology.com', 'lionel.zaga@agrology.com', 'natalia.greco@agrology.com', 'ngreco@agrology.com', 'anibal.guanca@agrology.com', 'felipe.belamendia@agrology.com', 'nahuel.ponce@agrology.com', 'fermin.perez@agrology.com', 'manuel.morales@agrology.com'));

create policy "allowed users write" on revenue_actuals for insert
  with check (auth.jwt() ->> 'email' in ('blas.murno@agrology.com', 'lionel.zaga@agrology.com', 'natalia.greco@agrology.com', 'ngreco@agrology.com', 'anibal.guanca@agrology.com', 'felipe.belamendia@agrology.com', 'nahuel.ponce@agrology.com', 'fermin.perez@agrology.com', 'manuel.morales@agrology.com'));

create policy "allowed users update" on revenue_actuals for update
  using (auth.jwt() ->> 'email' in ('blas.murno@agrology.com', 'lionel.zaga@agrology.com', 'natalia.greco@agrology.com', 'ngreco@agrology.com', 'anibal.guanca@agrology.com', 'felipe.belamendia@agrology.com', 'nahuel.ponce@agrology.com', 'fermin.perez@agrology.com', 'manuel.morales@agrology.com'))
  with check (auth.jwt() ->> 'email' in ('blas.murno@agrology.com', 'lionel.zaga@agrology.com', 'natalia.greco@agrology.com', 'ngreco@agrology.com', 'anibal.guanca@agrology.com', 'felipe.belamendia@agrology.com', 'nahuel.ponce@agrology.com', 'fermin.perez@agrology.com', 'manuel.morales@agrology.com'));
