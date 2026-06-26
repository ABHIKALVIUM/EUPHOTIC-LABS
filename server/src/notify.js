const { Client } = require('pg');

/**
 * @param {import('socket.io').Server} io - the Socket.IO server instance
 */
async function startNotifyListener(io) {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  await client.connect();

  await client.query('LISTEN dish_updated');
  console.log('👂 Listening for PostgreSQL NOTIFY on channel: dish_updated');

  client.on('notification', (msg) => {
    let dish;
    try {
      dish = JSON.parse(msg.payload);
    } catch (err) {
      console.error('Could not parse NOTIFY payload:', msg.payload, err);
      return;
    }

    console.log('🔔 dish_updated notify received, broadcasting to clients:', dish.dishId);

    io.emit('dish:updated', dish);
  });

  client.on('error', (err) => {
    console.error('LISTEN client error:', err.message);
  });
}

module.exports = { startNotifyListener };
