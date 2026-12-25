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

test("saves the image as binary data and rewrites its source", async () => {
  const html = await fs.readFile(fixture("courses.html"), "utf8");
  const image = await fs.readFile(fixture("nodejs.png"));
  const expected = await fs.readFile(fixture("expected.html"), "utf8");
  nock(origin)
    .get("/courses")
    .reply(200, html)
    .get("/assets/professions/nodejs.png")
    .reply(200, image);

  const result = await pageLoader(url, outputDir);
  const page = await fs.readFile(result, "utf8");
  expect(load(page).html()).toBe(load(expected).html());
  const imagePath = path.join(
    outputDir,
    "ru-hexlet-io-courses_files",
    "ru-hexlet-io-assets-professions-nodejs.png",
  );
  expect(await fs.readFile(imagePath)).toEqual(image);
});
