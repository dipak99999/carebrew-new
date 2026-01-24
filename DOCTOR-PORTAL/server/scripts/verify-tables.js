const mysql = require('mysql2/promise');
require('dotenv').config();

async function verifyTables() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      user: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'carebrew_doctor',
    });

    console.log('✓ Connected to MySQL database:', process.env.DB_DATABASE);
    console.log('\n📋 Tables in database:\n');

    const [tables] = await connection.query('SHOW TABLES');

    tables.forEach((row, index) => {
      const tableName = Object.values(row)[0];
      console.log(`  ${index + 1}. ${tableName}`);
    });

    console.log(`\n✓ Total tables: ${tables.length}\n`);

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

verifyTables();
