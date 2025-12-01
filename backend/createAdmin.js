// createAdmin.js
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function createAdmin() {
    // Connect to your MySQL database
    const connection = await mysql.createConnection({
        host: 'localhost',       // your DB host
        user: 'root',            // your DB username
        password: 'root',// your DB password
        database: 'ecommerce_db'    // your DB name
    });

    // Admin details
    const name = 'Admin';
    const email = 'admin@example.com';
    const password = 'admin123'; // change to a strong password
    const role = 'Admin';

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert into the users table
    const [result] = await connection.execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, hashedPassword, role]
    );

    console.log('Admin created with ID:', result.insertId);

    await connection.end();
}

createAdmin().catch(err => console.error(err));
