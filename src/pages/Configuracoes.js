import React, { useEffect, useState } from 'react';
import { Save, Building2, Phone, Mail, MapPin, Hash } from 'lucide-react';

const PROVINCIAS = ['Luanda','Benguela','Huambo','Bié','Cabinda','Cunene','Huíla','Kuando Kubango','Kuanza Norte','Kuanza Sul','Lunda Norte','Lunda Sul','Malanje','Moxico','Namibe','Uíge','Zaire'];

export default function Configuracoes() {
  const [form, setForm] = useState({ nome:'', nif:'', telefone:'', email:'', endereco:'', municipio:'', provincia:'Luanda' });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (window.api?.getEmpresa?.() || Promise.resolve(mockEmpresa())).then(data => {
      if (data) setForm(f => ({ ...f, ...data }));
    });
  }, []);

  const save = async () => {
    setLoading(true);
    await (window.api?.saveEmpresa?.(form) || Promise.resolve());
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="fade-in" style={{ maxWidth: 680 }}>
      <div className="page-header">
        <div>
          <div className="page-title">Configurações</div>
          <div className="page-subtitle">Dados da empresa emissora de faturas</div>
        </div>
        <button className="btn btn-primary" onClick={save} disabled={loading}>
          <Save size={14}/> {loading ? 'A guardar...' : 'Guardar Alterações'}
        </button>
      </div>

      {saved && (
        <div style={{ background:'rgba(61,214,140,0.15)', border:'1px solid rgba(61,214,140,0.3)', borderRadius:8, padding:'10px 16px', marginBottom:16, color:'#3dd68c', fontSize:13 }}>
          ✓ Configurações guardadas com sucesso!
        </div>
      )}

      <div className="card" style={{ marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
          <Building2 size={16} color="#4f8ef7"/>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15 }}>Identificação da Empresa</div>
        </div>

        <div className="form-group">
          <label className="form-label">Nome da Empresa *</label>
          <input className="input" value={form.nome} onChange={f('nome')} placeholder="Ex: AC Service Angola Lda"/>
        </div>

        <div className="form-row form-row-2">
          <div className="form-group">
            <label className="form-label">NIF</label>
            <div style={{ position:'relative' }}>
              <Hash size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#545870' }}/>
              <input className="input" style={{ paddingLeft:28 }} value={form.nif} onChange={f('nif')} placeholder="Número de Identificação Fiscal"/>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Telefone</label>
            <div style={{ position:'relative' }}>
              <Phone size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#545870' }}/>
              <input className="input" style={{ paddingLeft:28 }} value={form.telefone} onChange={f('telefone')} placeholder="9XX XXX XXX"/>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <div style={{ position:'relative' }}>
            <Mail size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#545870' }}/>
            <input className="input" style={{ paddingLeft:28 }} value={form.email} onChange={f('email')} placeholder="geral@empresa.ao"/>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
          <MapPin size={16} color="#4f8ef7"/>
          <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15 }}>Localização</div>
        </div>

        <div className="form-group">
          <label className="form-label">Endereço</label>
          <input className="input" value={form.endereco} onChange={f('endereco')} placeholder="Rua, número, bairro"/>
        </div>

        <div className="form-row form-row-2">
          <div className="form-group">
            <label className="form-label">Município</label>
            <input className="input" value={form.municipio} onChange={f('municipio')} placeholder="Ex: Luanda, Viana, Cacuaco..."/>
          </div>
          <div className="form-group">
            <label className="form-label">Província</label>
            <select className="select" value={form.provincia} onChange={f('provincia')}>
              {PROVINCIAS.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Info AGT */}
      <div style={{ padding:'16px 20px', background:'rgba(247,201,79,0.08)', border:'1px solid rgba(247,201,79,0.2)', borderRadius:12 }}>
        <div style={{ fontSize:13, color:'#f7c94f', fontWeight:600, marginBottom:8 }}>⚠️ Certificação AGT — Passos Seguintes</div>
        <div style={{ fontSize:12, color:'#8b90a7', lineHeight:1.7 }}>
          1. Acede a <span style={{ color:'#4f8ef7' }}>portaldoparceiro.minfin.gov.ao</span> e regista-te como Produtor de Software.<br/>
          2. Gera um par de chaves RSA (mínimo 2048 bits) e submete a chave pública.<br/>
          3. Integra a API da AGT: <span style={{ color:'#4f8ef7', fontFamily:'monospace', fontSize:11 }}>POST sifphml.minfin.gov.ao/sigt/fe/v1/registarFactura</span><br/>
          4. Após aprovação, adiciona o número de certificado <span style={{ color:'#f7c94f' }}>N/AGT/ANO</span> nas faturas.
        </div>
      </div>
    </div>
  );
}

function mockEmpresa() {
  return { nome:'AC Service Angola Lda', nif:'', telefone:'', email:'', endereco:'', municipio:'Luanda', provincia:'Luanda' };
}
