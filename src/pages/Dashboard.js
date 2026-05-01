import React, { useEffect, useState } from 'react';
import { Users, FileText, TrendingUp, Clock, Plus, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

function fmt(v) {
  return new Intl.NumberFormat('pt-AO', { minimumFractionDigits:2, maximumFractionDigits:2 }).format(v||0);
}

function badgeEstado(e) {
  const map = { 'Paga':'badge-green','Emitida':'badge-yellow','Cancelada':'badge-red' };
  return <span className={`badge ${map[e]||'badge-blue'}`}>{e}</span>;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div style={{ background:'#1a1e2a', border:'1px solid #232736', borderRadius:8, padding:'10px 14px' }}>
      <div style={{ fontSize:12, color:'#8b90a7', marginBottom:4 }}>{label}</div>
      <div style={{ fontSize:15, fontWeight:700, color:'#4f8ef7' }}>{fmt(payload[0].value)} Kz</div>
    </div>
  );
  return null;
};

export default function Dashboard({ navigate }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    (window.api?.getDashboard?.() || Promise.resolve(mockData())).then(setData);
  }, []);

  if (!data) return <div style={{ color:'#545870', padding:40 }}>A carregar...</div>;

  const chartData = MESES.map((m, i) => {
    const found = data.receitaMensal?.find(r => parseInt(r.mes) === i+1);
    return { mes: m, total: found?.total || 0 };
  });

  const stats = [
    { label:'Clientes', value: data.totalClientes, sub:'registados', icon: Users, color:'#4f8ef7' },
    { label:'Faturas este mês', value: data.faturasMes, sub:'emitidas', icon: FileText, color:'#3dd68c' },
    { label:'Receita do Mês', value: `${fmt(data.receitaMes)} Kz`, sub:'este mês', icon: TrendingUp, color:'#f7c94f', small:true },
    { label:'Pendentes', value: data.faturasPendentes, sub:'por receber', icon: Clock, color:'#f75f5f' },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Visão geral do negócio</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('nova-fatura')}>
          <Plus size={15}/> Nova Fatura
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="stat-card" style={{ '--accent-color': s.color }}>
              <Icon size={20} className="stat-icon"/>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ fontSize: s.small ? 18 : 26 }}>{s.value}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap:16 }}>
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15 }}>Receita Mensal {new Date().getFullYear()}</div>
            <div style={{ fontSize:12, color:'#8b90a7' }}>Kz</div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1e2a"/>
              <XAxis dataKey="mes" tick={{ fill:'#545870', fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'#545870', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Bar dataKey="total" fill="#4f8ef7" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15 }}>Últimas Faturas</div>
            <button onClick={() => navigate('faturas')} style={{ background:'none', border:'none', color:'#4f8ef7', cursor:'pointer', fontSize:12, display:'flex', alignItems:'center', gap:4 }}>
              Ver todas <ArrowRight size={12}/>
            </button>
          </div>
          {data.ultimasFaturas?.length ? (
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {data.ultimasFaturas.map((f, i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 12px', background:'#13161f', borderRadius:8 }}>
                  <div>
                    <div style={{ fontSize:12, fontWeight:600, color:'#e8eaf0' }}>{f.numero}</div>
                    <div style={{ fontSize:11, color:'#545870' }}>{f.cliente_nome}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    {badgeEstado(f.estado)}
                    <div style={{ fontSize:12, color:'#8b90a7', marginTop:3 }}>{fmt(f.total)} Kz</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding:'30px 10px' }}>
              <p>Nenhuma fatura emitida ainda</p>
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop:16, padding:'14px 20px', background:'rgba(79,142,247,0.08)', border:'1px solid rgba(79,142,247,0.2)', borderRadius:12 }}>
        <div style={{ fontSize:13, color:'#4f8ef7', fontWeight:600, marginBottom:2 }}>💡 Certificação AGT</div>
        <div style={{ fontSize:12, color:'#8b90a7' }}>
          Lembre-se: a partir de 1 Jan 2026 é obrigatório software certificado pela AGT. 
          Registe-se em <span style={{ color:'#4f8ef7' }}>portaldoparceiro.minfin.gov.ao</span> para iniciar o processo de validação.
        </div>
      </div>
    </div>
  );
}

function mockData() {
  return {
    totalClientes: 12, totalServicos: 8, faturasMes: 7,
    receitaMes: 980000, receitaAno: 4250000, faturasPendentes: 3,
    ultimasFaturas: [
      { numero:'FT 2025/0007', total:185000, estado:'Emitida', cliente_nome:'Empresa ABC Lda' },
      { numero:'FT 2025/0006', total:45000, estado:'Paga', cliente_nome:'João Silva' },
      { numero:'FT 2025/0005', total:220000, estado:'Paga', cliente_nome:'Tech Corp Angola' },
    ],
    receitaMensal: [
      { mes:'01', total:320000 },{ mes:'02', total:480000 },{ mes:'03', total:290000 },
      { mes:'04', total:620000 },{ mes:'05', total:980000 },
    ]
  };
}
