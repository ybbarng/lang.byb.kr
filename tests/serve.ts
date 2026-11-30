/**
 * 통합 시험용 정적 서버. 빌드 결과(out/)를 운영 nginx(ops/nginx.conf)처럼 내준다:
 * `try_files $uri $uri.html $uri/index.html` 순서로 찾고, 없으면 404.
 * Node가 타입을 지우고 바로 돌린다: `node tests/serve.ts [포트]`
 */
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../out");
const PORT = Number(process.argv[2] ?? 4173);
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

const isFile = (path: string) => {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
};

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  for (const candidate of [path, `${path}.html`, join(path, "index.html")]) {
    const file = join(ROOT, candidate);
    if (file.startsWith(ROOT) && isFile(file)) {
      res.writeHead(200, {
        "content-type": TYPES[extname(file)] ?? "application/octet-stream",
      });
      createReadStream(file).pipe(res);
      return;
    }
  }
  res.writeHead(404, { "content-type": "text/plain" }).end("not found");
}).listen(PORT, () => console.log(`out/ → http://localhost:${PORT}`));
