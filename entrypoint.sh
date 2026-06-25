#!/bin/sh
echo "Starting Inova Akademi..."

php artisan config:cache
php artisan storage:link

echo "Starting FrankenPHP..."
frankenphp run
