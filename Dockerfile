# Stage 1: build angular application
FROM node:18-alpine AS build
WORKDIR /app

COPY . .
RUN npm i
RUN npx nx build --prod

# Stage 2: copy dist of stage 1 to nginx dir
FROM nginx:alpine
COPY --from=build /app/dist/apps/eam-js/ /usr/share/nginx/html
EXPOSE 80