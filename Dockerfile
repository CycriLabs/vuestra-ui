# Stage 1: build angular application
FROM node:24-alpine AS build

WORKDIR /app

COPY . .
RUN npm i --prefer-offline --no-audit --force
RUN npx nx build eam-js --prod

# Stage 2: copy dist of stage 1 to nginx dir
FROM nginx:1-alpine-slim

LABEL org.opencontainers.image.title="Enterprise Administration & Management - Frontend"
LABEL org.opencontainers.image.description="Administrate and manage your enterprise employees/customers/projects/issues"
LABEL org.opencontainers.image.source="https://github.com/CycriLabs/eam-js"

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist/apps/eam-js/browser/ /usr/share/nginx/html
EXPOSE 80
