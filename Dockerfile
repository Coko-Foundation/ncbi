FROM node:current       

WORKDIR /home/node

ARG EXPOSE_SERVER_PORT=3000
ARG NODE_ENV=development

ENV NODE_ENV ${NODE_ENV}

ENV EXPOSE_SERVER_PORT=${EXPOSE_SERVER_PORT}

COPY package.json yarn.lock ./

RUN if [ "$NODE_ENV" = "development" ]; \
    then yarn install; \
    else yarn install --only=production; \
    fi

# Remove cache and offline mirror
RUN [ "yarn", "cache", "clean"]
RUN [ "rm", "-rf", "/npm-packages-offline-cache"]

COPY scripts scripts
RUN chmod +x scripts/ncbi

#RUN [ "npx", "pubsweet", "build"]
RUN bash -c 'echo -e ${NODE_ENV}'
EXPOSE ${EXPOSE_SERVER_PORT}

CMD ["scripts/ncbi", "--start"]

ENTRYPOINT ["/bin/bash"]
