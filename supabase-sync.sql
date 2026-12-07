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

  -- Не позволяем некорректному или чрезмерно большому payload
  -- превратиться в пустой дневник либо перегрузить серверную функцию.
  if pg_column_size(p_data) > 5 * 1024 * 1024 then
    raise exception 'p_data exceeds the 5 MB limit';
  end if;

  if not (p_data ? 'trainings')
     or jsonb_typeof(p_data->'trainings') <> 'array' then
    raise exception 'p_data.trainings must be an array';
  end if;

  if p_data ? 'tombstones'
     and jsonb_typeof(p_data->'tombstones') <> 'array' then
    raise exception 'p_data.tombstones must be an array';
  end if;

  -- ID проверяются на сервере независимо от клиентской валидации.
  if exists (
    select 1
      from jsonb_array_elements(p_data->'trainings') as t(value)
     where jsonb_typeof(t.value) <> 'object'
        or jsonb_typeof(t.value->'id') is distinct from 'string'
        or (t.value->>'id') !~ '^[A-Za-z0-9_-]{1,128}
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

  v_incoming_tombstones := coalesce(p_data->'tombstones', '[]'::jsonb);
  v_incoming_trainings := p_data->'trainings';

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

  ) then
    raise exception 'p_data.trainings contains an invalid record ID';
  end if;

  if exists (
    select t.value->>'id'
      from jsonb_array_elements(p_data->'trainings') as t(value)
     group by t.value->>'id'
    having count(*) > 1
  ) then
    raise exception 'p_data.trainings contains duplicate record IDs';
  end if;

  -- Tombstones поддерживают старый строковый формат и текущий объектный.
  if exists (
    select 1
      from jsonb_array_elements(coalesce(p_data->'tombstones', '[]'::jsonb)) as x(value)
      cross join lateral (
        select case
          when jsonb_typeof(x.value) = 'string' then x.value #>> '{}'
          when jsonb_typeof(x.value) = 'object' then x.value->>'id'
          else null
        end as id
      ) as parsed
     where parsed.id is null
        or parsed.id !~ '^[A-Za-z0-9_-]{1,128}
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

  ) then
    raise exception 'p_data.tombstones contains an invalid record ID';
  end if;

  -- Восстановить можно только безопасный ID, реально присутствующий
  -- во входящем списке тренировок. Нельзя передать произвольный restore ID.
  if exists (
    select 1
      from unnest(coalesce(p_restore_ids, '{}'::text[])) as restore(id)
     where restore.id is null
        or restore.id !~ '^[A-Za-z0-9_-]{1,128}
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

        or not exists (
          select 1
            from jsonb_array_elements(p_data->'trainings') as t(value)
           where t.value->>'id' = restore.id
        )
  ) then
    raise exception 'p_restore_ids contains an invalid or absent record ID';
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
