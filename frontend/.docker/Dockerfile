FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY nuxt.config.ts tsconfig.json ./
COPY app ./app
ARG API_URL
ENV API_URL=$API_URL
RUN npm run build

FROM node:24-slim
WORKDIR /app
COPY --from=build /app/.output ./
USER node
CMD ["node", "server/index.mjs"]
