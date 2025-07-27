# Stage 1: build angular application
FROM node:24-alpine AS build
ARG APP_NAME

WORKDIR /app

COPY . .
RUN npm i --prefer-offline --no-audit --force
RUN npx nx build ${APP_NAME} --prod

# Stage 2: copy dist of stage 1 to nginx dir
FROM nginx:1-alpine-slim
ARG APP_NAME

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist/apps/${APP_NAME}/browser/ /usr/share/nginx/html
EXPOSE 80
