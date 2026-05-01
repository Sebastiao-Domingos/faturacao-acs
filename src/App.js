import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Servicos from './pages/Servicos';
import Faturas from './pages/Faturas';
import NovaFatura from './pages/NovaFatura';
import Configuracoes from './pages/Configuracoes';
import Sidebar from './components/Sidebar';
import TitleBar from './components/TitleBar';
import './App.css';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [params, setParams] = useState({});

  const navigate = (p, extra = {}) => { setPage(p); setParams(extra); };

  const renderPage = () => {
    switch(page) {
      case 'dashboard': return <Dashboard navigate={navigate}/>;
      case 'clientes': return <Clientes navigate={navigate}/>;
      case 'servicos': return <Servicos navigate={navigate}/>;
      case 'faturas': return <Faturas navigate={navigate}/>;
      case 'nova-fatura': return <NovaFatura navigate={navigate} params={params}/>;
      case 'configuracoes': return <Configuracoes/>;
      default: return <Dashboard navigate={navigate}/>;
    }
  };

  return (
    <div className="app">
      <TitleBar/>
      <div className="app-body">
        <Sidebar current={page} navigate={navigate}/>
        <main className="main-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
