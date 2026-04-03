import "dotenv/config";
import { InMemoryNewsRepository } from "@/lib/repository";
import { runPipeline } from "@/lib/pipeline/pipeline";
import { SupabaseNewsRepository } from "@/lib/supabase/repository";
import { getEnv } from "@/lib/config";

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
