import React from 'react';
import { LayoutDashboard, Users, Wrench, FileText, PlusCircle, Settings, Wind } from 'lucide-react';

const links = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'faturas', label: 'Faturas', icon: FileText },
  { id: 'nova-fatura', label: 'Nova Fatura', icon: PlusCircle, accent: true },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'servicos', label: 'Serviços', icon: Wrench },
  { id: 'configuracoes', label: 'Configurações', icon: Settings, bottom: true },
];

export default function Sidebar({ current, navigate }) {
  const top = links.filter(l => !l.bottom);
  const bot = links.filter(l => l.bottom);

  const NavItem = ({ link }) => {
    const Icon = link.icon;
    const active = current === link.id;
    return (
      <button onClick={() => navigate(link.id)} style={{
        width: '100%', display:'flex', alignItems:'center', gap:10,
        padding: '10px 14px', border:'none', borderRadius: 8,
        background: link.accent
          ? 'rgba(79,142,247,0.15)'
          : active ? 'rgba(255,255,255,0.06)' : 'transparent',
        color: link.accent ? '#4f8ef7' : active ? '#e8eaf0' : '#8b90a7',
        cursor:'pointer', fontSize:13, fontWeight: active || link.accent ? 600 : 400,
        fontFamily: 'DM Sans, sans-serif',
        transition:'all 0.15s',
        borderLeft: active ? '2px solid #4f8ef7' : '2px solid transparent',
        marginBottom: 2,
      }}
      onMouseEnter={e => { if(!active && !link.accent) { e.currentTarget.style.background='rgba(255,255,255,0.04)'; e.currentTarget.style.color='#e8eaf0'; }}}
      onMouseLeave={e => { if(!active && !link.accent) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#8b90a7'; }}}
      >
        <Icon size={16}/>
        <span>{link.label}</span>
      </button>
    );
  };

  return (
    <aside style={{
      width: 210, background:'#0f1117',
      borderRight:'1px solid #232736',
      display:'flex', flexDirection:'column',
      padding:'16px 12px', flexShrink:0
    }}>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:10, color:'#545870', textTransform:'uppercase', letterSpacing:'0.8px', padding:'0 4px 10px', fontWeight:600 }}>
          Menu Principal
        </div>
        {top.map(l => <NavItem key={l.id} link={l}/>)}
      </div>
      <div>
        {bot.map(l => <NavItem key={l.id} link={l}/>)}
        <div style={{ marginTop:12, padding:'12px 14px', borderRadius:8, background:'rgba(61,214,140,0.07)', border:'1px solid rgba(61,214,140,0.15)' }}>
          <div style={{ fontSize:10, color:'#3dd68c', fontWeight:700, marginBottom:2 }}>AGT Pendente</div>
          <div style={{ fontSize:11, color:'#545870' }}>Certificação em curso</div>
        </div>
      </div>
    </aside>
  );
}
