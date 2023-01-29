![Main Nightly](https://github.com/CycriLabs/eam-js/workflows/Main%20Nightly%20-%20Test%20All/badge.svg)

# Enterprise Administration & Management

This repository contains the frontend application of the EAM Platform to
administrate and manage different areas of an enterprise, including among others
HR & CR management.

## Development

**IMPORTANT:**
If you want to contribute to this repository, checkout the documentation on the
workflows in [CONTRIBUTING.md](CONTRIBUTING.md) for more information.

## Running the Application

All services are built and tested with NodeJS 18.13.0. It is recommended to run
each of them with same version.

The application is backed by Keycloak for identity & authentication management.
As a database, Postgres is used. The environment can be brought up via
`docker-compose` with the environment defined in the `dev-env` repository.

### API

The frontend requires the API Gateway service of the EAM Platform. The service
can be started manually together with all backend services manually only for the
moment.

### Frontend

The frontend is started as follows and depends on the API running as described
above:

```
npm run start
```
