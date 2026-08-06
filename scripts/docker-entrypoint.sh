#!/bin/sh
set -eu

parse_database_url() {
  node -e '
const url = new URL(process.env.DATABASE_URL);
const values = {
  host: url.hostname,
  port: url.port || "5432",
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\/+/, ""),
};

for (const [key, value] of Object.entries(values)) {
  console.log(`${key}=${JSON.stringify(value)}`);
}
'
}

bootstrap_database() {
  if [ -z "${DATABASE_URL:-}" ]; then
    echo "DATABASE_URL is not set. Skipping database bootstrap."
    return
  fi

  eval "$(parse_database_url)"
  export PGPASSWORD="$password"

  echo "Waiting for PostgreSQL at ${host}:${port}..."
  until pg_isready -h "$host" -p "$port" -U "$user" -d postgres >/dev/null 2>&1; do
    sleep 2
  done

  db_exists="$(psql -h "$host" -p "$port" -U "$user" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$database'")"
  if [ "$db_exists" != "1" ]; then
    echo "Creating database ${database}..."
    psql -h "$host" -p "$port" -U "$user" -d postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"$database\""
  fi

  if [ -d /app/prisma/migrations ]; then
    psql -h "$host" -p "$port" -U "$user" -d "$database" -v ON_ERROR_STOP=1 -c 'CREATE TABLE IF NOT EXISTS "__app_bootstrap_migrations" ("name" TEXT PRIMARY KEY, "appliedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW())'
    tracking_count="$(psql -h "$host" -p "$port" -U "$user" -d "$database" -tAc 'SELECT count(*) FROM "__app_bootstrap_migrations"')"
    schema_exists="$(psql -h "$host" -p "$port" -U "$user" -d "$database" -tAc "SELECT to_regclass('public.\"DonVi\"') IS NOT NULL")"

    if [ "$tracking_count" = "0" ] && [ "$schema_exists" = "t" ]; then
      echo "Detected existing schema without migration tracking. Backfilling migration records..."
      find /app/prisma/migrations -mindepth 2 -maxdepth 2 -name migration.sql | sort | while read -r migration; do
        migration_name="$(basename "$(dirname "$migration")")"
        psql -h "$host" -p "$port" -U "$user" -d "$database" -v ON_ERROR_STOP=1 -c "INSERT INTO \"__app_bootstrap_migrations\" (\"name\") VALUES ('$migration_name') ON CONFLICT (\"name\") DO NOTHING"
      done
    fi

    find /app/prisma/migrations -mindepth 2 -maxdepth 2 -name migration.sql | sort | while read -r migration; do
      migration_name="$(basename "$(dirname "$migration")")"
      migration_applied="$(psql -h "$host" -p "$port" -U "$user" -d "$database" -tAc "SELECT 1 FROM \"__app_bootstrap_migrations\" WHERE \"name\" = '$migration_name'")"

      if [ "$migration_applied" = "1" ]; then
        continue
      fi

      echo "Applying migration ${migration_name}..."
      psql -h "$host" -p "$port" -U "$user" -d "$database" -v ON_ERROR_STOP=1 -f "$migration"
      psql -h "$host" -p "$port" -U "$user" -d "$database" -v ON_ERROR_STOP=1 -c "INSERT INTO \"__app_bootstrap_migrations\" (\"name\") VALUES ('$migration_name') ON CONFLICT (\"name\") DO NOTHING"
    done
  fi

  if [ -f /app/seed.sql ]; then
    echo "Applying seed data..."
    psql -h "$host" -p "$port" -U "$user" -d "$database" -v ON_ERROR_STOP=1 -f /app/seed.sql
  fi
}

bootstrap_database

exec node server.js
