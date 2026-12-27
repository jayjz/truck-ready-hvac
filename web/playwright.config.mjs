import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

if (existsSync(".browsers"))
	process.env.PLAYWRIGHT_BROWSERS_PATH = resolve(".browsers");
export default defineConfig({
	testDir: "tests",
	testMatch: "**/*.spec.mjs",
	timeout: 60000,
	workers: 1,
	use: {
		baseURL: "http://127.0.0.1:4173",
		reducedMotion: "reduce",
		actionTimeout: 4500,
	},
	webServer: {
		command: "npm run preview",
		url: "http://127.0.0.1:4173",
		reuseExistingServer: false,
	},
});
