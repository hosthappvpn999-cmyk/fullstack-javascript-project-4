import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import axios from "axios";

export default function pageLoader(address, output = process.cwd()) {
  const url = new URL(address);
  const name = `${url.host}${url.pathname}`.replace(/\/$/, "").replace(/[^a-z0-9]/gi, "-");
  const filepath = resolve(output, `${name}.html`);

  return axios
    .get(url.href, { responseType: "text" })
    .then(({ data }) => writeFile(filepath, data))
    .then(() => filepath);
}
