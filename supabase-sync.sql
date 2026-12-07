-- SKFit: атомарная синхронизация пользовательских данных.
-- Выполнить один раз в Supabase Dashboard -> SQL Editor -> New query.
-- Таблица public.user_state и уникальность user_id уже используются приложением.

create or replace function public.skfit_sync_user_state(
  p_email text,
  p_data jsonb,
  p_restore_ids text[] default '{}'::text[]
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_existing jsonb;
  v_incoming_tombstones jsonb;
  v_incoming_trainings jsonb;
  v_tombstones jsonb;
  v_trainings jsonb;
  v_result jsonb;
  v_now timestamptz := now();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'p_data must be a JSON object';
  end if;

  -- Создаём строку, если это первая синхронизация аккаунта.
  -- Последующий SELECT FOR UPDATE сериализует записи одного пользователя.
  insert into public.user_state (user_id, email, data, updated_at)
  values (v_user_id, p_email, '{}'::jsonb, v_now)
  on conflict (user_id) do nothing;

  select coalesce(data, '{}'::jsonb)
    into v_existing
    from public.user_state
   where user_id = v_user_id
   for update;

  v_incoming_tombstones :=
    case when jsonb_typeof(p_data->'tombstones') = 'array'
      then p_data->'tombstones' else '[]'::jsonb end;

  v_incoming_trainings :=
    case when jsonb_typeof(p_data->'trainings') = 'array'
      then p_data->'trainings' else '[]'::jsonb end;

  -- Объединяем старые облачные и входящие tombstones.
  -- Исключение: ID из p_restore_ids — это явное восстановление через импорт.
  with all_tombstones as (
    select
      case
        when jsonb_typeof(x.value) = 'string' then x.value #>> '{}'
        when jsonb_typeof(x.value) = 'object' then x.value->>'id'
        else null
      end as id,
      case
        when jsonb_typeof(x.value) = 'object'
          then coalesce(x.value->>'at', v_now::text)
        else v_now::text
      end as at
    from jsonb_array_elements(
      (case when jsonb_typeof(v_existing->'tombstones') = 'array'
        then v_existing->'tombstones' else '[]'::jsonb end)
      || v_incoming_tombstones
    ) as x(value)
  ),
  newest as (
    select distinct on (id) id, at
      from all_tombstones
     where id is not null
       and not (id = any(coalesce(p_restore_ids, '{}'::text[])))
     order by id, at desc
  )
  select coalesce(
    jsonb_agg(jsonb_build_object('id', id, 'at', at) order by id),
    '[]'::jsonb
  )
  into v_tombstones
  from newest;

  -- Удаление побеждает даже тогда, когда другое устройство прислало
  -- старый снимок, в котором эта тренировка ещё присутствует.
  select coalesce(jsonb_agg(t.value order by t.ordinality), '[]'::jsonb)
    into v_trainings
    from jsonb_array_elements(v_incoming_trainings)
         with ordinality as t(value, ordinality)
   where not exists (
     select 1
       from jsonb_array_elements(v_tombstones) as dead(value)
      where dead.value->>'id' = t.value->>'id'
   );

  v_result := p_data || jsonb_build_object(
    'trainings', v_trainings,
    'tombstones', v_tombstones,
    'lastSyncAt', v_now,
    'version', 1
  );

  update public.user_state
     set email = coalesce(p_email, email),
         data = v_result,
         updated_at = v_now
   where user_id = v_user_id;

  return v_result;
end;
$function$;

revoke all on function public.skfit_sync_user_state(text, jsonb, text[]) from public;
grant execute on function public.skfit_sync_user_state(text, jsonb, text[]) to authenticated;
