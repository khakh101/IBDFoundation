-- When a member was last reminded that their year is ending, so that nobody gets the same reminder twice.
-- Who may write it is already settled by the policy "staff note a posted kit": the team with the task Members.
alter table public.members add column reminded_on date;
grant update (reminded_on) on public.members to authenticated;
