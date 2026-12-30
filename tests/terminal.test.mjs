// Plays the reference solution of every terminal mission against the simulator.
import assert from 'node:assert/strict';
import test from 'node:test';
import { load, reps } from './helpers.mjs';

const files = ['util', 'shell', 'http', 'docker', 'git', 'goals'].map(f => `sim/${f}`);
const { Sim } = load(files, 'Sim');

function start(rep) {
  const sim = new Sim(structuredClone(rep.setup || {}));
  for (const line of rep.pre || []) sim.run(line);
  sim.hist = [];
  sim.ok = [];
  sim.outs = [];
  return sim;
}

for (const { id, rep } of reps().filter(r => r.rep.k === 'term')) {
  test(`${id} ${rep.t}`, () => {
    const fresh = start(rep);
    const early = rep.goals.filter(g => fresh.check(g)).map(g => g.t);
    assert.deepEqual(early, [], 'objectives already met before typing anything');

    const sim = start(rep);
    const met = new Set();
    for (const line of rep.sol) {
      sim.run(line);
      rep.goals.forEach((g, i) => sim.check(g) && met.add(i));
    }
    const missed = rep.goals.filter((_, i) => !met.has(i)).map(g => g.t);
    assert.deepEqual(missed, [], 'the reference solution leaves objectives open');
  });
}

test('git merge writes real conflict markers and blocks the commit until they are gone', () => {
  const sim = new Sim({
    cwd: '~/repo',
    git: {
      commits: [
        { m: 'base', fs: { 'a.txt': 'one\n' } },
        { branch: 'feature', m: 'theirs', fs: { 'a.txt': 'two\n' } },
        { branch: 'main', m: 'ours', fs: { 'a.txt': 'three\n' } },
      ],
      at: 'main',
    },
  });
  assert.match(sim.run('git merge feature'), /CONFLICT/);
  assert.match(sim.run('cat a.txt'), /<<<<<<< HEAD\nthree\n=======\ntwo\n>>>>>>> feature/);
  sim.run('git add a.txt');
  assert.match(sim.run('git commit -m done'), /unmerged files/);
  sim.run('echo two > a.txt');
  sim.run('git add a.txt');
  assert.match(sim.run('git commit -m done'), /done/);
});

test('docker reuses cached layers until something above them changes', () => {
  const sim = new Sim({
    cwd: '~/app',
    fs: {
      '~/app/app.py': 'x',
      '~/app/requirements.txt': 'fastapi\n',
      '~/app/Dockerfile':
        'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\n',
    },
  });
  sim.run('docker build -t app .');
  sim.run('echo y >> app.py');
  assert.match(sim.run('docker build -t app .'), /CACHED.*RUN pip install/);
  sim.run('echo httpx >> requirements.txt');
  assert.doesNotMatch(sim.run('docker build -t app .'), /CACHED.*RUN pip install/);
});
