import { fileURLToPath } from 'node:url';
import {
  open,
} from 'node:fs/promises';
import { JSONParseStream } from "json-web-streams";

const filePath = process.argv[2] ?? fileURLToPath(new URL('../citylots.json', import.meta.url));

const byStreet = new Map();

const file = await open(filePath);
const stream = file.readableWebStream({ autoClose: true })
	.pipeThrough(new TextDecoderStream())
	.pipeThrough(new JSONParseStream(["$.features.*.properties.STREET"]));

for await (const { value } of stream) {
  if (typeof value === 'string') {
    byStreet.set(value, (byStreet.get(value) ?? 0) + 1);
  }
}

console.log([...byStreet].sort((a, b) => b[1] - a[1]).slice(0, 10));
