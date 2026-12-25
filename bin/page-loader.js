#!/usr/bin/env node

import { parseArgs } from "node:util";
import packageInfo from "../package.json" with { type: "json" };
import pageLoader from "../src/index.js";

const fileErrors = {
  ENOENT: "Directory does not exist",
  EACCES: "Permission denied",
  EPERM: "Operation not permitted",
  ENOTDIR: "Expected a directory",
  EISDIR: "Expected a file",
  ENOSPC: "No space left on device",
  EROFS: "Read-only file system",
  EEXIST: "File already exists",
};

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    help: { type: "boolean", short: "h" },
    version: { type: "boolean", short: "V" },
    output: { type: "string", short: "o", default: process.cwd() },
  },
});

if (values.help) {
  console.log(`Usage: page-loader [options] <url>

Downloads a web page for offline use.

Options:
  -V, --version       output the version number
  -o, --output [dir]  output dir (default: "${process.cwd()}")
  -h, --help          display help for command`);
} else if (values.version) {
  console.log(packageInfo.version);
} else if (positionals.length === 1) {
  pageLoader(positionals[0], values.output)
    .then((filepath) => console.log(filepath))
    .catch((error) => {
      const message = error.path && fileErrors[error.code];
      console.error(message ? `${message}: ${error.path}` : error.message);
      process.exitCode = 1;
    });
} else {
  console.error("Usage: page-loader [options] <url>");
  process.exitCode = 1;
}
