-- Tables of the blog. Safe to run again: nothing is dropped or changed.
-- Apply with: node scripts/blog-db.mjs migrate

CREATE TABLE IF NOT EXISTS blog_post (
    id           SERIAL PRIMARY KEY,
    slug         TEXT NOT NULL UNIQUE,
    title        TEXT NOT NULL,
    body         TEXT NOT NULL,
    type         TEXT NOT NULL DEFAULT 'web',
    moves        JSONB NOT NULL DEFAULT '[]',
    cover        TEXT,
    published    BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blog_image (
    id         UUID PRIMARY KEY,
    mime       TEXT NOT NULL,
    data       BYTEA NOT NULL,
    thumb      BYTEA,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blog_admin (
    email         TEXT PRIMARY KEY,
    password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS blog_session (
    token_hash TEXT PRIMARY KEY,
    email      TEXT NOT NULL REFERENCES blog_admin (email) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS blog_login_attempt (
    id SERIAL PRIMARY KEY,
    ip TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now()
);
