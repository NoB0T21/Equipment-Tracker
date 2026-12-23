FROM node:26-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN NODE_OPTIONS="--max-old-space-size=1024" npm run build

EXPOSE 5000

CMD npm run start