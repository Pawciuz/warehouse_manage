#!/bin/sh
set -e

echo "Waiting for MySQL..."
until nc -z mysql 3306; do
  echo "MySQL is unavailable - sleeping"
  sleep 1
done
echo "MySQL is up!"

echo "Waiting for LocalStack..."
until nc -z localstack 4566; do
  echo "LocalStack is unavailable - sleeping"
  sleep 1
done
echo "LocalStack is up!"

echo "Generating Prisma client..."
bunx prisma generate

echo "Starting application..."
exec "$@"

