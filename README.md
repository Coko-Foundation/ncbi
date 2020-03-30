# NCBI Project

[![MIT license](https://img.shields.io/badge/license-MIT-e51879.svg)](https://gitlab.coko.foundation/PubSweet/PubSweet/raw/master/LICENSE)
[![mattermost](https://img.shields.io/badge/mattermost_chat-coko%2FPubSweet-blue.svg)](https://mattermost.coko.foundation/coko/channels/PubSweet)
[![Commitizen friendly](https://img.shields.io/badge/commitizen-friendly-brightgreen.svg)](http://commitizen.github.io/cz-cli/)

# Overview

This is the repository for the submission web application for NCBI.

The project is being developed by the [Coko Foundation](https://coko.foundation/) using [PubSweet](https://gitlab.coko.foundation/PubSweet/PubSweet).

## Get started

More info will be updated soon

## Installation instructions

## Dependencies

The main requirements for the project are `node` and `yarn`.

If you opt to use the `Postgres` docker container for the database, you should also have `docker` and `docker-compose` installed.

The current release (`v0.0.1`) has been developed with `node v12.14.1`, `yarn v1.12.3`, `docker v1.13.1` and `docker-compose v1.22.0`.

You can try newer versions of these dependencies (or use `npm` instead of `yarn`), but the above setup is the one supported by the development team, as well as the one assumed for these instructions.

## Setup

First, you'll need to clone the repository:

```sh
git clone https://gitlab.coko.foundation/ncbi/ncbi.git ncbi
```

### Application Configuration

In the packages/client folder there is a sample environmental variable file .env.example. First thing is to copy that file with filename .env inside .env file there are environmental variables that can change according you setup.

```
PubSweet_SECRET=dev_secret
POSTGRES_USER=dev                                                   # Postgres user
POSTGRES_PASSWORD=secretpassword                                    # Postgres password
POSTGRES_HOST=postgres                                              # Postgres Host
POSTGRES_DB=ncbi_dev                                                # Postgres database name
POSTGRES_PORT=5432                                                  # Postgres port inside docker
DATABASE_URL=postgres://dev:secretpassword@postgres:5432/ncbi_dev   # connection string of ncbi application
WAIT_POSTGRES_PORT=postgres:5432                                    # connection host:port of Postgres
WAIT_POSTGRES_TIMEOUT=300
HTTP_PROXY=                                                         # for yarn install proxy network
SERVER_HOST=localhost
DEV_SERVER_PORT=3020
MAILER_USER=xpub@sandbox9af3d5dc64334deca9759efe7056d6b3.mailgun.org
MAILER_PASSWORD=xpubpass
MAILER_SENDER=dev@example.com
MAILER_HOSTNAME=smtp.mailgun.org
PASSWORD_RESET_URL=http://localhost:3010/password-reset
PASSWORD_RESET_SENDER=dev@example.com
NODE_ENV=development
ADMIN_USERNAME=admin                                                # fist user of the system (username)
ADMIN_EMAIL=admin@example.com                                       # user email
ADMIN_PASSWORD=password                                             # user password
```

The above configuration will work if you run the dockerized version of the app, both Postgres and App.<br />
If you prefer to run it manually you should change the ports and hosts to look to the exposed ports which are 5400 and localhost.

```
DATABASE_URL=postgres://dev:secretpassword@localhost:5400/ncbi_dev   # connection string of ncbi application
WAIT_POSTGRES_PORT=localhost:5400                                    # connection host:port of Postgres
```

### Local development with Docker

You can run and develop application using just docker and vsCode (Remote Containers). This is very helpful cause enables us
to run the app without think different version of yarn, node, Postgres and of course eliminates the possible bugs because of
different working station environment between developers. Also Windows users are able to run the app quickly just by having
docker installed at their systems.

Docker compose configuration files are available for now is only for development.

Run:

```
docker-compose up app
```

the above command will build the image where the dependencies of the app are installed( npm install ) and then run the app which includes running migration scripts, seeds scripts, bring PubSweet server up and running.

if you need to reinstall the dependencies you can re-build the image by `docker-compose build --no-cache app`

**Attention:**

1. Since application's dependencies are installed inside the container at your folder you can see an empty node_modules folder
2. Any changing happens to your local files will take affect and inside the container since we share volumes between docker container and host.
3. Since node_modules isn't available from the host . you are going to miss helpful executable features like eslint or prettier which are placed inside node_modules. One workaround is to access them through Remote Container plugins of your favorite editor. For
   VsCode you can use Remote Containers plugin (https://code.visualstudio.com/docs/remote/containers)

### Local development with startup script

If you don't want to use docker and you prefer a more traditional way of working you can make use on `ncbi` script inside scripts folder (packages/client/scripts ). Of course you will need node, yarn, Postgres installed

**install dependencies**

```
yarn install:ncbi
```

the above command will install all dependencies of the app and will start the PubSweet server. Requires first to have a Postgres instance installed and running. Also will check if a database exists with the name set in the .env file. In case database doesn't exist will try to create user, password and the specified database in the .env file. The relevant variables inside .env are :

```
HTTP_PROXY=                                                         # for yarn install proxy network
POSTGRES_USER=dev                                                   # Postgres user
POSTGRES_PASSWORD=secretpassword                                    # Postgres password
POSTGRES_HOST=postgres                                              # Postgres Host
POSTGRES_DB=ncbi_dev                                                # Postgres database name
POSTGRES_PORT=5432
```

It requires admin credentials for the database in order to create user, password and database.

There is also an HTTP_PROXY variable in the .env file which allows to install dependencies with yarn proxy.

**start application**

```

yarn start

```

The above command runs the application without installing the application.

## FAQ

In case you have problems with installation , try restarting and rebuilding application with docker <br />
Try following commands : <br />

```

docker ps # then kill the docker process that is running for the ncbi

docker-compose down
sudo rm -rf data # be carefull to be inside /packages/client

docker-compose build --no-cache
docker-compose up app

```
