import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('shops', (table) => {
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
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('shops');
}
