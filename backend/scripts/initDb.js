const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../config/env');

async function runSqlFile(conn, filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  await conn.query(sql);
}

async function initDatabase() {
  const conn = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    allowPublicKeyRetrieval: true,
    multipleStatements: true,
  });

  try {
    console.log('Running database schema...');
    await runSqlFile(conn, path.resolve(__dirname, '../../database/schema.sql'));
    console.log('Schema applied successfully.');

    console.log('Seeding initial categories, products, settings, and banners...');
    await runSqlFile(conn, path.resolve(__dirname, '../../database/seed.sql'));
    console.log('Seed data applied successfully.');
    console.log('Next step: run "npm run create-admin" to create your private admin login.');
  } finally {
    await conn.end();
  }
}

initDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Database initialization failed:', err.message);
    process.exit(1);
  });
