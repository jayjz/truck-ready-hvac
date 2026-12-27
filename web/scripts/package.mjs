import { createHash } from "node:crypto";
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
// One-file offline edition. Inline only the built local entry and pin its bytes in CSP.
const index = readFileSync("dist/index.html", "utf8");
function bundled(path) {
	assert.match(path, /^\/assets\/[\w.-]+$/);
	return readFileSync(`dist${path}`, "utf8").replaceAll("\r\n", "\n");
}
const js = bundled(index.match(/<script[^>]+src="([^"]+\.js)"/)[1]);
const css = bundled(index.match(/<link[^>]+href="([^"]+\.css)"/)[1]);
assert.doesNotMatch(js, /<\/script/i);
assert.doesNotMatch(css, /<\/style/i);
const hash = createHash("sha256").update(js).digest("base64");
const portable = index
	.replace("script-src 'self'", `script-src 'sha256-${hash}'`)
	.replace("worker-src 'self' blob:", "worker-src blob:")
	.replace("default-src 'self'", "default-src 'none'")
	.replace("img-src 'self' data:", "img-src data:")
	.replace(/<link rel="icon"[^>]+>/, "")
	.replace(/<link rel="stylesheet"[^>]+>/, () => `<style>${css}</style>`)
	.replace(
		/<script type="module"[^>]+><\/script>/,
		() => `<script type="module">${js}</script>`,
	)
	.replace(
		/<\/body>\s*<\/html>\s*$/,
		() =>
			"<pre hidden>" +
			notices.join("\n\n").replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
			"</pre></body></html>",
	);
writeFileSync("dist/Truck-Ready.html", portable);
