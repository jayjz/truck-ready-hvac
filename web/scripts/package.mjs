import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8"));
const notices = [];
for (const [path, entry] of Object.entries(packages)) {
	if (!path) continue;
	assert.match(entry.integrity, /^sha512-/);
	assert.equal(new URL(entry.resolved).origin, "https://registry.npmjs.org");
	// PDF.js optional native canvas binaries are Node-only, never in the browser build.
	if (
		entry.dev ||
		(entry.optional && path.startsWith("node_modules/@napi-rs/canvas"))
	)
		continue;
	assert.match(path, /^node_modules\/(?:@\w[\w.-]*\/)?\w[\w.-]*$/);
	const license = readFileSync(`${path}/LICENSE`, "utf8");
	notices.push(`${path.slice(13)} ${entry.version}\n${license}`);
}
writeFileSync("dist/THIRD-PARTY.txt", notices.join("\n\n"));
console.log(
	`Checked ${Object.keys(packages).length - 1} lock entries and bundled ${notices.length} license notices.`,
);
