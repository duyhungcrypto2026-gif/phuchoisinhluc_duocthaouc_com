import { readFile } from "node:fs/promises";
import { createServer as createHttpServer } from "node:http";
import path from "node:path";
import { getRequestListener } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { createApp } from "./server/app";
import { openSqlite } from "./server/platform/node/sqlite-database";

const root = process.cwd();
const production = path.basename(import.meta.dirname) === "dist";
const port = Number(process.env.PORT ?? 3000);
const db = openSqlite(process.env.DATABASE_FILE ?? path.join(root, ".data/app.sqlite"), path.join(root, "migrations"));

const vite = production
  ? null
  : await import("vite").then(({ createServer }) => createServer({ server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== "true" }, appType: "custom" }));
const template = path.join(root, production ? "dist/client/index.html" : "index.html");

const app = createApp({
  db,
  adminToken: process.env.ADMIN_TOKEN,
  strictSecurity: production,
  clientKey: () => "local",
  loadTemplate: async (url) => {
    const html = await readFile(template, "utf8");
    return vite ? vite.transformIndexHtml(url.pathname, html) : html;
  },
});

const site = new Hono();
if (production) site.use("/*", async (c, next) => (c.req.path === "/" || c.req.path === "/index.html" ? next() : serveStatic({ root: "./dist/client" })(c, next)));
site.route("/", app);

const listener = getRequestListener(site.fetch);
const server = createHttpServer((request, response) => {
  if (!vite) return void listener(request, response);
  vite.middlewares(request, response, () => void listener(request, response));
});
server.listen(port, "0.0.0.0", () => console.log(`http://localhost:${port}`));
