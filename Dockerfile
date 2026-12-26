FROM node:26-alpine AS build
WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .
RUN npm run build

FROM scratch AS static
COPY --from=build /app/out/ /
