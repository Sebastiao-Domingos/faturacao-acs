import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Download, Save, ArrowLeft, Search } from 'lucide-react';
import { fmtKz, hoje, daquiADias, calcularTotais } from '../utils/formatters';
import { gerarPDFFatura } from '../utils/pdfGenerator';

const FORMAS_PAG = ['Transferência','Numerário','Multicaixa','TPA','Cheque'];
const ITEM_EMPTY = { descricao:'', quantidade:1, preco_unitario:0, iva:14, subtotal:0, servico_id:null };

export default function NovaFatura({ navigate, params = {} }) {
  const [clientes, setClientes] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [empresa, setEmpresa] = useState({});
  const [searchCliente, setSearchCliente] = useState('');
  const [showClienteDD, setShowClienteDD] = useState(false);
  const [searchServico, setSearchServico] = useState('');
  const [showServicoDD, setShowServicoDD] = useState(false);
  const [activeItemIdx, setActiveItemIdx] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [fatura, setFatura] = useState({
    numero: '', serie:'FT',
    cliente_id: null, cliente_nome: '',
    data: hoje(), data_vencimento: daquiADias(30),
    forma_pagamento: 'Transferência',
    estado: 'Emitida',
    observacoes: '',
    items: [{ ...ITEM_EMPTY }],
    subtotal: 0, iva_total: 0, total: 0,
  });

  useEffect(() => {
    (window.api?.getEmpresa?.() || Promise.resolve({})).then(setEmpresa);
    (window.api?.getClientes?.() || Promise.resolve(mockClientes())).then(setClientes);
    (window.api?.getServicos?.() || Promise.resolve(mockServicos())).then(setServicos);

    if (params?.faturaId) {
      (window.api?.getFatura?.(params.faturaId) || Promise.resolve(null)).then(f => {
        if (f) setFatura(prev => ({
          ...prev, ...f,
          cliente_nome: f.cliente_nome || '',
          items: f.items?.length ? f.items : [{ ...ITEM_EMPTY }],
        }));
      });
    }
  }, []);

  const recalcular = useCallback((items) => {
    const totais = calcularTotais(items);
    setFatura(p => ({ ...p, items, ...totais }));
  }, []);

  const setItem = (idx, key, val) => {
    const items = [...fatura.items];
    items[idx] = { ...items[idx], [key]: val };
    const item = items[idx];
    const base = (parseFloat(item.quantidade) || 0) * (parseFloat(item.preco_unitario) || 0);
    items[idx].subtotal = base + base * ((parseFloat(item.iva) || 0) / 100);
    recalcular(items);
  };

  const addItem = () => recalcular([...fatura.items, { ...ITEM_EMPTY }]);
  const removeItem = (idx) => { if (fatura.items.length === 1) return; recalcular(fatura.items.filter((_,i)=>i!==idx)); };

  const selectCliente = (c) => {
    setFatura(p => ({ ...p, cliente_id: c.id, cliente_nome: c.nome }));
    setSearchCliente(c.nome);
    setShowClienteDD(false);
  };

  const selectServico = (s, idx) => {
    const items = [...fatura.items];
    items[idx] = { ...items[idx], descricao: s.nome, preco_unitario: s.preco, iva: s.iva, servico_id: s.id };
    const base = (parseFloat(items[idx].quantidade) || 1) * s.preco;
    items[idx].subtotal = base + base * ((s.iva || 14) / 100);
    recalcular(items);
    setShowServicoDD(false);
    setActiveItemIdx(null);
  };

  const save = async (imprimir = false) => {
    if (!fatura.cliente_id) return alert('Selecione um cliente');
    if (!fatura.items.some(i => i.descricao)) return alert('Adicione pelo menos um item');
    setSaving(true);
    const result = await (window.api?.saveFatura(fatura) || Promise.resolve({ id: 1, numero: 'FT 2025/0001' }));
    if (imprimir) {
      const doc = gerarPDFFatura({ ...fatura, numero: result.numero }, empresa);
      doc.save(`${result.numero?.replace(/\//g,'-') || 'fatura'}.pdf`);
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => navigate('faturas'), 1200);
  };

  const filtClientes = clientes.filter(c => c.nome.toLowerCase().includes(searchCliente.toLowerCase())).slice(0,6);
  const filtServicos = servicos.filter(s => s.nome.toLowerCase().includes(searchServico.toLowerCase())).slice(0,8);

  const f = (k) => (e) => setFatura(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="fade-in" style={{ maxWidth:920 }}>
      <div className="page-header">
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('faturas')}><ArrowLeft size={14}/></button>
          <div>
            <div className="page-title">{params?.faturaId ? 'Editar Fatura' : 'Nova Fatura'}</div>
            <div className="page-subtitle">{fatura.numero || 'Número gerado automaticamente'}</div>
          </div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn btn-ghost" onClick={() => save(false)} disabled={saving}>
            <Save size={14}/> {saving ? 'A guardar...' : 'Guardar'}
          </button>
          <button className="btn btn-success" onClick={() => save(true)} disabled={saving}>
            <Download size={14}/> Guardar & PDF
          </button>
        </div>
      </div>

      {saved && <div style={{ background:'rgba(61,214,140,0.15)', border:'1px solid rgba(61,214,140,0.3)', borderRadius:8, padding:'10px 16px', marginBottom:16, color:'#3dd68c', fontSize:13 }}>✓ Fatura guardada com sucesso!</div>}

      <div style={{ display:'grid', gridTemplateColumns:'1.4fr 1fr', gap:16, marginBottom:16 }}>
        {/* Cliente */}
        <div className="card">
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:14, marginBottom:14 }}>Cliente</div>
          <div style={{ position:'relative' }}>
            <div className="search-bar" style={{ marginBottom:0 }}>
              <Search size={14}/>
              <input
                placeholder="Pesquisar cliente..."
                value={searchCliente}
                onChange={e => { setSearchCliente(e.target.value); setShowClienteDD(true); }}
                onFocus={() => setShowClienteDD(true)}
              />
            </div>
            {showClienteDD && filtClientes.length > 0 && (
              <div style={{ position:'absolute', top:'100%', left:0, right:0, background:'#1a1e2a', border:'1px solid #232736', borderRadius:8, zIndex:10, marginTop:4, overflow:'hidden' }}>
                {filtClientes.map(c => (
                  <div key={c.id} onClick={() => selectCliente(c)}
                    style={{ padding:'10px 14px', cursor:'pointer', borderBottom:'1px solid #232736', fontSize:13 }}
                    onMouseEnter={e => e.currentTarget.style.background='#232736'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}
                  >
                    <div style={{ color:'#e8eaf0', fontWeight:500 }}>{c.nome}</div>
                    {c.nif && <div style={{ fontSize:11, color:'#545870' }}>NIF: {c.nif}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
          {fatura.cliente_id && (
            <div style={{ marginTop:10, padding:'8px 12px', background:'rgba(79,142,247,0.08)', borderRadius:6, fontSize:12, color:'#4f8ef7' }}>
              ✓ {fatura.cliente_nome}
            </div>
          )}
        </div>

        {/* Info fatura */}
        <div className="card">
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:14, marginBottom:14 }}>Detalhes</div>
          <div className="form-row form-row-2">
            <div className="form-group">
              <label className="form-label">Data</label>
              <input type="date" className="input" value={fatura.data} onChange={f('data')}/>
            </div>
            <div className="form-group">
              <label className="form-label">Vencimento</label>
              <input type="date" className="input" value={fatura.data_vencimento} onChange={f('data_vencimento')}/>
            </div>
          </div>
          <div className="form-row form-row-2">
            <div className="form-group">
              <label className="form-label">Pagamento</label>
              <select className="select" value={fatura.forma_pagamento} onChange={f('forma_pagamento')}>
                {FORMAS_PAG.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select className="select" value={fatura.estado} onChange={f('estado')}>
                {['Emitida','Paga','Cancelada','Rascunho'].map(e => <option key={e}>{e}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Itens */}
      <div className="card" style={{ marginBottom:16 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:14 }}>Itens da Fatura</div>
          <button className="btn btn-ghost btn-sm" onClick={addItem}><Plus size={13}/> Adicionar Linha</button>
        </div>

        {/* Header */}
        <div style={{ display:'grid', gridTemplateColumns:'3fr 0.7fr 1.2fr 0.6fr 1.1fr 36px', gap:8, padding:'6px 0', borderBottom:'1px solid #232736', marginBottom:6 }}>
          {['Descrição','Qtd','Preço Unit.','IVA','Total',''].map((h,i) => (
            <div key={i} style={{ fontSize:11, color:'#545870', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.4px' }}>{h}</div>
          ))}
        </div>

        {fatura.items.map((item, idx) => (
          <div key={idx} style={{ display:'grid', gridTemplateColumns:'3fr 0.7fr 1.2fr 0.6fr 1.1fr 36px', gap:8, marginBottom:8, position:'relative' }}>
            {/* Descrição com dropdown de serviços */}
            <div style={{ position:'relative' }}>
              <input className="input" value={item.descricao}
                onChange={e => { setItem(idx,'descricao',e.target.value); setSearchServico(e.target.value); setActiveItemIdx(idx); setShowServicoDD(true); }}
                onFocus={() => { setActiveItemIdx(idx); setShowServicoDD(true); setSearchServico(item.descricao); }}
                placeholder="Descrição do serviço..."
              />
              {showServicoDD && activeItemIdx === idx && filtServicos.length > 0 && (
                <div style={{ position:'absolute', top:'100%', left:0, right:0, background:'#1a1e2a', border:'1px solid #232736', borderRadius:8, zIndex:20, marginTop:4, overflow:'hidden' }}>
                  {filtServicos.map(s => (
                    <div key={s.id} onClick={() => selectServico(s, idx)}
                      style={{ padding:'8px 12px', cursor:'pointer', borderBottom:'1px solid #232736', fontSize:12 }}
                      onMouseEnter={e => e.currentTarget.style.background='#232736'}
                      onMouseLeave={e => e.currentTarget.style.background='transparent'}
                    >
                      <div style={{ color:'#e8eaf0' }}>{s.nome}</div>
                      <div style={{ color:'#3dd68c', fontSize:11 }}>{fmtKz(s.preco)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <input className="input" type="number" min="0.01" step="0.01" value={item.quantidade} onChange={e => setItem(idx,'quantidade',e.target.value)}/>
            <input className="input" type="number" min="0" value={item.preco_unitario} onChange={e => setItem(idx,'preco_unitario',e.target.value)}/>
            <select className="select" value={item.iva} onChange={e => setItem(idx,'iva',e.target.value)}>
              {[0,5,7,14].map(v => <option key={v} value={v}>{v}%</option>)}
            </select>
            <div style={{ display:'flex', alignItems:'center', color:'#3dd68c', fontWeight:600, fontSize:13 }}>
              {fmtKz(item.subtotal)}
            </div>
            <button onClick={() => removeItem(idx)} style={{ background:'none', border:'none', color:'#545870', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Trash2 size={14}/>
            </button>
          </div>
        ))}

        {/* Totais */}
        <div style={{ borderTop:'1px solid #232736', paddingTop:14, marginTop:6 }}>
          <div style={{ display:'flex', justifyContent:'flex-end' }}>
            <div style={{ minWidth:280 }}>
              {[
                ['Subtotal (s/ IVA)', fmtKz(fatura.subtotal), false],
                ['IVA', fmtKz(fatura.iva_total), false],
                ['TOTAL', fmtKz(fatura.total), true],
              ].map(([label, val, bold]) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom: bold ? 'none' : '1px solid #1a1e2a' }}>
                  <span style={{ color: bold ? '#e8eaf0' : '#8b90a7', fontSize: bold ? 15 : 13, fontWeight: bold ? 700 : 400, fontFamily: bold ? 'Syne,sans-serif' : 'inherit' }}>{label}</span>
                  <span style={{ color: bold ? '#4f8ef7' : '#8b90a7', fontSize: bold ? 15 : 13, fontWeight: bold ? 700 : 400 }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Observações */}
      <div className="card">
        <label className="form-label">Observações (opcional)</label>
        <textarea className="input" value={fatura.observacoes} onChange={f('observacoes')} placeholder="Notas, condições de pagamento, garantias..." rows={3}/>
      </div>
    </div>
  );
}

function mockClientes() {
  return [
    { id:1, nome:'Empresa ABC Lda', nif:'5000123456' },
    { id:2, nome:'João Manuel Silva', nif:'' },
    { id:3, nome:'Tech Corp Angola', nif:'5009876543' },
  ];
}
function mockServicos() {
  return [
    { id:1, nome:'Instalação AC Split 9000 BTU', preco:45000, iva:14 },
    { id:2, nome:'Instalação AC Split 12000 BTU', preco:55000, iva:14 },
    { id:3, nome:'Manutenção Preventiva', preco:15000, iva:14 },
    { id:4, nome:'Recarga de Gás R410A', preco:25000, iva:14 },
    { id:5, nome:'Diagnóstico Técnico', preco:8000, iva:14 },
  ];
}
