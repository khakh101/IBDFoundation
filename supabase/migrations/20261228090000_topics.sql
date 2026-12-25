-- Two more reasons to write to us: fundraising and research.

alter table public.contact_messages drop constraint contact_messages_topic_check;
alter table public.contact_messages add constraint contact_messages_topic_check check (topic in (
  'general', 'membership', 'gift', 'hardship', 'letter', 'event', 'review', 'professional', 'volunteer',
  'partner', 'donate', 'fundraise', 'research', 'story', 'accessibility', 'correction', 'privacy'));
