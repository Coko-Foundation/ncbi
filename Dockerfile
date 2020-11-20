# BUILD CLIENT ASSETS
FROM node:12.19.0-alpine as build

RUN apk add --no-cache git python make g++

WORKDIR /home/node/app

COPY package.json .
COPY yarn.lock .

RUN yarn install --frozen-lockfile --production=false
RUN yarn cache clean

COPY . .

ARG node_env
ARG server_protocol
ARG server_host
ARG server_port

ENV NODE_ENV=$node_env
ENV SERVER_PROTOCOL=$server_protocol
ENV SERVER_HOST=$server_host
ENV SERVER_PORT=$server_port

RUN yarn pubsweet build

# CLIENT
FROM nginx:1.19.4-alpine as client
COPY --from=build /home/node/app/_build/assets /usr/share/nginx/html

######################################################################
######################################################################

# SERVER
FROM node:12.19.0-alpine as server

RUN apk add --no-cache git python make g++

WORKDIR /home/node/app

ENV NODE_ENV=production

RUN chown -R node:node .
USER node

COPY --chown=node:node package.json .
COPY --chown=node:node yarn.lock .

RUN yarn install --frozen-lockfile --production=true
RUN yarn cache clean

COPY --chown=node:node ./config ./config
COPY --chown=node:node ./scripts ./scripts
COPY --chown=node:node ./server ./server
COPY --chown=node:node ./uploads ./uploads
COPY --chown=node:node ./startServer.js .

ENTRYPOINT ["sh", "./scripts/setupProdServer.sh"]

CMD ["node", "./startServer.js"]
