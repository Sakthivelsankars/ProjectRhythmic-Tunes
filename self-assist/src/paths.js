import os from 'node:os';
import path from 'node:path';

export function resolveDataDir({ cwd = process.cwd(), dirFlag } = {}) {
  if (dirFlag) return path.resolve(cwd, dirFlag);
  if (process.env.SELF_ASSIST_DIR) return path.resolve(cwd, process.env.SELF_ASSIST_DIR);
  return path.join(os.homedir(), '.self-assist');
}

