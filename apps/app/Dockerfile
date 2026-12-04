# Build context: repo root (see docker-compose.yml)
FROM node:22-alpine AS base
RUN apk add --no-cache openssl
WORKDIR /app

FROM base AS deps
COPY apps/app/package.json apps/app/package-lock.json* ./
COPY apps/app/prisma ./prisma
# lockfile from macOS lacks linux-musl native bindings (npm/cli#4828) — resolve fresh for the container
RUN rm -f package-lock.json && npm install --no-audit --no-fund

FROM base AS builder
ARG NEXT_PUBLIC_SITE_URL=https://timegennie.app
ARG NEXT_PUBLIC_GA_ID=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID
# Where visitors get the public examples. They are not in this image (README → Effect demos).
ARG NEXT_PUBLIC_MEDIA_URL=https://media.timegennie.app
ENV NEXT_PUBLIC_MEDIA_URL=$NEXT_PUBLIC_MEDIA_URL
COPY --from=deps /app/node_modules ./node_modules
COPY apps/app/ ./
# The server sends these two to the provider for the admin panel's model samples (src/lib/modelConfig.ts).
# The skeleton copied two files from examples/ here for the admin panel's model samples (src/lib/modelConfig.ts).
# TimeGennie's examples/ has neither, and COPY of a missing file stops the build, so they are left out. Until TimeGennie
# ships its own, Admin -> Models says the sample picture or video is missing on the server for those two samples.
RUN npx prisma generate && npm run build

FROM base AS runner
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3218
# ffmpeg + libass + Inter: burn captions and ad text into finished videos
RUN apk add --no-cache ffmpeg font-inter
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs && mkdir -p /data/media && chown nextjs:nodejs /data/media
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY apps/app/entrypoint.sh ./entrypoint.sh
COPY apps/app/scripts/admin-key.mjs ./scripts/admin-key.mjs
COPY apps/app/scripts/admin-2fa.mjs ./scripts/admin-2fa.mjs
COPY apps/app/scripts/explore-post.mjs ./scripts/explore-post.mjs
RUN chmod +x entrypoint.sh && chown -R nextjs:nodejs /app
USER nextjs
EXPOSE 3218
CMD ["./entrypoint.sh"]
