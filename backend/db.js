const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: 3306
});

db.connect((err) => {
  if (err) {
    console.error('Erreur connexion MySQL:', err.message);
    return;
  }
  console.log('MySQL connecté');

  db.query('CREATE DATABASE IF NOT EXISTS tp_crud', (err) => {
    if (err) return console.error(err.message);
    db.query('USE tp_crud', (err) => {
      if (err) return console.error(err.message);
      db.query(`
        CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          nom VARCHAR(100),
          prenom VARCHAR(100),
          email VARCHAR(100) UNIQUE
        )
      `, (err) => {
        if (err) return console.error(err.message);
        console.log('Table users prête');
      });
    });
  });
});

module.exports = db;
