import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
const root = fileURLToPath(new URL("../", import.meta.url));
try {
  loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
if (!projectId || !dataset)
  throw new Error(
    "Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET in the root .env or deployment environment.",
  );
for (const [name, value] of Object.entries({
  SANITY_STUDIO_PROJECT_ID: projectId,
  SANITY_STUDIO_DATASET: dataset,
})) {
  if (process.env[name] && process.env[name] !== value)
    throw new Error(`${name} conflicts with the website configuration.`);
  process.env[name] = value;
}
const child = spawn(
  process.execPath,
  [
    fileURLToPath(
      new URL("../studio/node_modules/sanity/bin/sanity", import.meta.url),
    ),
    ...process.argv.slice(2),
  ],
  {
    cwd: root + "studio",
    env: process.env,
    stdio: "inherit",
    windowsHide: true,
  },
);
child.on("exit", (code) => process.exit(code ?? 1));
child.on("error", (error) => {
  console.error(error.message);
  process.exit(1);
});
