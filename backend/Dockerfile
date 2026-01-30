# backend/Dockerfile
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY . .

# Expose port and set env
EXPOSE 5000

ENV NODE_ENV=production

CMD ["npm", "start"]
