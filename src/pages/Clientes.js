import React, { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, User, Building2, X } from 'lucide-react';

const EMPTY = { nome:'', nif:'', telefone:'', email:'', endereco:'', municipio:'', tipo:'Particular' };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const load = async (s = '') => {
    const data = await (window.api?.getClientes(s) || Promise.resolve(mockClientes()));
    setClientes(data);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { const t = setTimeout(() => load(search), 300); return () => clearTimeout(t); }, [search]);

  const openModal = (c = null) => { setForm(c ? { ...c } : EMPTY); setModal(true); };
  const closeModal = () => { setModal(false); setForm(EMPTY); };

  const save = async () => {
    if (!form.nome.trim()) return alert('Nome obrigatório');
    setLoading(true);
    await (window.api?.saveCliente(form) || Promise.resolve());
    setLoading(false);
    closeModal();
    load(search);
  };

  const del = async (id, nome) => {
    if (!window.confirm(`Eliminar cliente "${nome}"?`)) return;
    await (window.api?.deleteCliente(id) || Promise.resolve());
    load(search);
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-title">Clientes</div>
          <div className="page-subtitle">{clientes.length} clientes registados</div>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={15}/> Novo Cliente
        </button>
      </div>

      <div className="card">
        <div style={{ marginBottom:16 }}>
          <div className="search-bar">
            <Search size={15}/>
            <input placeholder="Pesquisar por nome ou NIF..." value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>NIF</th>
                <th>Telefone</th>
                <th>Email</th>
                <th>Município</th>
                <th>Tipo</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clientes.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="empty-state">
                    <User size={36}/>
                    <p>Nenhum cliente encontrado</p>
                  </div>
                </td></tr>
              ) : clientes.map(c => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ width:30, height:30, borderRadius:'50%', background:'rgba(79,142,247,0.15)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        {c.tipo === 'Empresa' ? <Building2 size={14} color="#4f8ef7"/> : <User size={14} color="#4f8ef7"/>}
                      </div>
                      <span style={{ color:'#e8eaf0', fontWeight:500 }}>{c.nome}</span>
                    </div>
                  </td>
                  <td>{c.nif || '—'}</td>
                  <td>{c.telefone || '—'}</td>
                  <td>{c.email || '—'}</td>
                  <td>{c.municipio || '—'}</td>
                  <td><span className={`badge ${c.tipo === 'Empresa' ? 'badge-blue' : 'badge-green'}`}>{c.tipo}</span></td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openModal(c)}><Pencil size={13}/></button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(c.id, c.nome)}><Trash2 size={13}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal fade-in">
            <div className="modal-header">
              <div className="modal-title">{form.id ? 'Editar Cliente' : 'Novo Cliente'}</div>
              <button className="modal-close" onClick={closeModal}><X size={18}/></button>
            </div>

            <div className="form-row form-row-2">
              <div className="form-group">
                <label className="form-label">Nome *</label>
                <input className="input" value={form.nome} onChange={f('nome')} placeholder="Nome completo ou empresa"/>
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="select" value={form.tipo} onChange={f('tipo')}>
                  <option>Particular</option>
                  <option>Empresa</option>
                </select>
              </div>
            </div>

            <div className="form-row form-row-2">
              <div className="form-group">
                <label className="form-label">NIF</label>
                <input className="input" value={form.nif} onChange={f('nif')} placeholder="Número de contribuinte"/>
              </div>
              <div className="form-group">
                <label className="form-label">Telefone</label>
                <input className="input" value={form.telefone} onChange={f('telefone')} placeholder="9XX XXX XXX"/>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="input" value={form.email} onChange={f('email')} placeholder="email@exemplo.com"/>
            </div>

            <div className="form-row form-row-2">
              <div className="form-group">
                <label className="form-label">Endereço</label>
                <input className="input" value={form.endereco} onChange={f('endereco')} placeholder="Rua, número"/>
              </div>
              <div className="form-group">
                <label className="form-label">Município</label>
                <input className="input" value={form.municipio} onChange={f('municipio')} placeholder="Ex: Luanda, Viana..."/>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={save} disabled={loading}>
                {loading ? 'A guardar...' : 'Guardar Cliente'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function mockClientes() {
  return [
    { id:1, nome:'Empresa ABC Lda', nif:'5000123456', telefone:'923456789', email:'geral@abc.ao', municipio:'Luanda', tipo:'Empresa' },
    { id:2, nome:'João Manuel Silva', nif:'', telefone:'912345678', email:'', municipio:'Viana', tipo:'Particular' },
    { id:3, nome:'Tech Corp Angola', nif:'5009876543', telefone:'934567890', email:'info@techcorp.ao', municipio:'Luanda', tipo:'Empresa' },
  ];
}
