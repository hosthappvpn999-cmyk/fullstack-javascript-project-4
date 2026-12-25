import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import axios from "axios";
import axiosDebug from "axios-debug-log";
import debug from "debug";
import localize, { getName } from "./resources.js";

const log = debug("page-loader");
axiosDebug.addLogger(axios, debug("axios"));

function saveResource(url, filepath) {
  log("Downloading %s to %s", url, filepath);
  return axios
    .get(url, { responseType: "arraybuffer" })
    .then(({ data }) => writeFile(filepath, data));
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

export default function pageLoader(address, output = process.cwd()) {
  const url = new URL(address);
  const name = getName(url);
  const filepath = resolve(output, `${name}.html`);
  const directory = `${name}_files`;

  return axios
    .get(url.href, { responseType: "text" })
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
