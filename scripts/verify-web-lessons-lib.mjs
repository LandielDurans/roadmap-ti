// Exercícios escritos no manual dos autores, para que os exemplos não envelheçam sem ninguém ver.
import fs from "node:fs";
import path from "node:path";

const MANUAL = path.join(import.meta.dirname, "../docs/motores/web-python-sql.md");

/** Blocos ```js exercicio do manual, já como objetos. O arquivo é do próprio repositório. */
export async function manualExercises() {
  const blocks = fs.readFileSync(MANUAL, "utf8").matchAll(/^```js exercicio\n([\s\S]*?)^```$/gm);
  return Promise.all(
    [...blocks].map(async ([, body]) => {
      const url = `data:text/javascript,${encodeURIComponent(`export default ${body}`)}`;
      return (await import(/* @vite-ignore */ url)).default;
    }),
  );
}
