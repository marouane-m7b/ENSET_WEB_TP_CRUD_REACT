import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api/users';

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [formError, setFormError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: '', prenom: '', email: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const filtered = users.filter(u =>
    u.nom.toLowerCase().includes(search.toLowerCase()) ||
    u.prenom.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const fetchUsers = () => {
    setLoading(true);
    axios.get(API)
      .then(res => setUsers(res.data))
      .catch(() => setError('Impossible de contacter le serveur'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const openCreate = () => {
    setEditing(null);
    setFormError('');
    setForm({ nom: '', prenom: '', email: '' });
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setFormError('');
    setForm({ nom: user.nom, prenom: user.prenom, email: user.email });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormError('');
  };

  const handleDelete = (id, nom) => {
    if (!window.confirm(`Supprimer ${nom} ?`)) return;
    axios.delete(`${API}/${id}`)
      .then(() => { fetchUsers(); showToast('Utilisateur supprimé'); })
      .catch(() => setError('Erreur lors de la suppression'));
  };

  const validateForm = () => {
    if (form.nom.trim().length < 3) return "Le nom doit contenir au moins 3 caractères.";
    if (form.prenom.trim().length < 3) return "Le prénom doit contenir au moins 3 caractères.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) return "L'adresse email n'est pas valide.";
    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    if (editing) {
      axios.put(`${API}/${editing.id}`, form)
        .then(() => { closeModal(); fetchUsers(); showToast('Utilisateur modifié'); })
        .catch(err => {
          const msg = err.response?.data?.message || 'Erreur serveur';
          setFormError(msg.includes('Duplicate') ? 'Cet email est déjà utilisé' : msg);
        });
    } else {
      axios.post(API, form)
        .then(() => { closeModal(); fetchUsers(); showToast('Utilisateur créé'); })
        .catch(err => {
          const msg = err.response?.data?.message || 'Erreur serveur';
          setFormError(msg.includes('Duplicate') ? 'Cet email est déjà utilisé' : msg);
        });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="container">
      {toast && (
        <div style={{ background: '#16a34a', color: 'white', padding: '12px 20px', borderRadius: 8, marginBottom: 16, fontWeight: 500 }}>
          ✅ {toast}
        </div>
      )}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>
            Liste des utilisateurs
            <span style={{ marginLeft: 10, background: '#4f46e5', color: 'white', borderRadius: 12, padding: '2px 10px', fontSize: 14 }}>
              {users.length}
            </span>
          </h2>
          <button onClick={openCreate}>+ Ajouter</button>
        </div>

        {error && <p className="error">{error}</p>}
        {loading && <p style={{ color: '#6b7280', marginTop: 16 }}>Chargement...</p>}

        {!loading && <>
          <input
            placeholder="Rechercher par nom, prénom ou email..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ marginTop: 16, marginBottom: 0 }}
          />
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#6b7280' }}>
              <h3 style={{ marginBottom: 8, color: '#374151' }}>Aucun utilisateur trouvé 😕</h3>
              <p>Essayez de modifier votre recherche ou ajoutez un nouvel utilisateur.</p>
            </div>
          ) : (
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
              {paginated.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.nom}</td>
                  <td>{u.prenom}</td>
                  <td>{u.email}</td>
                  <td>
                    <button onClick={() => openEdit(u)}>Modifier</button>
                    <button className="danger" onClick={() => handleDelete(u.id, u.nom)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          )}

          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16, justifyContent: 'center' }}>
              <button className="secondary" onClick={() => setPage(p => p - 1)} disabled={page === 1}>← Précédent</button>
              <span style={{ color: '#6b7280' }}>Page {page} / {totalPages}</span>
              <button className="secondary" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>Suivant →</button>
            </div>
          )}
        </>}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2>{editing ? 'Modifier' : 'Ajouter'} un utilisateur</h2>
            {formError && <p className="error">{formError}</p>}
            <form onSubmit={handleSubmit}>
              <input name="nom" placeholder="Nom" value={form.nom} onChange={handleChange} required />
              <input name="prenom" placeholder="Prénom" value={form.prenom} onChange={handleChange} required />
              <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
              <div className="modal-actions">
                <button type="submit">{editing ? 'Modifier' : 'Créer'}</button>
                <button type="button" className="secondary" onClick={closeModal}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserList;
