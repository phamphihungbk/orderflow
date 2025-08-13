FROM node:20-alpine
WORKDIR /app
COPY services/payment-service/package.json ./
RUN npm install
COPY proto ./proto
COPY services/payment-service/server.js ./server.js
COPY services/payment-service/rabbitmq.js ./rabbitmq.js
CMD ["node", "server.js"]
