FROM node:20-alpine AS builder
WORKDIR /workspace
COPY client/package.json ./client/package.json
RUN cd client && npm install
COPY client ./client
COPY shared ./shared
ARG VITE_API_BASE_URL=http://localhost:5000/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
WORKDIR /workspace/client
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine AS production
COPY --from=builder /workspace/client/dist /usr/share/nginx/html
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]