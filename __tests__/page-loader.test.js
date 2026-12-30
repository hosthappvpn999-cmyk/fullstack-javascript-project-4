import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeAll, beforeEach, afterAll, expect, test } from "vitest";
import nock from "nock";
import { load } from "cheerio";
import pageLoader from "../src/index.js";

const origin = "https://ru.hexlet.io";
const url = `${origin}/courses`;
const fixture = (name) => path.resolve(import.meta.dirname, "../__fixtures__", name);
let outputDir;

beforeAll(() => {
  nock.disableNetConnect();
});

beforeEach(async () => {
  outputDir = await fs.mkdtemp(path.join(os.tmpdir(), "page-loader-"));
});

afterEach(async () => {
  nock.cleanAll();
  await fs.rm(outputDir, { recursive: true, force: true });
});

afterAll(() => {
  nock.enableNetConnect();
});

test("downloads a page and returns its absolute path", async () => {
  const html = "<html><head></head><body><h1>Курсы</h1></body></html>";
  nock(origin).get("/courses").reply(200, html);
  const result = await pageLoader(url, outputDir);
  expect(result).toBe(path.join(outputDir, "ru-hexlet-io-courses.html"));
  expect(await fs.readFile(result, "utf8")).toBe(html);
});

test("handles relative images without extensions and leaves external images intact", async () => {
  const html = '<img src="logo"><img src="https://cdn.example.org/banner.jpg"><img src="">';
  nock(origin).get("/courses").reply(200, html).get("/logo").reply(200, "image");
  const result = await pageLoader(url, outputDir);
  const $ = load(await fs.readFile(result, "utf8"));
  expect($("img").eq(0).attr("src")).toBe("ru-hexlet-io-courses_files/ru-hexlet-io-logo.html");
  expect($("img").eq(1).attr("src")).toBe("https://cdn.example.org/banner.jpg");
  expect($("img").eq(2).attr("src")).toBe("");
});

test("downloads local images, styles, scripts and canonical links", async () => {
  const html = await fs.readFile(fixture("courses.html"), "utf8");
  const image = await fs.readFile(fixture("nodejs.png"));
  const expected = await fs.readFile(fixture("expected.html"), "utf8");
  const styles = "h3 { color: green; }";
  const script = 'console.log("Hexlet");';
  nock(origin)
    .get("/courses")
    .reply(200, html)
    .get("/assets/professions/nodejs.png")
    .reply(200, image)
    .get("/assets/application.css")
    .reply(200, styles)
    .get("/packs/js/runtime.js")
    .reply(200, script);

  const result = await pageLoader(url, outputDir);
  const page = await fs.readFile(result, "utf8");
  expect(load(page).html()).toBe(load(expected).html());
  const asset = (name) =>
    path.join(outputDir, "ru-hexlet-io-courses_files", `ru-hexlet-io-${name}`);
  expect(await fs.readFile(asset("assets-professions-nodejs.png"))).toEqual(image);
  expect(await fs.readFile(asset("assets-application.css"), "utf8")).toBe(styles);
  expect(await fs.readFile(asset("packs-js-runtime.js"), "utf8")).toBe(script);
  expect(await fs.readFile(asset("courses.html"), "utf8")).toBe(html);
});

test.each([201, 404, 500])("rejects HTTP %i for the page", async (status) => {
  nock(origin).get("/courses").reply(status);
  await expect(pageLoader(url, outputDir)).rejects.toThrow(`${url}: HTTP ${status}`);
});

test.each([404, 500])("reports the resource URL on HTTP %i", async (status) => {
  nock(origin).get("/courses").reply(200, '<img src="/logo.png">').get("/logo.png").reply(status);
  await expect(pageLoader(url, outputDir)).rejects.toThrow(`${origin}/logo.png: HTTP ${status}`);
});

test("reports the resource URL on a network failure", async () => {
  nock(origin)
    .get("/courses")
    .reply(200, '<img src="/logo.png">')
    .get("/logo.png")
    .replyWithError("Connection reset");
  await expect(pageLoader(url, outputDir)).rejects.toThrow(`${origin}/logo.png: Connection reset`);
});

test("rejects a missing output directory", async () => {
  nock(origin).get("/courses").reply(200, "<p>Page</p>");
  await expect(pageLoader(url, path.join(outputDir, "missing"))).rejects.toMatchObject({
    code: "ENOENT",
  });
});
