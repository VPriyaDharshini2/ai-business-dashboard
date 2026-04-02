FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

EXPOSE 3000

# Next.js standalone build can be set up here if next.config.js output: "standalone" is added.
# For simplicity in dev/demo we will just run the start script, though build is preferred for prod.
RUN npm run build

CMD ["npm", "start"]
