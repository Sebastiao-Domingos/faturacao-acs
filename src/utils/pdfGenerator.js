import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { fmtData } from './formatters';

export function gerarPDFFatura(fatura, empresa) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;

  // ── Fundo cabeçalho
  doc.setFillColor(12, 14, 20);
  doc.rect(0, 0, W, 48, 'F');

  // Nome da empresa
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text(empresa?.nome || 'Empresa AC Lda', 14, 18);

  // Info empresa
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(139, 144, 167);
  const infoEmp = [
    empresa?.nif ? `NIF: ${empresa.nif}` : '',
    empresa?.endereco || '',
    empresa?.telefone || '',
    empresa?.email || '',
  ].filter(Boolean).join('  |  ');
  doc.text(infoEmp, 14, 26);

  // Número da fatura (canto direito)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(79, 142, 247);
  doc.text('FATURA', W - 14, 18, { align: 'right' });
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(fatura.numero || '', W - 14, 27, { align: 'right' });

  // ── Secção dados
  doc.setFillColor(22, 25, 35);
  doc.rect(0, 48, W, 38, 'F');

  // Dados do cliente
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(84, 88, 112);
  doc.text('CLIENTE', 14, 57);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(232, 234, 240);
  doc.text(fatura.cliente_nome || 'Cliente não especificado', 14, 64);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(139, 144, 167);
  if (fatura.cliente_nif) doc.text(`NIF: ${fatura.cliente_nif}`, 14, 70);
  if (fatura.cliente_endereco) doc.text(fatura.cliente_endereco, 14, 76);

  // Dados da fatura (direita)
  const infoFatura = [
    ['Data de Emissão', fmtData(fatura.data)],
    ['Vencimento', fmtData(fatura.data_vencimento)],
    ['Forma de Pagamento', fatura.forma_pagamento || '—'],
    ['Estado', fatura.estado || '—'],
  ];

  let yInfo = 57;
  infoFatura.forEach(([label, val]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(84, 88, 112);
    doc.text(label, W - 80, yInfo);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(232, 234, 240);
    doc.text(val, W - 14, yInfo, { align: 'right' });
    yInfo += 7;
  });

  // ── Tabela de itens
  const tableBody = (fatura.items || []).map(item => {
    const base = item.quantidade * item.preco_unitario;
    const ivaVal = base * ((item.iva || 14) / 100);
    return [
      item.descricao || '',
      item.quantidade?.toString() || '1',
      formatKz(item.preco_unitario),
      `${item.iva || 14}%`,
      formatKz(ivaVal),
      formatKz(item.subtotal),
    ];
  });

  autoTable(doc, {
    startY: 92,
    head: [['Descrição', 'Qtd', 'Preço Unit.', 'IVA %', 'IVA (Kz)', 'Total (Kz)']],
    body: tableBody,
    theme: 'grid',
    styles: {
      font: 'helvetica', fontSize: 9,
      textColor: [139, 144, 167],
      fillColor: [19, 22, 31],
      lineColor: [35, 39, 54], lineWidth: 0.3,
      cellPadding: 5,
    },
    headStyles: {
      fillColor: [26, 30, 42], textColor: [84, 88, 112],
      fontStyle: 'bold', fontSize: 8,
    },
    alternateRowStyles: { fillColor: [22, 25, 35] },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { halign: 'center', cellWidth: 15 },
      2: { halign: 'right', cellWidth: 28 },
      3: { halign: 'center', cellWidth: 18 },
      4: { halign: 'right', cellWidth: 25 },
      5: { halign: 'right', cellWidth: 28, textColor: [232, 234, 240], fontStyle: 'bold' },
    },
  });

  const finalY = doc.lastAutoTable.finalY + 6;

  // ── Totais
  const totaisX = W - 70;
  const totaisW = 56;

  doc.setFillColor(22, 25, 35);
  doc.roundedRect(totaisX - 4, finalY, totaisW + 8, 42, 3, 3, 'F');

  const linhaTotal = (label, valor, destaque = false) => {
    return [label, valor, destaque];
  };
  const totaisLinhas = [
    linhaTotal('Subtotal:', formatKz(fatura.subtotal)),
    linhaTotal(`IVA (14%):`, formatKz(fatura.iva)),
    linhaTotal('TOTAL:', formatKz(fatura.total), true),
  ];

  let yT = finalY + 9;
  totaisLinhas.forEach(([label, val, destaque]) => {
    doc.setFontSize(destaque ? 11 : 9);
    doc.setFont('helvetica', destaque ? 'bold' : 'normal');
    doc.setTextColor(destaque ? 79 : 139, destaque ? 142 : 144, destaque ? 247 : 167);
    doc.text(label, totaisX, yT);
    doc.setTextColor(destaque ? 232 : 139, destaque ? 234 : 144, destaque ? 240 : 167);
    doc.text(val, W - 14, yT, { align: 'right' });
    yT += destaque ? 10 : 8;
  });

  // ── Rodapé
  const rodapeY = 280;
  doc.setDrawColor(35, 39, 54);
  doc.line(14, rodapeY, W - 14, rodapeY);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(84, 88, 112);
  doc.text('Processado por programa validado — Aguardando certificação AGT', W / 2, rodapeY + 6, { align: 'center' });

  if (fatura.observacoes) {
    doc.setFontSize(8);
    doc.text(`Observações: ${fatura.observacoes}`, 14, rodapeY + 12);
  }

  return doc;
}

function formatKz(v) {
  return new Intl.NumberFormat('pt-AO', { minimumFractionDigits: 2 }).format(v || 0) + ' Kz';
}
