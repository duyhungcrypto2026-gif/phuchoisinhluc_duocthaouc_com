// wrangler gọi tệp này trước mỗi lần deploy (mục "build" trong wrangler.json).
// Chỉ làm việc trong Cloudflare Workers Builds trên nhánh main: tạo D1 nếu chưa có, rồi chạy migration mới.
import { spawnSync } from "node:child_process";

const wrangler = (args) => spawnSync("npx", ["wrangler", ...args], { stdio: "inherit" }).status === 0;

if (process.env.WORKERS_CI && process.env.WORKERS_CI_BRANCH === "main") {
  const ready = wrangler(["d1", "info", "DB"]) || wrangler(["d1", "create", "phuchoisinhluc", "--location", "apac"]);
  if (!ready || !wrangler(["d1", "migrations", "apply", "DB", "--remote"])) process.exit(1);
}
