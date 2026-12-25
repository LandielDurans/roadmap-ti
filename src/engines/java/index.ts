import { type CodeRunner, unavailable } from "@/application/practice/runner";

export function createRunner(): CodeRunner {
  return { run: async () => unavailable("Motor ainda não implementado.") };
}
