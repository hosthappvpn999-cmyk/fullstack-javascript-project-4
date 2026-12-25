import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import axios from "axios";
import localize, { getName } from "./resources.js";

function saveResource(url, filepath) {
  return axios
    .get(url, { responseType: "arraybuffer" })
    .then(({ data }) => writeFile(filepath, data));
}

function saveResources(resources, output, directory) {
  if (resources.size === 0) return Promise.resolve();

  return mkdir(resolve(output, directory)).then(() => {
    const tasks = Array.from(resources, ([url, path]) => saveResource(url, resolve(output, path)));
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
    .then(({ data }) => localize(data, url, directory))
    .then(({ html, resources }) =>
      Promise.all([writeFile(filepath, html), saveResources(resources, output, directory)]),
    )
    .then(() => filepath);
}
