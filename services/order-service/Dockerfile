FROM node:20-alpine
WORKDIR /app
COPY services/order-service/package.json ./
RUN npm install
# Copy proto and service code
COPY proto ./proto
COPY services/order-service/server.js ./server.js
CMD ["node", "server.js"]
