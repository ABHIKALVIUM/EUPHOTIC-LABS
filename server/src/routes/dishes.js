const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT "dishId", "dishName", "imageUrl", "isPublished" FROM dishes ORDER BY "dishName" ASC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GET /api/dishes error:', err.message);
    res.status(500).json({ error: 'Failed to fetch dishes' });
  }
});

router.patch('/:dishId/toggle', async (req, res) => {
  const { dishId } = req.params;

  try {
    const result = await pool.query(
      `UPDATE dishes
       SET "isPublished" = NOT "isPublished"
       WHERE "dishId" = $1
       RETURNING "dishId", "dishName", "imageUrl", "isPublished"`,
      [dishId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: `Dish not found: ${dishId}` });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(`PATCH /api/dishes/${dishId}/toggle error:`, err.message);
    res.status(500).json({ error: 'Failed to toggle dish' });
  }
});

module.exports = router;