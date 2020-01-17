FROM node:current       

WORKDIR /home/node

ARG EXPOSE_SERVER_PORT=3000
ARG NODE_ENV=development

COPY package.json yarn.lock ./

ENV NODE_ENV ${NODE_ENV}

ENV EXPOSE_SERVER_PORT=${EXPOSE_SERVER_PORT}

RUN if [ "$NODE_ENV" = "development" ]; \
    then yarn install; \
    else yarn install --only=production; \
    fi

# Remove cache and offline mirror
RUN [ "yarn", "cache", "clean"]
RUN [ "rm", "-rf", "/npm-packages-offline-cache"]

COPY .babelrc .eslintignore .eslintrc .prettierrc  .stylelintrc ./

COPY app app
COPY config config
COPY scripts scripts
COPY static static
COPY test test
COPY webpack webpack
COPY logs logs

RUN chmod +x scripts/run_app.sh

#RUN [ "npx", "pubsweet", "build"]
RUN bash -c 'echo -e ${NODE_ENV}'
EXPOSE ${EXPOSE_SERVER_PORT}

CMD ["scripts/start.sh"]
