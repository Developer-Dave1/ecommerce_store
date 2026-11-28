const { Client } = require('pg');

function createTestClient() {
  return new Client({ database: 'ecommerce_store_test' });
}

module.exports = { createTestClient };
