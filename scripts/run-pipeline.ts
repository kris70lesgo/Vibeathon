import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { InMemoryNewsRepository } from "@/lib/repository";
import { runPipeline } from "@/lib/pipeline/pipeline";
import { SupabaseNewsRepository } from "@/lib/supabase/repository";
import { getEnv } from "@/lib/config";

loadEnvironment();

async function main() {
  const env = getEnv();
  const repository =
    env.supabaseUrl && env.supabaseServiceRoleKey
      ? new SupabaseNewsRepository()
      : new InMemoryNewsRepository();

  const result = await runPipeline({
    repository,
    now: () => new Date()
  });

  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

function loadEnvironment() {
  const cwd = process.cwd();
  const candidates = [".env.local", ".env"].map((file) => path.join(cwd, file));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      dotenv.config({ path: candidate, override: false });
    }
  }
}
