import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { posix } from "node:path";
const sha = (data) => createHash("sha256").update(data).digest("hex");
const files = readdirSync("dist", { recursive: true })
	.map((p) => p.replaceAll("\\", "/"))
	.filter((p) => statSync(posix.join("dist", p)).isFile())
	.sort();
const manifest = files
	.map((p) => `${sha(readFileSync(posix.join("dist", p)))}  ${p}\n`)
	.join("");
console.log(manifest);
console.log(`dist manifest SHA256 ${sha(manifest)}`);
