const fs = require('fs');
const mysql = require('mysql2');

// Baca file database.sql
const sqlScript = fs.readFileSync('database.sql', 'utf8');

// Buat koneksi ke MySQL
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  multipleStatements: true
});

// Connect dan jalankan script
connection.connect((err) => {
  if (err) {
    console.error('❌ Error connecting to MySQL:', err.message);
    process.exit(1);
  }
  
  console.log('✓ Connected to MySQL');
  
  // Jalankan SQL script
  connection.query(sqlScript, (err, results) => {
    if (err) {
      console.error('❌ Error executing SQL:', err.message);
      connection.end();
      process.exit(1);
    }
    
    console.log('✓ Database imported successfully!');
    console.log('✓ Database: sinema_jayakarta created');
    console.log('✓ Tables: users, movie created');
    console.log('✓ Sample data inserted');
    
    connection.end(() => {
      console.log('✓ Connection closed');
      process.exit(0);
    });
  });
});
