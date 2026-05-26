import React from 'react';
import './index.css';
import UserList from './pages/UserList';

function App() {
  return (
    <>
      <nav className="navbar">Gestion Utilisateurs</nav>
      <UserList />
    </>
  );
}

export default App;
