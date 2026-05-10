#!/bin/bash
# =============================================================================
# BissauCursos - Docker Entrypoint Script
# =============================================================================
set -e

echo "=== BissauCursos - Entrypoint ==="

# Wait for database
echo "Waiting for database..."
until pg_isready -h "$DB_HOST" -p "${DB_PORT:-5432}" -U "$DB_USER"; do
    echo "Database unavailable - sleeping..."
    sleep 2
done
echo "Database available!"

# Wait for Redis
echo "Waiting for Redis..."
until redis-cli -u "$REDIS_URL" ping 2>/dev/null; do
    echo "Redis unavailable - sleeping..."
    sleep 2
done
echo "Redis available!"

# Run migrations
echo "Running database migrations..."
python manage.py migrate --noinput

# Setup site
echo "Setting up site..."
python manage.py setup_site

# Seed data
echo "Seeding initial data..."
python manage.py seed_data

# Collect static files
echo "Collecting static files..."
python manage.py collectstatic --noinput --clear

# Create admin user if not exists (for first run)
echo "from django.contrib.auth import get_user_model; User = get_user_model(); User.objects.filter(is_superuser=True).exists() or User.objects.create_superuser('admin@bissaucursos.com', 'admin123', full_name='Admin')" | python manage.py shell

echo "=== Setup Complete! ==="

# Execute the main command
exec "$@"
