import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const files = new Files({ adapter: neon({ bucket: "uploads" }) });
const key = `test/hello-${Date.now()}.txt`;
const body = `Hello from Neon Object Storage — zmathplus test ${new Date().toISOString()}`;

await files.upload(key, body, { contentType: "text/plain" });
console.log("uploaded:", key);

const list = await files.list({ prefix: "test/" });
console.log("list result:", JSON.stringify(list, null, 2));

const file = await files.download(key);
console.log("downloaded contents:", await file.text());

const url = await files.url(key, { expiresIn: 60 });
console.log("presigned url host+path:", url.split("?")[0]);
