import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // 1. Criar tabela temporária com a estrutura corrigida
  await knex.schema.createTable("tables_tmp", (table) => {
    table.increments("id").primary();
    table.integer("table_number").notNullable();

    // timestamps corretos
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  // 2. Copiar os dados da tabela antiga
  await knex.raw(`
    INSERT INTO tables_tmp (id, table_number, created_at, updated_at)
    SELECT id, table_number, created_at, updated_at FROM tables
  `);

  // 3. Dropar a tabela antiga
  await knex.schema.dropTable("tables");

  // 4. Renomear a temporária para o nome original
  await knex.schema.renameTable("tables_tmp", "tables");
}

export async function down(knex: Knex): Promise<void> {
  // rollback simples: recria tabela antiga sem default em created_at/updated_at
  await knex.schema.createTable("tables_old", (table) => {
    table.increments("id").primary();
    table.integer("table_number").notNullable();
    table.timestamp("created_at");
    table.timestamp("updated_at");
  });

  await knex.raw(`
    INSERT INTO tables_old (id, table_number, created_at, updated_at)
    SELECT id, table_number, created_at, updated_at FROM tables
  `);

  await knex.schema.dropTable("tables");
  await knex.schema.renameTable("tables_old", "tables");
}
