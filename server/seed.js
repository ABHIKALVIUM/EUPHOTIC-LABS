require('dotenv').config();

const { Pool } = require('pg');
const dishes = require('./dishes.json');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  console.log(`Seeding ${dishes.length} dishes...`);

  for (const dish of dishes) {
    const { dishId, dishName, imageUrl, isPublished } = dish;

    const result = await pool.query(
      `INSERT INTO dishes ("dishId", "dishName", "imageUrl", "isPublished")
       VALUES ($1, $2, $3, $4)
       ON CONFLICT ("dishId") DO NOTHING`,
      [dishId, dishName, imageUrl, isPublished]
    );

    if (result.rowCount === 1) {
      console.log(`  ✅ Inserted: ${dishName}`);
    } else {
      console.log(`  ⏭️  Skipped (already exists): ${dishName}`);
    }
  }

  console.log('Seeding complete.');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
