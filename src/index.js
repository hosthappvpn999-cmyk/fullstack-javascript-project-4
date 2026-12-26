import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import axios from "axios";
import axiosDebug from "axios-debug-log";
import debug from "debug";
import Listr from "listr";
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

function saveResources(page, output, directory, renderer) {
  const { resources } = page;
  if (resources.size === 0) return Promise.resolve();

  const tasks = Array.from(resources, ([url, path]) => ({
    title: url,
    task: () => {
      const filepath = resolve(output, path);
      if (url === page.url) return writeFile(filepath, page.content);
      return download(url, "arraybuffer").then(({ data }) => writeFile(filepath, data));
    },
  }));
  const list = new Listr(tasks, { concurrent: true, renderer, nonTTYRenderer: "silent" });
  return mkdir(resolve(output, directory), { recursive: true }).then(() => list.run());
}

function savePage(address, output, renderer) {
  const url = new URL(address);
  const name = getName(url);
  const filepath = resolve(output, `${name}.html`);
  const directory = `${name}_files`;
  let page;

  return download(url.href, "text")
    .then(({ data }) => {
      const { html, resources } = localize(data, url, directory);
      log("Found %d local resources", resources.size);
      page = { url: url.href, content: data, resources };
      return writeFile(filepath, html);
    })
    .then(() => saveResources(page, output, directory, renderer))
    .then(() => {
      log("Saved page to %s", filepath);
      return filepath;
    });
}

export default function pageLoader(address, output = process.cwd(), renderer = "silent") {
  return Promise.resolve().then(() => savePage(address, output, renderer));
}
