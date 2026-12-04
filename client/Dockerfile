FROM oven/bun:1.3.14
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

COPY . .

# bundled ahead of time (minified) instead of on the first request. --splitting puts every lazily loaded page
# (see src/frontend.tsx) into its own file, so a user only downloads the code of the page they open
RUN bun build --target=bun --production --splitting --outdir=dist ./src/index.ts

ENV NODE_ENV=production
EXPOSE 3000

# the server finds the bundled files relative to the working directory, so it must run inside dist
WORKDIR /app/dist
CMD ["bun", "index.js"]
