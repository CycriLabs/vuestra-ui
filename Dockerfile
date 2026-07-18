# syntax=docker/dockerfile:1

# Stage 1: install shared dependencies
FROM node:24-alpine AS dependencies

WORKDIR /app

# Only dependency metadata affects the npm install layer.
COPY package.json package-lock.json ./

# The npm download cache is shared across BuildKit builds.
RUN npm ci --no-audit --fund=false --prefer-offline --force


# Stage 2: build the selected Angular application
FROM dependencies AS build

# Source changes invalidate the Angular build, but not npm ci.
COPY . .

# Declare this only after the common dependency/source layers.
ARG APP_NAME

RUN npx nx build ${APP_NAME} --prod


# Stage 3: runtime image
FROM nginx:1-alpine-slim

COPY nginx.conf /etc/nginx/nginx.conf

ARG APP_NAME
COPY --from=build /app/dist/apps/${APP_NAME}/browser/ /usr/share/nginx/html

EXPOSE 80
