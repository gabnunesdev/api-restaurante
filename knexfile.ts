export default {
  client: "sqlite3",
  connection: {
    filename: "./src/database/database.db",
  },

  pool: {
    afterCreate: (connection: any, done: any) => {
      connection.run("PRAGMA foreign_keys = ON");
      done();
    },
  },
  useNullAsDefault: true,

  migrations: {
    extensions: "ts",
    directory: "./src/database/migrations",
  },

  seeds: {
    extensions: "ts",
    directory: "./src/database/seeds",
  },

  postProcessResponse: (result: any) => {
    // Quando buscar arrays (SELECT * FROM)
    if (Array.isArray(result)) {
      return result.map((row) => normalizeRow(row));
    }
    // Quando buscar um objeto (SELECT WHERE)
    return normalizeRow(result);
  },
};

// Função que normaliza datas
function normalizeRow(row: any) {
  if (!row) return row;
  for (let key in row) {
    if (row[key] instanceof Date) {
      row[key] = row[key].toISOString(); // sempre UTC no retorno
    }
  }
  return row;
}
