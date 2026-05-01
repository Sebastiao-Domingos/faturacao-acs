import React, { useEffect, useState } from 'react';
import { Plus, Search, Eye, Download, Trash2, FileText } from 'lucide-react';
import { fmtKz, fmtData, badgeEstado } from '../utils/formatters';
import { gerarPDFFatura } from '../utils/pdfGenerator';

export default function Faturas({ navigate }) {
  const [faturas, setFaturas] = useState([]);
  const [search, setSearch] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [empresa, setEmpresa] = useState({});

  const load = async (s = '') => {
    const data = await (window.api?.getFaturas({ search: s }) || Promise.resolve(mockFaturas()));
    setFaturas(data);
  };

  useEffect(() => {
    load();
    (window.api?.getEmpresa?.() || Promise.resolve({})).then(setEmpresa);
  }, []);

  useEffect(() => { const t = setTimeout(() => load(search), 300); return () => clearTimeout(t); }, [search]);

  const del = async (id, numero) => {
    if (!window.confirm(`Eliminar fatura "${numero}"?`)) return;
    await (window.api?.deleteFatura(id) || Promise.resolve());
    load(search);
  };

  const downloadPDF = async (f) => {
    let fatura = f;
    if (window.api?.getFatura) {
      fatura = await window.api.getFatura(f.id);
    } else {
      fatura = { ...f, items: mockItems() };
    }
    const doc = gerarPDFFatura(fatura, empresa);
    doc.save(`${fatura.numero?.replace(/\//g,'-') || 'fatura'}.pdf`);
  };

  const filtradas = faturas.filter(f =>
    filtroEstado === 'Todos' || f.estado === filtroEstado
  );

  const estados = ['Todos', 'Emitida', 'Paga', 'Cancelada'];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-title">Faturas</div>
          <div className="page-subtitle">{filtradas.length} documentos</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('nova-fatura')}>
          <Plus size={15}/> Nova Fatura
        </button>
      </div>

      {/* Filtros */}
      <div style={{ display:'flex', gap:10, marginBottom:16, alignItems:'center' }}>
        <div className="search-bar" style={{ flex:1 }}>
          <Search size={15}/>
          <input placeholder="Pesquisar por número ou cliente..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        <div style={{ display:'flex', gap:6 }}>
          {estados.map(e => (
            <button key={e} onClick={() => setFiltroEstado(e)}
              className={`btn btn-sm ${filtroEstado === e ? 'btn-primary' : 'btn-ghost'}`}>{e}</button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nº Fatura</th>
                <th>Cliente</th>
                <th>Data</th>
                <th>Vencimento</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="empty-state"><FileText size={36}/><p>Nenhuma fatura encontrada</p></div>
                </td></tr>
              ) : filtradas.map(f => {
                const { className, label } = badgeEstado(f.estado);
                return (
                  <tr key={f.id}>
                    <td><span style={{ fontWeight:600, color:'#4f8ef7', fontFamily:'monospace' }}>{f.numero}</span></td>
                    <td style={{ color:'#e8eaf0' }}>{f.cliente_nome || '—'}</td>
                    <td>{fmtData(f.data)}</td>
                    <td>{fmtData(f.data_vencimento)}</td>
                    <td style={{ color:'#3dd68c', fontWeight:600 }}>{fmtKz(f.total)}</td>
                    <td><span className={`badge ${className}`}>{label}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="btn btn-ghost btn-sm" title="Ver/Editar" onClick={() => navigate('nova-fatura', { faturaId: f.id })}>
                          <Eye size={13}/>
                        </button>
                        <button className="btn btn-ghost btn-sm" title="Baixar PDF" onClick={() => downloadPDF(f)}>
                          <Download size={13}/>
                        </button>
                        <button className="btn btn-danger btn-sm" title="Eliminar" onClick={() => del(f.id, f.numero)}>
                          <Trash2 size={13}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function mockFaturas() {
  return [
    { id:1, numero:'FT 2025/0007', cliente_nome:'Empresa ABC Lda', data:'2025-05-01', data_vencimento:'2025-05-31', total:185000, estado:'Emitida' },
    { id:2, numero:'FT 2025/0006', cliente_nome:'João Manuel Silva', data:'2025-04-28', data_vencimento:'2025-05-28', total:45000, estado:'Paga' },
    { id:3, numero:'FT 2025/0005', cliente_nome:'Tech Corp Angola', data:'2025-04-15', data_vencimento:'2025-05-15', total:220000, estado:'Paga' },
    { id:4, numero:'FT 2025/0004', cliente_nome:'Empresa ABC Lda', data:'2025-04-01', data_vencimento:'2025-04-30', total:65000, estado:'Cancelada' },
  ];
}
function mockItems() {
  return [
    { descricao:'Instalação AC Split 12000 BTU', quantidade:2, preco_unitario:55000, iva:14, subtotal:125400 },
    { descricao:'Diagnóstico Técnico', quantidade:1, preco_unitario:8000, iva:14, subtotal:9120 },
  ];
}
