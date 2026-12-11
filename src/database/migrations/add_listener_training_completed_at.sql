-- Listener training now happens after approval. Idempotent; already applied by hand on the live database.
ALTER TABLE users ADD COLUMN IF NOT EXISTS listener_training_completed_at timestamptz;
