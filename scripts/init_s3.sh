#!/bin/sh
set -e

LOCALSTACK_CONTAINER=${LOCALSTACK_CONTAINER:-warehouse_localstack}
BUCKET=${S3_BUCKET:-warehouse-images}


echo "Creating bucket: $BUCKET"
docker exec -i "$LOCALSTACK_CONTAINER" awslocal s3 mb "s3://$BUCKET" || true
echo "S3 initialized."

