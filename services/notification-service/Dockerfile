FROM node:20-alpine
WORKDIR /app
COPY services/notification-service/package.json ./
RUN npm install
COPY services/notification-service/worker.js ./worker.js
CMD ["node", "worker.js"]
