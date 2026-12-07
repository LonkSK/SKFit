-- SKFit: read-only audit of Supabase access controls.
-- Run in Supabase Dashboard -> SQL Editor.
-- These queries only inspect metadata; they do not change tables or policies.

-- 1. Confirm whether RLS is enabled and forced for the relevant tables.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('user_state', 'app_state')
  and c.relkind in ('r', 'p')
order by c.relname;

-- 2. List every policy. Multiple permissive policies are combined with OR,
-- so an additional restrictive-looking policy does not cancel a broad policy.
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('user_state', 'app_state')
order by tablename, policyname;

-- 3. Show table-level privileges granted to API roles.
select
  grantee,
  table_schema,
  table_name,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('user_state', 'app_state')
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;
