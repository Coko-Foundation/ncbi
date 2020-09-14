CREATE TABLE channels (
  id UUID PRIMARY KEY,
  book_component_version_id uuid REFERENCES book_component(book_component_version_id) INITIALLY DEFERRED,
  created TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT current_timestamp,
  updated TIMESTAMP WITH TIME ZONE,
  topic TEXT
);

CREATE TABLE channel_members (
  id UUID PRIMARY KEY,
  created TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT current_timestamp,
  updated TIMESTAMP WITH TIME ZONE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel_id uuid NOT NULL REFERENCES channels(id)
);

CREATE INDEX channel_members_idx ON channel_members (user_id, channel_id);