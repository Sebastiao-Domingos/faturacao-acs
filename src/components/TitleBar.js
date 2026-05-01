import React from 'react';
import { Minus, Square, X, Wind } from 'lucide-react';

export default function TitleBar() {
  const api = window.api || {};
  return (
    <div style={{
      height: 40, background: '#0c0e14',
      borderBottom: '1px solid #232736',
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between',
      paddingLeft: 16, WebkitAppRegion: 'drag',
      flexShrink: 0
    }}>
      <div style={{ display:'flex', alignItems:'center', gap: 8 }}>
        <Wind size={16} color="#4f8ef7"/>
        <span style={{ fontFamily:'Syne,sans-serif', fontSize:13, fontWeight:700, color:'#e8eaf0' }}>
          FaturaAC
        </span>
        <span style={{ fontSize:11, color:'#545870', marginLeft:4 }}>v1.0</span>
      </div>
      <div style={{ display:'flex', WebkitAppRegion:'no-drag' }}>
        {[
          { icon: <Minus size={14}/>, action: ()=>api.minimize?.(), hover:'#232736' },
          { icon: <Square size={12}/>, action: ()=>api.maximize?.(), hover:'#232736' },
          { icon: <X size={14}/>, action: ()=>api.close?.(), hover:'#c0392b' },
        ].map((btn, i) => (
          <button key={i} onClick={btn.action} style={{
            width:40, height:40, border:'none', background:'transparent',
            color:'#8b90a7', cursor:'pointer', display:'flex',
            alignItems:'center', justifyContent:'center',
            transition:'all 0.15s'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = btn.hover; e.currentTarget.style.color='#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#8b90a7'; }}
          >{btn.icon}</button>
        ))}
      </div>
    </div>
  );
}
