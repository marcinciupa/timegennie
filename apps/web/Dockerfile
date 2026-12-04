# Build context: repo root (see docker-compose.yml)
FROM node:22-alpine AS base
WORKDIR /app

FROM base AS deps
COPY apps/web/package.json apps/web/package-lock.json* ./
# lockfile from macOS lacks linux-musl native bindings (npm/cli#4828) — resolve fresh for the container
RUN rm -f package-lock.json && npm install --no-audit --no-fund

FROM base AS builder
ARG NEXT_PUBLIC_APP_URL=http://localhost:3218
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_GA_ID=
ENV NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID
# Where visitors get the public examples. They are not in this image (README → Effect demos).
ARG NEXT_PUBLIC_MEDIA_URL=https://media.timegennie.app
ENV NEXT_PUBLIC_MEDIA_URL=$NEXT_PUBLIC_MEDIA_URL
COPY --from=deps /app/node_modules ./node_modules
COPY apps/web/ ./
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3208
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
# The pages with prices rebuild themselves every few minutes, so the server writes to .next. --chown instead of a later
# chown -R: that would copy the whole image into one more layer.
COPY --chown=nextjs:nodejs --from=builder /app/public ./public
COPY --chown=nextjs:nodejs --from=builder /app/.next/standalone ./
COPY --chown=nextjs:nodejs --from=builder /app/.next/static ./.next/static
RUN chown nextjs:nodejs /app
USER nextjs
EXPOSE 3208
CMD ["node", "server.js"]
