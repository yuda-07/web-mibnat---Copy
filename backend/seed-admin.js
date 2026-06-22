import dotenv from 'dotenv';
import pkg from 'pg';
import bcrypt from 'bcrypt';

const { Client } = pkg;
dotenv.config();

async function seedAdmin() {
  console.log('Menambahkan user admin ke database PostgreSQL...');
  
  const client = new Client({
    host: process.env.PG_HOST || 'localhost',
    user: process.env.PG_USER || 'postgres',
    password: process.env.PG_PASSWORD || 'postgres',
    database: process.env.PG_DATABASE || 'db_minbat',
    port: process.env.PG_PORT || 5432,
  });

  try {
    await client.connect();
    
    const username = 'superadmin';
    const rawPassword = 'superadmin123';
    
    // Hash password menggunakan bcrypt (karena server.js menggunakan bcrypt.compare)
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(rawPassword, saltRounds);

    // Masukkan ke tabel admins (menggunakan ON CONFLICT agar tidak error jika dijalankan 2x)
    await client.query(
      'INSERT INTO admins (username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO NOTHING',
      [username, passwordHash]
    );

    console.log('\n✅ User admin berhasil ditambahkan ke database!');
    console.log(`   Username: ${username}`);
    console.log(`   Password: ${rawPassword}`);
    console.log('Silakan gunakan kredensial di atas untuk login jika tidak memakai .env');
    
  } catch (error) {
    console.error('\n❌ Gagal menambahkan admin:', error.message);
  } finally {
    await client.end();
  }
}

seedAdmin();
