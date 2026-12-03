FROM node:22-bookworm-slim

WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Install Playwright Chromium and required OS libraries
RUN npx playwright install --with-deps chromium

# Copy application source
COPY . .

# Build Next.js production bundle
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["sh", "-c", "npx next start -H 0.0.0.0 -p ${PORT:-3000}"]
