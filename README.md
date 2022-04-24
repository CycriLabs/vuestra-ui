![Master Nightly](https://github.com/MarcScheib/eam-js/workflows/Master%20Nightly/badge.svg)

# Enterprise Administration & Management

This repository contains all services to administrate and manage different areas
of an enterprise, including among others HR & CR management.

## Development

**IMPORTANT:**
If you want to contribute to this repository, checkout the documentation on the
worksflows in [CONTRIBUTING.md](CONTRIBUTING.md) for more information.

## Running the Application

All services are built and tested with NodeJS 16.14.0. It is recommended to run
each of them with same version.

Currently, there are two services: an API backend and the frontend.

### API Backend

The `start:custom` script assumes you have created a custom environment file
called `environment.custom.ts` in `apps/api/src/environments`. You can start the
API backend via:

```
npm run start:custom -- api
```

This serves the API at `http://localhost:3333/api`. In addition, a Swagger UI is
avaible at `http://localhost:3333/docs` in development mode.

### Frontend

The frontend is started as follows and depends on the API running as described
above:

```
npm run start -- eam-js
```
