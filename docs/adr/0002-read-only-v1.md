# 0002. v1 only reads, and the Code link uses existing tables

Date: 2026-12-12. Status: accepted (Graham chose "read-only now, live runs in v1.1").

## Context

The app joins products that each own their schema in Sentinel_main: Sentinel-Code owns `public` (profiles, plans, devices, Nyx sync), Talos owns `lift`, PeppersAI owns `peppers`. Showing live agent runs from Sentinel Code needs a new table and a production migration.

## Decision

- v1 reads only, with the anon key and row level security: `public.devices`, `public.my_plan()`, `public.profiles`, `public.nyx_memory` and `public.nyx_sessions` (Pro), `lift.workouts`, `peppers.rows` (only kind and time; contents stay in Peppers).
- A product tab hides itself while its schema answers "not exposed" (PGRST106) or its table is missing, instead of showing an error.
- PCs appear once Sentinel Code writes its row in `public.devices` (a Sentinel-Code change, no migration: the table and policy exist).
- Nyx's memory and history show only for Pro and Teams, matching the RLS on those tables.

## Consequences

v1 needs no migration. v1.1 adds a `code_events` table in Sentinel-Code's migrations (agent run started, finished, needs approval) and a Code tab section that reads it. Approving an agent from the phone comes after that, behind Nyx Permissions.
