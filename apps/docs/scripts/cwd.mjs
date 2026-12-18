import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";

const r = spawnSync(process.argv.slice(2).join(" "), { cwd: realpathSync.native(process.cwd()), stdio: "inherit", shell: true });
process.exit(r.status ?? 1);
