#!/bin/sh
set -e
# If /data is empty, copy initial files from /opt/init
if [ -z "$(ls -A /data 2>/dev/null)" ]; then
  echo "Initializing database volume with bundled files..."
  cp -a /opt/init/* /data/ || true
else
  echo "/data already has content, skipping init copy"
fi
# Keep container running
tail -f /dev/null
