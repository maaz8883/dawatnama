#!/usr/bin/env bash
# Builds the site and puts everything cPanel needs into deploy/ and dawatnama-cpanel.zip.
# Upload the zip to your Node.js app folder in cPanel File Manager, extract it, then restart the app.
set -euo pipefail
cd "$(dirname "$0")/.."

npm ci
npx next build

rm -rf deploy dawatnama-cpanel.zip
cp -r .next/standalone deploy
mkdir -p deploy/.next
cp -r .next/static deploy/.next/static
cp -r public deploy/public
cp db/schema.sql deploy/schema.sql
# Image optimiser binaries are not used (images.unoptimized) and are large.
rm -rf deploy/node_modules/@img deploy/node_modules/sharp
# cPanel's Node.js selector expects app.js by default; it just starts the Next.js server.
printf 'require("./server.js");\n' > deploy/app.js

(cd deploy && zip -qr ../dawatnama-cpanel.zip . -x '.env*')
echo "Ready: dawatnama-cpanel.zip ($(du -h dawatnama-cpanel.zip | cut -f1))"
