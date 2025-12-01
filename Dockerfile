# Runs both Express server (3001) and Vite dev server (6677)
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Expose ports
EXPOSE 3001 6677

# Start both servers
# Server runs in background, Vite in foreground
CMD sh -c "node --env-file=.env.local server.js & npm run dev -- --host 0.0.0.0"
