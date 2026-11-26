import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, symlink, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import webpack from 'webpack';

const root = fileURLToPath(new URL('..', import.meta.url));
const fixture = await mkdtemp(path.join(tmpdir(), 'ys-ui-consumer-'));
const run = (command, args, cwd = fixture) => {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw Object.assign(new Error(`${command} exited with ${result.status ?? result.signal}`), { stdout: result.stdout, stderr: result.stderr });
  }
  return result.stdout;
};

try {
  const [pack] = JSON.parse(run('npm', ['pack', '--ignore-scripts', '--json', '--cache', '/tmp/ys-ui-npm-cache', '--pack-destination', fixture], root));
  assert(pack.files.some((file) => file.path === 'dist/reset.css'));
  assert(pack.files.some((file) => file.path === 'dist/types-cjs/package.json'));
  assert(!pack.files.some((file) => /^(src|tests|playground|node_modules)\//.test(file.path)));
  await writeFile(path.join(fixture, 'package.json'), JSON.stringify({ name: 'ys-ui-test-consumer', private: true, type: 'module' }));
  run('npm', ['install', path.join(fixture, pack.filename), '--ignore-scripts', '--legacy-peer-deps', '--offline', '--no-audit', '--no-fund', '--cache', '/tmp/ys-ui-npm-cache']);
  for (const peer of ['react', 'react-dom', 'antd', '@types']) {
    await symlink(path.join(root, 'node_modules', peer), path.join(fixture, 'node_modules', peer), 'dir');
  }

  const assertions = `
    const assert = require('node:assert/strict');
    const React = require('react');
    const antd = require('antd');
    const { renderToString } = require('react-dom/server');
    for (const [key, value] of Object.entries(ui)) {
      if (['useYSApp', 'ysTheme'].includes(key)) continue;
      assert(key.startsWith('YS'), 'Component without YS prefix: ' + key);
      if (key !== 'YSProvider') assert.equal(value, antd[key.slice(2)], 'Alias lost its original API: ' + key);
    }
    assert.equal(ui.YSForm.useForm, antd.Form.useForm);
    const html = renderToString(React.createElement(ui.YSProvider, null, React.createElement(ui.YSButton, { type: 'primary' }, 'Installed successfully')));
    assert(html.includes('Installed successfully'));
    assert(html.includes('ant-btn-primary'));
    console.log('Package runtime passed');
  `;
  await writeFile(path.join(fixture, 'runtime.cjs'), `const ui = require('ys-ui-core');\n${assertions}`);
  await writeFile(path.join(fixture, 'runtime.mjs'), `import * as ui from 'ys-ui-core';\nimport { createRequire } from 'node:module';\nconst require = createRequire(import.meta.url);\n${assertions}`);
  process.stdout.write(run(process.execPath, ['runtime.cjs']));
  process.stdout.write(run(process.execPath, ['runtime.mjs']));

  const consumerTypes = `
    import { YSButton, YSForm, YSInput, YSTable, YSProvider, type YSTableProps, type YSButtonProps, type YSInputRef } from 'ys-ui-core';
    import { createRef } from 'react';
    interface Member { id: number; name: string }
    const props: YSTableProps<Member> = {
      rowKey: 'id', dataSource: [{ id: 1, name: 'Alex' }],
      columns: [{ title: 'Name', render: (_value, record) => record.name.toUpperCase() }],
    };
    const TypedTable = YSTable<Member>;
    const inputRef = createRef<YSInputRef>();
    const primary: YSButtonProps = { type: 'primary' };
    const password = YSInput.Password;
    const formHook = YSForm.useForm<Member>;
    // @ts-expect-error Unknown button variants must be rejected.
    const wrongButton: YSButtonProps = { type: 'unknown' };
    // @ts-expect-error Generic row types must be preserved.
    const wrongRows: YSTableProps<Member> = { dataSource: [{ id: 'wrong' }] };
  `;
  await writeFile(path.join(fixture, 'consumer.mts'), consumerTypes);
  await writeFile(path.join(fixture, 'consumer.cts'), consumerTypes);
  run(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '--strict', '--skipLibCheck', '--module', 'NodeNext', '--moduleResolution', 'NodeNext', '--target', 'ES2020', 'consumer.mts', 'consumer.cts']);
  console.log('ESM and CommonJS consumer type checks passed');

  await writeFile(path.join(fixture, 'entry.js'), "export { YSButton } from 'ys-ui-core';\n");
  await mkdir(path.join(fixture, 'bundle'));
  await new Promise((resolve, reject) => {
    const compiler = webpack({
      mode: 'production', context: fixture, entry: './entry.js',
      output: { path: path.join(fixture, 'bundle'), filename: 'index.cjs', library: { type: 'commonjs2' } },
      externals: [/^(react|react-dom|antd)(\/|$)/], externalsType: 'commonjs',
    });
    compiler.run((error, stats) => compiler.close((closeError) => {
      if (error || closeError || stats?.hasErrors()) reject(error || closeError || new Error(stats.toString({ all: false, errors: true })));
      else resolve();
    }));
  });
  const bundle = await readFile(path.join(fixture, 'bundle/index.cjs'), 'utf8');
  assert(!bundle.includes('#5b4de0'), 'Unused provider theme was not tree shaken');
  assert(bundle.length < 8000, 'Peer dependencies appear to be bundled');
  console.log(`Consumer Webpack build passed (${bundle.length} bytes; unused provider removed)`);
} catch (error) {
  if (error.stdout) process.stderr.write(String(error.stdout));
  if (error.stderr) process.stderr.write(String(error.stderr));
  throw error;
} finally {
  await rm(fixture, { recursive: true, force: true });
}
