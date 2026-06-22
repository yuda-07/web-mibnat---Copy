import dotenv from 'dotenv';
import pkg from 'pg';
const { Client } = pkg;

dotenv.config();

async function testConnection() {
  console.log('Mencoba koneksi ke PostgreSQL...');
  console.log(`Host: ${process.env.PG_HOST}`);
  console.log(`User: ${process.env.PG_USER}`);
  console.log(`DB:   ${process.env.PG_DATABASE}`);
  console.log(`Port: ${process.env.PG_PORT || 5432}`);

  try {
    const client = new Client({
      host: process.env.PG_HOST || 'localhost',
      user: process.env.PG_USER || 'postgres',
      password: process.env.PG_PASSWORD || 'postgres',
      database: process.env.PG_DATABASE || 'db_minbat',
      port: process.env.PG_PORT || 5432,
      connectionTimeoutMillis: 15000,
    });
    
    await client.connect();
    console.log('\n✅ Koneksi sukses!');
    const { rows } = await client.query('SELECT 1 + 1 AS result');
    console.log('Test query berhasil:', rows[0]);
    await client.end();
  } catch (error) {
    console.error('\n❌ Koneksi gagal:', error.message);
    console.error('Error Code:', error.code);
  }
}

testConnection();
