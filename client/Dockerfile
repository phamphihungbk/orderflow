FROM node:20-alpine
WORKDIR /app
COPY client/package.json ./
RUN npm install
COPY proto ./proto
COPY client/client.js ./client.js
CMD ["node", "client.js"]
