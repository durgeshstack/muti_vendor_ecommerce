import { db } from './db';

const init = async () => {
  try {
    // 1. Create shops table if not exists
    const hasShopsTable = await db.schema.hasTable('shops');
    if (!hasShopsTable) {
      console.log('Creating shops table...');
      await db.schema.createTable('shops', (table) => {
        table.increments('id').primary();
        table.string('shop_name').notNullable();
        table.string('address').notNullable();
        table.string('phone').notNullable();
        table.string('email').notNullable();
        table.enu('status', ['active', 'inactive']).defaultTo('active').notNullable();
        table.string('logo_small').notNullable();
        table.string('logo_medium').notNullable();
        table.string('logo_large').notNullable();
        table.string('domain').nullable();
        table.string('subdomain').unique().nullable();
        table.timestamps(true, true);
      });
      console.log('shops table created successfully.');
    } else {
      console.log('shops table already exists.');
    }

    // 2. Create users table if not exists
    const hasUsersTable = await db.schema.hasTable('users');
    if (!hasUsersTable) {
      console.log('Creating users table...');
      await db.schema.createTable('users', (table) => {
        table.increments('id').primary();
        table.string('email').unique().notNullable();
        table.string('password').notNullable();
        table.string('name').notNullable();
        table.enu('role', ['super_admin', 'admin', 'staff', 'customer', 'vendor']).defaultTo('customer').notNullable();
        table.integer('shop_id').unsigned().references('id').inTable('shops').onDelete('CASCADE');
        table.timestamps(true, true);
      });
      console.log('users table created successfully.');
    } else {
      console.log('users table already exists.');
    }

    // 3. Seed default super_admin if not exists
    const existingSuperAdmin = await db('users').where({ role: 'super_admin' }).first();
    if (!existingSuperAdmin) {
      console.log('Seeding default super_admin user...');
      await db('users').insert({
        email: 'superadmin@platform.com',
        password: 'superadmin123',
        name: 'Super Admin',
        role: 'super_admin',
        shop_id: null,
      });
      console.log('Default super_admin seeded successfully.');
    } else {
      console.log('Super admin user already exists.');
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    await db.destroy();
  }
};

init();
