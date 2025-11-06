#!/bin/sh
set -e

BUCKET="warehouse-images"

echo "LocalStack init: Creating bucket $BUCKET"
awslocal s3 mb "s3://$BUCKET" || echo "Bucket already exists"

echo "LocalStack init: Verifying bucket..."
if awslocal s3 ls "s3://$BUCKET" > /dev/null 2>&1; then
  echo "✓ LocalStack init: Bucket $BUCKET is ready"
else
  echo "✗ LocalStack init: Failed to create bucket $BUCKET"
  exit 1
fi

