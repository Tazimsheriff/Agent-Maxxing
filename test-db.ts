import { executeSafeQuery } from './lib/db/index';

async function main() {
  try {
    const res = await executeSafeQuery('SELECT 1');
    console.log('DB SUCCESS:', res);
  } catch (err: any) {
    console.error('DB ERROR:', err);
  }
}

main();
