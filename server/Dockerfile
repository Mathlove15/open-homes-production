FROM node:20-alpine AS builder
WORKDIR /workspace
COPY server/package*.json ./server/
RUN cd server && npm ci
COPY server ./server
COPY shared ./shared
WORKDIR /workspace/server
RUN npm run build

FROM node:20-alpine AS production
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder /workspace/server/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /workspace/server/dist ./dist
RUN chown -R node:node /app
USER node
EXPOSE 5000
CMD ["node", "dist/server/src/index.js"]