FROM node:26-bookworm-slim

ENV NODE_ENV=production

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY --chown=node:node src ./src

USER node

EXPOSE 3000

COPY failure-simulation-file.txt /app/

CMD ["node", "src/server.js"]