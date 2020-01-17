#!/bin/bash
set -x

npx wait-for-it $WAIT_POSTGRES_PORT --strict --timeout=$WAIT_POSTGRES_TIMEOUT -- npx pubsweet migrate 

if test -f ./scripts/seeds; then
node ./scripts/seeds
fi

npx pubsweet server