const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Failed to connect to the database:', err.message);
    process.exit(1);
  }
  console.log('✅ Database pool connected');
  release();
});

module.exports = pool;
