import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repository = resolve(dirname(fileURLToPath(import.meta.url)));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
const contains = (parent, candidate) => candidate === parent || candidate.startsWith(`${parent}${sep}`);

if (contains(repository, output) || contains(output, repository)) {
  throw new Error("MAKEFUN_OUTPUT_DIR must be separate from the repository.");
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(join(repository, "game"), join(output, "game"), { recursive: true });
cpSync(join(repository, "screenshots"), join(output, "screenshots"), { recursive: true });

writeFileSync(
  join(output, "dossier.json"),
  buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
