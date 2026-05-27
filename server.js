const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = process.env.PORT || 3000;
const host = process.env.HOST || (process.env.RAILWAY_ENVIRONMENT ? "0.0.0.0" : "127.0.0.1");

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function safePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const filePath = cleanPath === "/" ? "/index.html" : cleanPath;
  const resolved = path.join(root, filePath);
  const relative = path.relative(root, resolved);
  return relative && !relative.startsWith("..") && !path.isAbsolute(relative) ? resolved : path.join(root, "404.html");
}

const server = http.createServer((request, response) => {
  let filePath = safePath(request.url);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(root, "404.html");
    response.statusCode = 404;
  }

  const ext = path.extname(filePath);
  response.setHeader("Content-Type", types[ext] || "text/plain; charset=utf-8");
  fs.createReadStream(filePath).pipe(response);
});

server.listen(port, host, () => {
  console.log(`Atlas Capital running on http://${host}:${port}`);
});
