import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const root = process.cwd();
const outDir = path.join(os.tmpdir(), "jubilation-2k27-tests");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const tscPath = path.join(root, "node_modules", "typescript", "bin", "tsc");
execFileSync(
  process.execPath,
  [
    tscPath,
    "--outDir", outDir,
    "--module", "commonjs",
    "--target", "ES2022",
    "--moduleResolution", "node",
    "--esModuleInterop", "true",
    "--skipLibCheck", "true",
    "--strict", "true",
    "--rootDir", root,
    "--types", "node",
    "tests/email-automation.test.ts",
    "tests/qr-attendance.test.ts",
    "src/lib/email/config.ts",
    "src/lib/email/template.ts",
    "src/lib/email/brevo.ts",
    "src/lib/email/delivery.ts",
    "src/lib/qr/tokens.ts",
    "src/lib/qr/tickets.ts",
    "src/lib/qr/email-template.ts",
    "src/lib/qr/email-delivery.ts",
    "src/config/site.ts",
  ],
  { stdio: "inherit" }
);

const shimPath = path.join(outDir, "register-shim.js");
fs.writeFileSync(
  shimPath,
  `
const Module = require("node:module");
const path = require("node:path");
const origResolve = Module._resolveFilename;
const outSrc = ${JSON.stringify(path.join(outDir, "src"))};
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request === "server-only") return path.join(${JSON.stringify(outDir)}, "noop.js");
  if (request.startsWith("@/")) {
    return origResolve.call(this, path.join(outSrc, request.slice(2)), parent, isMain, options);
  }
  return origResolve.call(this, request, parent, isMain, options);
};
`
);
fs.writeFileSync(path.join(outDir, "noop.js"), "module.exports = {};\n");

try {
  execFileSync(
    process.execPath,
    [
      "-r", shimPath,
      "--test",
      path.join(outDir, "tests", "email-automation.test.js"),
      path.join(outDir, "tests", "qr-attendance.test.js"),
    ],
    {
      stdio: "inherit",
      env: { ...process.env, NODE_PATH: path.join(root, "node_modules") },
    }
  );
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
