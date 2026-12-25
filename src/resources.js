import { extname, join } from "node:path";
import { load } from "cheerio";

export const getName = (url) =>
  `${url.host}${url.pathname}`.replace(/\/$/, "").replace(/[^a-z0-9]/gi, "-");

function getResourceName(url) {
  const extension = extname(url.pathname);
  const name = getName(url);
  return extension ? `${name.slice(0, -extension.length)}${extension}` : `${name}.html`;
}

export default function localize(html, baseUrl, directory) {
  const $ = load(html);
  const resources = new Map();
  $("img[src]").each((_, element) => {
    const source = $(element).attr("src");
    if (!source) return;
    const url = new URL(source, baseUrl);
    if (url.origin !== baseUrl.origin) return;

    const filepath = join(directory, getResourceName(url));
    resources.set(url.href, filepath);
    $(element).attr("src", filepath);
  });
  return { html: resources.size ? $.html() : html, resources };
}
