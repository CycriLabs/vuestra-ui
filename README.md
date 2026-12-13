[![Frontend - Develop - Push Snapshot](https://github.com/CycriLabs/vuestra-ui/actions/workflows/push_branch-develop_snapshot.yml/badge.svg)](https://github.com/CycriLabs/vuestra-ui/actions/workflows/push_branch-develop_snapshot.yml)

# Vuestra

This repository contains the frontend application of the Vuestra platform to
administrate and manage different areas of an enterprise, including among others
HR & CR management.

## Development

**IMPORTANT:**
If you want to contribute to this repository, checkout the documentation on the
workflows in [CONTRIBUTING.md](.github/CONTRIBUTING.md) for more information.

### Running tests locally

To run the tests locally, execute the following command:

```bash
npm run affected:test
```

### Running the Application

All app are built and tested with Node.js 20.x. It is recommended to run each of
them with same version.

The application is backed by Keycloak for identity & authentication management
and by the [vuestra](https://github.com/CycriLabs/vuestra) backend. Start Postgres
and Keycloak with [vuestra-platform](https://github.com/CycriLabs/vuestra-platform),
then the backend as described in its README:

```bash
./setup.sh --keycloak-configure
```

The frontend is then started on port 4200:

```bash
npm start
```

It reads the URLs of the backend and Keycloak as well as the realm and client from
`apps/vuestra/public/config.json`. For more details on the local setup, head over
to the [Docs](https://github.com/CycriLabs/vuestra-docs/blob/main/development.md).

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

As the workspace provides multiple applications, it is possible to build all
applications at once. This can be done with the following command:

```bash
docker buildx bake
```

It is also possible to build each application individually. For example, to build
the `vuestra` application, the following command can be executed:

```bash
docker buildx bake app-vuestra
```

Afterward, the image can be started with the following command:

```bash
docker run -p 80:80 ghcr.io/cycrilabs/vuestra-ui:next
```

### Creating new applications

A new application can be created with the following command:

```bash
npx nx g @nx/angular:application apps/my-app --style=css --tags=type:app --e2eTestRunner=none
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
npx nx g @nx/angular:library --name=projects-feature --directory=libs/projects/feature --importPath=@vuestra/projects/feature --tags=type:api
```

### Moving existing libraries

Sometimes it is necessary to move existing libraries to a new location.
This can be done by executing the following:

```bash
npx nx g @nx/workspace:move --project common-http --destination libs/core/http --importPath=@vuestra/core/http --projectNameAndRootFormat=as-provided --newProjectName=core-http
```

## Dependency updates

The update of @nrwl/nx is executed via:

```bash
npm run update
```

Afterwards, the migration must be executed:

```bash
npx nx migrate
# if dependency update fails because of peers
npm i --force
nx migrate --run-migrations --skip-install
```

## License

This project is licensed under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only).

You are free to use, modify, and distribute it. If you distribute a modified version, or let users
interact with it over a network, you must make the complete source code of your version available
under the same license. Improvements are welcome back in this repository, see
[CONTRIBUTING.md](.github/CONTRIBUTING.md).
