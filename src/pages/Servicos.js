import React, { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Wrench, X } from 'lucide-react';
import { fmtKz } from '../utils/formatters';

const CATS = ['Instalação', 'Manutenção', 'Reparação', 'Diagnóstico', 'Peças', 'Outro'];
const EMPTY = { codigo:'', nome:'', descricao:'', preco:'', unidade:'UN', categoria:'Instalação', iva:14 };

export default function Servicos() {
  const [servicos, setServicos] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const load = async (s = '') => {
    const data = await (window.api?.getServicos(s) || Promise.resolve(mockServicos()));
    setServicos(data);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { const t = setTimeout(() => load(search), 300); return () => clearTimeout(t); }, [search]);

  const openModal = (s = null) => { setForm(s ? { ...s } : EMPTY); setModal(true); };
  const closeModal = () => { setModal(false); setForm(EMPTY); };

  const save = async () => {
    if (!form.nome.trim() || !form.preco) return alert('Nome e preço são obrigatórios');
    setLoading(true);
    await (window.api?.saveServico({ ...form, preco: parseFloat(form.preco), iva: parseFloat(form.iva) }) || Promise.resolve());
    setLoading(false);
    closeModal();
    load(search);
  };

  const del = async (id, nome) => {
    if (!window.confirm(`Eliminar serviço "${nome}"?`)) return;
    await (window.api?.deleteServico(id) || Promise.resolve());
    load(search);
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const catColor = { 'Instalação':'badge-blue','Manutenção':'badge-green','Reparação':'badge-yellow','Diagnóstico':'badge-blue','Peças':'badge-red','Outro':'badge-blue' };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-title">Serviços & Produtos</div>
          <div className="page-subtitle">{servicos.length} itens catalogados</div>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={15}/> Novo Serviço
        </button>
      </div>

      <div className="card">
        <div style={{ marginBottom:16 }}>
          <div className="search-bar">
            <Search size={15}/>
            <input placeholder="Pesquisar por nome ou código..." value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Serviço</th>
                <th>Categoria</th>
                <th>Unid.</th>
                <th>IVA</th>
                <th>Preço</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {servicos.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="empty-state"><Wrench size={36}/><p>Nenhum serviço encontrado</p></div>
                </td></tr>
              ) : servicos.map(s => (
                <tr key={s.id}>
                  <td><span style={{ fontFamily:'monospace', color:'#4f8ef7', fontSize:12 }}>{s.codigo || '—'}</span></td>
                  <td>
                    <div style={{ color:'#e8eaf0', fontWeight:500 }}>{s.nome}</div>
                    {s.descricao && <div style={{ fontSize:11, color:'#545870', marginTop:2 }}>{s.descricao}</div>}
                  </td>
                  <td><span className={`badge ${catColor[s.categoria] || 'badge-blue'}`}>{s.categoria}</span></td>
                  <td>{s.unidade}</td>
                  <td>{s.iva}%</td>
                  <td style={{ color:'#3dd68c', fontWeight:600 }}>{fmtKz(s.preco)}</td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openModal(s)}><Pencil size={13}/></button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(s.id, s.nome)}><Trash2 size={13}/></button>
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
              <div className="modal-title">{form.id ? 'Editar Serviço' : 'Novo Serviço'}</div>
              <button className="modal-close" onClick={closeModal}><X size={18}/></button>
            </div>

            <div className="form-row form-row-2">
              <div className="form-group">
                <label className="form-label">Código</label>
                <input className="input" value={form.codigo} onChange={f('codigo')} placeholder="Ex: SRV001"/>
              </div>
              <div className="form-group">
                <label className="form-label">Categoria</label>
                <select className="select" value={form.categoria} onChange={f('categoria')}>
                  {CATS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Nome do Serviço *</label>
              <input className="input" value={form.nome} onChange={f('nome')} placeholder="Ex: Instalação AC Split 12000 BTU"/>
            </div>

            <div className="form-group">
              <label className="form-label">Descrição</label>
              <textarea className="input" value={form.descricao} onChange={f('descricao')} placeholder="Descrição detalhada (opcional)" rows={2}/>
            </div>

            <div className="form-row form-row-3">
              <div className="form-group">
                <label className="form-label">Preço (Kz) *</label>
                <input className="input" type="number" value={form.preco} onChange={f('preco')} placeholder="0.00"/>
              </div>
              <div className="form-group">
                <label className="form-label">Unidade</label>
                <select className="select" value={form.unidade} onChange={f('unidade')}>
                  {['UN','HR','DIA','M','M2','KG','L'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">IVA (%)</label>
                <select className="select" value={form.iva} onChange={f('iva')}>
                  {[0, 5, 7, 14].map(v => <option key={v} value={v}>{v}%</option>)}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={save} disabled={loading}>
                {loading ? 'A guardar...' : 'Guardar Serviço'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function mockServicos() {
  return [
    { id:1, codigo:'SRV001', nome:'Instalação AC Split 9000 BTU', descricao:'Instalação completa', preco:45000, unidade:'UN', categoria:'Instalação', iva:14 },
    { id:2, codigo:'SRV004', nome:'Manutenção Preventiva', descricao:'Limpeza e revisão', preco:15000, unidade:'UN', categoria:'Manutenção', iva:14 },
    { id:3, codigo:'SRV005', nome:'Recarga de Gás R410A', descricao:'', preco:25000, unidade:'UN', categoria:'Manutenção', iva:14 },
    { id:4, codigo:'SRV006', nome:'Diagnóstico Técnico', descricao:'Visita e diagnóstico', preco:8000, unidade:'UN', categoria:'Diagnóstico', iva:14 },
  ];
}
