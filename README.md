![Main Nightly](https://github.com/CycriLabs/eam-js/workflows/Main%20Nightly%20-%20Test%20All/badge.svg)

# Enterprise Administration & Management

This repository contains all services to administrate and manage different areas
of an enterprise, including among others HR & CR management.

## Development

**IMPORTANT:**
If you want to contribute to this repository, checkout the documentation on the
worksflows in [CONTRIBUTING.md](CONTRIBUTING.md) for more information.

## Running the Application

All services are built and tested with NodeJS 16.17.0. It is recommended to run
each of them with same version.

The application is backed by Keycloak for identity & authentication management. As a database, Postgres is used. The environment can brought up via docker. The environment can be started via the `dev-env` repository.

### Frontend

The frontend is started as follows and depends on the API running as described
above:

```
npm run start
```
