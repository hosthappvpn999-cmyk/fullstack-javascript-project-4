import { extname, join } from "node:path";
import { load } from "cheerio";

const attributes = { img: "src", link: "href", script: "src" };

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
  $("img, link, script").each((_, element) => {
    const attribute = attributes[element.name];
    const source = $(element).attr(attribute);
    if (!source || !URL.canParse(source, baseUrl)) return;
    const url = new URL(source, baseUrl);
    if (!["http:", "https:"].includes(url.protocol) || url.host !== baseUrl.host) return;

    const filepath = join(directory, getResourceName(url));
    resources.set(url.href.split("#")[0], filepath);
    $(element).attr(attribute, filepath);
  });
  return { html: resources.size ? $.html() : html, resources };
}
