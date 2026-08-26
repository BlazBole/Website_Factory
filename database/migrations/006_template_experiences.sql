-- Allow demo generation jobs to select the visual palette automatically per niche.
ALTER TABLE demo_generation_jobs
  DROP CONSTRAINT IF EXISTS demo_generation_jobs_theme_check;

ALTER TABLE demo_generation_jobs
  ADD CONSTRAINT demo_generation_jobs_theme_check
  CHECK (theme IN ('auto', 'slate', 'warm', 'emerald'));
