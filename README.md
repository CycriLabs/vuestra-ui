[![Frontend - Develop](https://github.com/CycriLabs/eam-js/actions/workflows/push_branch-develop_lint-test-affected.yml/badge.svg)](https://github.com/CycriLabs/eam-js/actions/workflows/push_branch-develop_lint-test-affected.yml)

# Enterprise Administration & Management

This repository contains the frontend application of the EAM Platform to
administrate and manage different areas of an enterprise, including among others
HR & CR management.

## Development

**IMPORTANT:**
If you want to contribute to this repository, checkout the documentation on the
workflows in [CONTRIBUTING.md](CONTRIBUTING.md) for more information.

### Running the Application

All app are built and tested with NodeJS 18.x. It is recommended to run each of
them with same version.

The application is backed by Keycloak for identity & authentication management.
As a database, Postgres is used. The environment can be brought up via
`docker-compose` with the environment defined in the `dev-env` repository.

#### API

The frontend requires the API Gateway service of the EAM Platform. The service
can be started manually together with all backend services manually only for the
moment.

#### Frontend

The frontend is started as follows and depends on the API running as described
above:

```
npm start
```

## Building

The frontend can be build for in development and production mode. For
development mode, the following command must be executed:

```
npx nx build
```

To build the application for production mode, execute the following:

```
npx nx build --prod
```

The application ships with a Dockerfile to build a Docker image. The image can
be build with the following command:

```
docker build -t eam-js .
```

Afterwards, the image can be started with the following command:

```
docker run -p 80:80 eam-js
```
