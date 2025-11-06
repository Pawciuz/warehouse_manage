#!/bin/sh
set -e

LOCALSTACK_CONTAINER=${LOCALSTACK_CONTAINER:-warehouse_localstack}
BUCKET=${S3_BUCKET:-warehouse-images}

echo "Waiting for LocalStack to be ready..."
MAX_RETRIES=30
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  if docker exec -i "$LOCALSTACK_CONTAINER" awslocal s3 ls > /dev/null 2>&1; then
    echo "LocalStack is ready!"
    break
  fi
  RETRY_COUNT=$((RETRY_COUNT + 1))
  echo "LocalStack not ready yet, retrying ($RETRY_COUNT/$MAX_RETRIES)..."
  sleep 2
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
  echo "ERROR: LocalStack failed to become ready after $MAX_RETRIES attempts"
  exit 1
fi

echo "Creating bucket: $BUCKET"
docker exec -i "$LOCALSTACK_CONTAINER" awslocal s3 mb "s3://$BUCKET" || echo "Bucket already exists or creation skipped"

echo "Verifying bucket exists..."
if docker exec -i "$LOCALSTACK_CONTAINER" awslocal s3 ls "s3://$BUCKET" > /dev/null 2>&1; then
  echo "✓ S3 bucket '$BUCKET' is ready!"
else
  echo "✗ Failed to verify bucket '$BUCKET'"
  exit 1
fi

echo "S3 initialized successfully."

