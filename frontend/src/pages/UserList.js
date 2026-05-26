import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api/users';

function UserList() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: '', prenom: '', email: '' });

  const fetchUsers = () => {
    axios.get(API)
      .then(res => setUsers(res.data))
      .catch(() => setError('Impossible de contacter le serveur'));
  };

  useEffect(() => { fetchUsers(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ nom: '', prenom: '', email: '' });
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({ nom: user.nom, prenom: user.prenom, email: user.email });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    axios.delete(`${API}/${id}`).then(fetchUsers);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) {
      axios.put(`${API}/${editing.id}`, form).then(() => { setShowModal(false); fetchUsers(); });
    } else {
      axios.post(API, form).then(() => { setShowModal(false); fetchUsers(); });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Liste des utilisateurs</h2>
          <button onClick={openCreate}>+ Ajouter</button>
        </div>

        {error && <p className="error">{error}</p>}

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nom}</td>
                <td>{u.prenom}</td>
                <td>{u.email}</td>
                <td>
                  <button onClick={() => openEdit(u)}>Modifier</button>
                  <button className="danger" onClick={() => handleDelete(u.id)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2>{editing ? 'Modifier' : 'Ajouter'} un utilisateur</h2>
            <form onSubmit={handleSubmit}>
              <input name="nom" placeholder="Nom" value={form.nom} onChange={handleChange} required />
              <input name="prenom" placeholder="Prénom" value={form.prenom} onChange={handleChange} required />
              <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
              <div className="modal-actions">
                <button type="submit">{editing ? 'Modifier' : 'Créer'}</button>
                <button type="button" className="secondary" onClick={() => setShowModal(false)}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserList;
