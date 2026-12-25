import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import axios from "axios";
import axiosDebug from "axios-debug-log";
import debug from "debug";
import localize, { getName } from "./resources.js";

const log = debug("page-loader");
const client = axios.create({ validateStatus: (status) => status === 200, maxRedirects: 0 });
axiosDebug.addLogger(client, debug("axios"));

function download(url, responseType) {
  log("Downloading %s", url);
  return client.get(url, { responseType }).catch((error) => {
    const reason = error.response ? `HTTP ${error.response.status}` : error.message;
    throw new Error(`${url}: ${reason}`, { cause: error });
  });
}

function saveResource(url, filepath) {
  return download(url, "arraybuffer").then(({ data }) => writeFile(filepath, data));
}

function saveResources(resources, output, directory, page) {
  if (resources.size === 0) return Promise.resolve();

  return mkdir(resolve(output, directory)).then(() => {
    const tasks = Array.from(resources, ([url, path]) => {
      const filepath = resolve(output, path);
      return url === page.url ? writeFile(filepath, page.content) : saveResource(url, filepath);
    });
    return Promise.all(tasks);
  });
}

function savePage(address, output) {
  const url = new URL(address);
  const name = getName(url);
  const filepath = resolve(output, `${name}.html`);
  const directory = `${name}_files`;

  return download(url.href, "text")
    .then(({ data }) => {
      const { html, resources } = localize(data, url, directory);
      log("Found %d local resources", resources.size);
      const page = { url: url.href, content: data };
      return Promise.all([
        writeFile(filepath, html),
        saveResources(resources, output, directory, page),
      ]);
    })
    .then(() => {
      log("Saved page to %s", filepath);
      return filepath;
    });
}

export default function pageLoader(address, output = process.cwd()) {
  return Promise.resolve().then(() => savePage(address, output));
}
