import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeAll, beforeEach, afterAll, expect, test } from "vitest";
import nock from "nock";
import pageLoader from "../src/index.js";

const origin = "https://ru.hexlet.io";
const url = `${origin}/courses`;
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
