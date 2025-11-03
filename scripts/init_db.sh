#!/usr/bin/env bash
set -euo pipefail

MYSQL_CONTAINER=${MYSQL_CONTAINER:-warehouse_mysql}
MYSQL_USER=${MYSQL_USER:-root}
MYSQL_PASSWORD=${MYSQL_PASSWORD:-rootpassword}
MYSQL_DB=${MYSQL_DB:-warehouse}

echo "Waiting for MySQL to be healthy..."
until [ "$(docker inspect -f {{.State.Health.Status}} "$MYSQL_CONTAINER")" == "healthy" ]; do
  sleep 2
done

echo "Applying schema..."
docker exec -i "$MYSQL_CONTAINER" sh -c "mysql -u$MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DB" < "$(dirname "$0")/../docker/mysql/init/01-schema.sql"

echo "Seeding data..."
docker exec -i "$MYSQL_CONTAINER" sh -c "mysql -u$MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DB" < "$(dirname "$0")/../docker/mysql/init/02-seed.sql"

echo "Database initialized."

