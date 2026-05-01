// Formata valor em Kwanzas
export function fmtKz(value) {
  return new Intl.NumberFormat('pt-AO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0) + ' Kz';
}

// Formata data ISO para pt-AO
export function fmtData(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// Data de hoje em formato YYYY-MM-DD
export function hoje() {
  return new Date().toISOString().split('T')[0];
}

// Data daqui a N dias
export function daquiADias(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

// Badge de estado da fatura
export function badgeEstado(estado) {
  const map = {
    Paga: 'badge-green',
    Emitida: 'badge-yellow',
    Cancelada: 'badge-red',
    Rascunho: 'badge-blue',
  };
  return { className: map[estado] || 'badge-blue', label: estado };
}

// Calcula totais de itens de fatura
export function calcularTotais(items) {
  const subtotal = items.reduce((s, i) => s + (i.subtotal || 0), 0);
  const iva_total = items.reduce((s, i) => {
    const base = i.quantidade * i.preco_unitario;
    return s + base * ((i.iva || 14) / 100);
  }, 0);
  const total = subtotal + iva_total;
  return { subtotal, iva_total, total };
}
