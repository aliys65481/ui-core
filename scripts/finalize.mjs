import { copyFile, cp, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
await copyFile(require.resolve('antd/dist/reset.css'), new URL('../dist/reset.css', import.meta.url));
// NodeNext needs declarations whose module kind matches each runtime entry.
await cp(new URL('../dist/types', import.meta.url), new URL('../dist/types-cjs', import.meta.url), { recursive: true });
await writeFile(new URL('../dist/types-cjs/package.json', import.meta.url), '{"type":"commonjs"}\n');
