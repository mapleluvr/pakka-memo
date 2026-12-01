import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run via npm run smoke:package');
const consumer = mkdtempSync(join(tmpdir(), 'pakka-memo-installed-'));
const evidence = join(root, 'docs/.temp', 'installed-' + Date.now());
mkdirSync(evidence, { recursive: true });
const env = Object.fromEntries(['PATH', 'PATHEXT', 'SystemRoot', 'WINDIR', 'COMSPEC', 'TEMP', 'TMP'].flatMap(key => process.env[key] ? [[key, process.env[key]]] : []));
Object.assign(env, { HOME: consumer, USERPROFILE: consumer, PI_CODING_AGENT_DIR: join(consumer, 'empty-agent'), PI_OFFLINE: '1', DO_NOT_TRACK: '1', NO_COLOR: '1' });
const commands = [];
function run(name, args, cwd = consumer) {
  const result = spawnSync(process.execPath, args, { cwd, env, encoding: 'utf8', timeout: 600000, maxBuffer: 8 * 1024 * 1024 });
  writeFileSync(join(evidence, name + '.log'), (result.stdout ?? '') + (result.stderr ?? ''));
  commands.push({ name, status: result.status, error: result.error?.message });
  writeFileSync(join(evidence, 'result.json'), JSON.stringify({ consumer, commands }, null, 2));
  if (result.status !== 0 || result.error) throw new Error(name + ' failed: ' + evidence);
  return result.stdout;
}
const packed = JSON.parse(run('pack', [npm, 'pack', '--json', '--ignore-scripts', '--pack-destination', consumer], root))[0];
const dependencies = { '@pakka/memo': 'file:./' + packed.filename };
const manifest = () => writeFileSync(join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module', dependencies }, null, 2));
manifest();
run('install-headless', [npm, 'install', '--ignore-scripts', '--omit=optional', '--no-audit', '--no-fund']);
copyFileSync(join(root, 'consumer/consumer-memo.mjs'), join(consumer, 'consumer.mjs'));
run('headless-contract', ['consumer.mjs', consumer]);
for (const step of ['first', 'reopen']) run('headless-' + step, [join(consumer, 'node_modules/@pakka/memo/examples/headless.mjs'), join(consumer, 'example.sqlite')]);
for (const item of JSON.parse(readFileSync(join(root, 'vendor/pairing.json'), 'utf8')).packages.filter(item => ['@pakka/agent', '@pakka/mas'].includes(item.name))) {
  copyFileSync(join(root, 'vendor', item.file), join(consumer, item.file));
  dependencies[item.name] = 'file:./' + item.file;
}
manifest();
run('install-runtime', [npm, 'install', '--ignore-scripts', '--no-audit', '--no-fund']);
copyFileSync(join(root, 'consumer/consumer-patchouli.mjs'), join(consumer, 'patchouli.mjs'));
run('patchouli-contract', ['patchouli.mjs', consumer]);
const sha256 = createHash('sha256').update(readFileSync(join(consumer, packed.filename))).digest('hex');
writeFileSync(join(evidence, 'result.json'), JSON.stringify({ status: 'passed', consumer, commands, archive: packed.filename, sha256 }, null, 2));
console.log(JSON.stringify({ status: 'passed', consumer, evidence, sha256 }));
