FROM node:24-bookworm-slim AS deps
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /web
COPY --from=deps /web/node_modules node_modules
COPY public public
COPY firebase-applet-config.json web-config.cjs start.mjs server.mjs data.mjs domain.mjs profile.mjs panel.mjs schema.sql preflight.mjs ./
USER node
EXPOSE 8080
CMD ["node","start.mjs"]
