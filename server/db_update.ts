import { db } from './src/config/db';

async function run() {
  try {
    const updated = await db('shops')
      .where({ id: 1 })
      .update({
        subdomain: 'shop1.localhost:3000',
      })
      .returning('*');
    console.log('Updated Shop:', JSON.stringify(updated, null, 2));
  } catch (error) {
    console.error('Error updating DB:', error);
  } finally {
    process.exit(0);
  }
}

run();
