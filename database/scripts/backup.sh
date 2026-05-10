#!/bin/bash
# =============================================================================
# BissauCursos - Database Backup Script
# =============================================================================
# This script creates a PostgreSQL backup and uploads to S3
# Scheduled to run daily via cron in docker-compose

set -e

BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
FILENAME="bissaucursos_${TIMESTAMP}.sql.gz"
RETENTION_DAYS=7

echo "========================================"
echo "Starting backup: $(date)"
echo "========================================"

# Create backup
pg_dump \
    -h "$POSTGRES_HOST" \
    -U "$POSTGRES_USER" \
    -d "$POSTGRES_DB" \
    --no-owner \
    --no-acl \
    --compress=9 \
    --file="${BACKUP_DIR}/${FILENAME}"

echo "Backup created: ${BACKUP_DIR}/${FILENAME}"

# Get file size
SIZE=$(du -h "${BACKUP_DIR}/${FILENAME}" | cut -f1)
echo "Backup size: $SIZE"

# Upload to S3 (if configured)
if [[ -n "$AWS_ACCESS_KEY_ID" && -n "$AWS_SECRET_ACCESS_KEY" ]]; then
    echo "Uploading to S3..."
    aws s3 cp "${BACKUP_DIR}/${FILENAME}" "s3://${AWS_STORAGE_BUCKET_NAME}/backups/${FILENAME}" \
        --storage-class STANDARD_IA \
        --no-progress
    echo "S3 upload complete"
fi

# Cleanup old backups locally
find "$BACKUP_DIR" -name "bissaucursos_*.sql.gz" -mtime +$RETENTION_DAYS -delete
echo "Cleaned up backups older than $RETENTION_DAYS days"

# Verify backup integrity
gunzip -t "${BACKUP_DIR}/${FILENAME}" && echo "Backup integrity verified" || echo "Backup integrity check FAILED"

echo "========================================"
echo "Backup completed: $(date)"
echo "========================================"
