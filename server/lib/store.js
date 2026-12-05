import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

/**
 * A tiny JSON-file collection. Writes are serialised through a promise chain and
 * land atomically (write to a temp file, then rename), so concurrent requests can't
 * interleave or leave a half-written file behind.
 */
export function createJsonCollection(file) {
  let queue = Promise.resolve();

  async function readAll() {
    try {
      const data = JSON.parse(await readFile(file, 'utf8'));
      return Array.isArray(data) ? data : [];
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  }

  function update(mutate) {
    const run = queue.then(async () => {
      const items = await readAll();
      const result = await mutate(items);
      await mkdir(dirname(file), { recursive: true });
      const temp = join(dirname(file), `.${process.pid}.${Date.now()}.tmp`);
      await writeFile(temp, JSON.stringify(items, null, 2));
      await rename(temp, file);
      return result;
    });
    // Keep the chain alive even if this write fails.
    queue = run.catch(() => {});
    return run;
  }

  return {
    readAll,
    async find(predicate) {
      return (await readAll()).find(predicate);
    },
    insert(item, { isDuplicate } = {}) {
      return update((items) => {
        if (isDuplicate && items.some(isDuplicate)) return false;
        items.push(item);
        return true;
      });
    },
  };
}
