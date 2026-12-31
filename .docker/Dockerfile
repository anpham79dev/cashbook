FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY nuxt.config.ts tsconfig.json ./
COPY app ./app
COPY server ./server
COPY shared ./shared
RUN npm run build

FROM node:24-slim
WORKDIR /app
COPY --from=build /app/.output ./
RUN mkdir data && chown node data
ENV DATA_DIR=/app/data
USER node
CMD ["node", "server/index.mjs"]
