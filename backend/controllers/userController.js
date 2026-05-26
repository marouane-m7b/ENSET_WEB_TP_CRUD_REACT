const db = require('../db');

const getAll = (req, res) => {
  db.query('SELECT * FROM users', (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(results);
  });
};

const create = (req, res) => {
  const { nom, prenom, email } = req.body;
  db.query('INSERT INTO users (nom, prenom, email) VALUES (?, ?, ?)', [nom, prenom, email], (err, result) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ id: result.insertId, nom, prenom, email });
  });
};

const update = (req, res) => {
  const { nom, prenom, email } = req.body;
  db.query('UPDATE users SET nom=?, prenom=?, email=? WHERE id=?', [nom, prenom, email, req.params.id], (err) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: 'Utilisateur modifié' });
  });
};

const remove = (req, res) => {
  db.query('DELETE FROM users WHERE id=?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: 'Utilisateur supprimé' });
  });
};

module.exports = { getAll, create, update, remove };
