import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
export const read = path => fs.readFileSync(new URL(path, root), 'utf8');
export const dojo = JSON.parse(read('web/dojo.json'));

/** Every lesson rep and incident step as { id, lang, rep }. */
export function reps() {
  return dojo.tracks.flatMap(track => {
    const groups = track.lessons.map(l => [l.id, l.reps]);
    groups.push([`${track.id}-boss`, track.boss.steps]);
    return groups.flatMap(([id, items]) =>
      items.map((rep, i) => ({ id: `${id}#${i}`, lang: rep.lang || track.lang, rep })),
    );
  });
}

/** Load source files into one fresh scope, the way the build joins them, and return some of their names. */
export function load(files, names, globals = {}) {
  const context = vm.createContext({ console, URL, setTimeout, clearTimeout, ...globals });
  const source = files.map(f => read(`src/dojo/${f}.js`)).join('\n');
  return vm.runInContext(`(() => {${source}\nreturn {${names}}})()`, context);
}
