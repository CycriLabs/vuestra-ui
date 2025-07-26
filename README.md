[![Frontend - Develop - Push Snapshot](https://github.com/CycriLabs/eam-js/actions/workflows/push_branch-develop_snapshot.yml/badge.svg)](https://github.com/CycriLabs/eam-js/actions/workflows/push_branch-develop_snapshot.yml)

# Enterprise Administration & Management

This repository contains the frontend application of the EAM Platform to
administrate and manage different areas of an enterprise, including among others
HR & CR management.

## Development

**IMPORTANT:**
If you want to contribute to this repository, checkout the documentation on the
workflows in [CONTRIBUTING.md](.github/CONTRIBUTING.md) for more information.

### Running tests locally

To run the tests locally, execute the following command:

```bash
TZ=utc npm run nx -- affected --target=test --parallel --maxParallel=5 --passWithNoTests --base=origin/develop
```

### Running the Application

All app are built and tested with Node.js 20.x. It is recommended to run each of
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

```bash
npm start
```

## Building

The frontend can be built for in development and production mode. For
development mode, the following command must be executed:

```bash
npx nx build
```

To build the application for production mode, execute the following:

```bash
npx nx build --prod
```

The application ships with a Dockerfile to build a Docker image. The image can
be built with the following command:

```bash
docker build -t eam-js .
```

Afterward, the image can be started with the following command:

```bash
docker run -p 80:80 eam-js
```

At the workspace provides multiple applications, it is possible to build all
applications at once. This can be done with the following command:

```bash
docker buildx bake
```

It is still possible to build each application individually. For example, to build
the `eam-js` application, the following command can be executed:

```bash
docker buildx bake app-eam-js
```

### Creating new applications

A new application can be created with the following command:

```bash
npx nx g @nx/angular:application apps/my-app --style=scss --tags=type:app --e2eTestRunner=none
```

### Creating new libraries

All features of each application follow a hexagonal architecture based on
feature domains. That means, each feature has a top-level folder, e.g.
`projects`, that is separated by functional directory, e.g. `api`,
`feature-shells`, etc.

Therefore, it is necessary, to create libraries in the repository. In general,
the following command should be used, to create new libraries to achieve the
described structure:

```bash
npx nx g @nx/angular:library --name=projects-feature --directory=libs/projects/feature --importPath=@eam-js/projects/feature --standalone
```

### Moving existing libraries

Sometimes it is necessary to move existing libraries to a new location.
This can be done by executing the following:

```bash
npx nx g @nx/workspace:move --project common-http --destination libs/core/http --importPath=@eam-js/core/http --projectNameAndRootFormat=as-provided --newProjectName=core-http
```
