#!/bin/sh
set -x

# This is run through docker. Its CWD will be the root folder.
node_modules/.bin/wait-for-it $POSTGRES_HOST:$POSTGRES_PORT
node_modules/.bin/pubsweet migrate
node scripts/seeds/index.js

exec "$@"
