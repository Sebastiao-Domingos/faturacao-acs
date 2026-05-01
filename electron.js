const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const Database = require('better-sqlite3');
const fs = require('fs');

let mainWindow;
let db;

const DB_PATH = path.join(app.getPath('userData'), 'faturacao.db');

function initDatabase() {
  db = new Database(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS empresa (
      id INTEGER PRIMARY KEY,
      nome TEXT, nif TEXT, endereco TEXT, telefone TEXT, email TEXT,
      logo TEXT, morada TEXT, municipio TEXT, provincia TEXT
    );

    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL, nif TEXT, telefone TEXT, email TEXT,
      endereco TEXT, municipio TEXT, tipo TEXT DEFAULT 'Particular',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS servicos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo TEXT UNIQUE, nome TEXT NOT NULL, descricao TEXT,
      preco REAL NOT NULL, unidade TEXT DEFAULT 'UN', categoria TEXT,
      iva REAL DEFAULT 14
    );

    CREATE TABLE IF NOT EXISTS faturas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero TEXT UNIQUE NOT NULL, serie TEXT DEFAULT 'FT',
      cliente_id INTEGER, data TEXT, data_vencimento TEXT,
      subtotal REAL, iva REAL, total REAL,
      estado TEXT DEFAULT 'Emitida',
      observacoes TEXT, forma_pagamento TEXT DEFAULT 'Transferência',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(cliente_id) REFERENCES clientes(id)
    );

    CREATE TABLE IF NOT EXISTS fatura_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fatura_id INTEGER, servico_id INTEGER,
      descricao TEXT, quantidade REAL, preco_unitario REAL,
      iva REAL, subtotal REAL,
      FOREIGN KEY(fatura_id) REFERENCES faturas(id),
      FOREIGN KEY(servico_id) REFERENCES servicos(id)
    );

    CREATE TABLE IF NOT EXISTS contador_faturas (
      serie TEXT PRIMARY KEY, ultimo_numero INTEGER DEFAULT 0, ano INTEGER
    );
  `);

  // Seed empresa default
  const emp = db.prepare('SELECT id FROM empresa WHERE id=1').get();
  if (!emp) {
    db.prepare(`INSERT INTO empresa (id,nome,nif,telefone,email,endereco,municipio,provincia)
      VALUES (1,'Minha Empresa AC Lda','','','','','Luanda','Luanda')`).run();
  }

  // Seed serviços típicos de AC
  const srv = db.prepare('SELECT COUNT(*) as c FROM servicos').get();
  if (srv.c === 0) {
    const insert = db.prepare(`INSERT INTO servicos (codigo,nome,descricao,preco,categoria,iva) VALUES (?,?,?,?,?,?)`);
    const servicos = [
      ['SRV001','Instalação AC Split 9000 BTU','Instalação completa de AC Split 9000 BTU',45000,'Instalação',14],
      ['SRV002','Instalação AC Split 12000 BTU','Instalação completa de AC Split 12000 BTU',55000,'Instalação',14],
      ['SRV003','Instalação AC Split 18000 BTU','Instalação completa de AC Split 18000 BTU',65000,'Instalação',14],
      ['SRV004','Manutenção Preventiva','Limpeza e revisão geral do sistema AC',15000,'Manutenção',14],
      ['SRV005','Recarga de Gás R410A','Recarga de gás refrigerante R410A',25000,'Manutenção',14],
      ['SRV006','Diagnóstico Técnico','Visita técnica e diagnóstico do equipamento',8000,'Diagnóstico',14],
      ['SRV007','Substituição de Filtros','Substituição e limpeza de filtros',5000,'Manutenção',14],
      ['SRV008','Reparação de Placa Electrónica','Reparação ou substituição de placa',35000,'Reparação',14],
    ];
    servicos.forEach(s => insert.run(...s));
  }
}

function getNextNumeroFatura(serie = 'FT') {
  const ano = new Date().getFullYear();
  let contador = db.prepare('SELECT * FROM contador_faturas WHERE serie=?').get(serie);
  if (!contador || contador.ano !== ano) {
    db.prepare('INSERT OR REPLACE INTO contador_faturas (serie,ultimo_numero,ano) VALUES (?,0,?)').run(serie, ano);
    contador = { ultimo_numero: 0 };
  }
  const novo = contador.ultimo_numero + 1;
  db.prepare('UPDATE contador_faturas SET ultimo_numero=? WHERE serie=?').run(novo, serie);
  return `${serie} ${ano}/${String(novo).padStart(4,'0')}`;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280, height: 800, minWidth: 1024, minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false
    },
    titleBarStyle: 'hidden',
    frame: false,
    backgroundColor: '#0f1117',
    icon: path.join(__dirname, 'public', 'icon.png')
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(path.join(__dirname, 'build', 'index.html'));
  }
}

app.whenReady().then(() => {
  initDatabase();
  createWindow();
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

// ==================== IPC HANDLERS ====================

// Empresa
ipcMain.handle('get-empresa', () => db.prepare('SELECT * FROM empresa WHERE id=1').get());
ipcMain.handle('save-empresa', (_, data) => {
  db.prepare(`UPDATE empresa SET nome=?,nif=?,telefone=?,email=?,endereco=?,municipio=?,provincia=? WHERE id=1`)
    .run(data.nome,data.nif,data.telefone,data.email,data.endereco,data.municipio,data.provincia);
  return { success: true };
});

// Clientes
ipcMain.handle('get-clientes', (_, search) => {
  if (search) return db.prepare("SELECT * FROM clientes WHERE nome LIKE ? OR nif LIKE ? ORDER BY nome").all(`%${search}%`,`%${search}%`);
  return db.prepare('SELECT * FROM clientes ORDER BY nome').all();
});
ipcMain.handle('save-cliente', (_, data) => {
  if (data.id) {
    db.prepare(`UPDATE clientes SET nome=?,nif=?,telefone=?,email=?,endereco=?,municipio=?,tipo=? WHERE id=?`)
      .run(data.nome,data.nif,data.telefone,data.email,data.endereco,data.municipio,data.tipo,data.id);
    return { id: data.id };
  }
  const r = db.prepare(`INSERT INTO clientes (nome,nif,telefone,email,endereco,municipio,tipo) VALUES (?,?,?,?,?,?,?)`)
    .run(data.nome,data.nif,data.telefone,data.email,data.endereco,data.municipio,data.tipo||'Particular');
  return { id: r.lastInsertRowid };
});
ipcMain.handle('delete-cliente', (_, id) => { db.prepare('DELETE FROM clientes WHERE id=?').run(id); return {success:true}; });

// Serviços
ipcMain.handle('get-servicos', (_, search) => {
  if (search) return db.prepare("SELECT * FROM servicos WHERE nome LIKE ? OR codigo LIKE ? ORDER BY categoria,nome").all(`%${search}%`,`%${search}%`);
  return db.prepare('SELECT * FROM servicos ORDER BY categoria,nome').all();
});
ipcMain.handle('save-servico', (_, data) => {
  if (data.id) {
    db.prepare(`UPDATE servicos SET codigo=?,nome=?,descricao=?,preco=?,unidade=?,categoria=?,iva=? WHERE id=?`)
      .run(data.codigo,data.nome,data.descricao,data.preco,data.unidade||'UN',data.categoria,data.iva||14,data.id);
    return { id: data.id };
  }
  const r = db.prepare(`INSERT INTO servicos (codigo,nome,descricao,preco,unidade,categoria,iva) VALUES (?,?,?,?,?,?,?)`)
    .run(data.codigo,data.nome,data.descricao,data.preco,data.unidade||'UN',data.categoria,data.iva||14);
  return { id: r.lastInsertRowid };
});
ipcMain.handle('delete-servico', (_, id) => { db.prepare('DELETE FROM servicos WHERE id=?').run(id); return {success:true}; });

// Faturas
ipcMain.handle('get-faturas', (_, filters) => {
  let q = `SELECT f.*, c.nome as cliente_nome, c.nif as cliente_nif 
    FROM faturas f LEFT JOIN clientes c ON f.cliente_id=c.id`;
  const params = [];
  if (filters?.search) {
    q += ` WHERE (f.numero LIKE ? OR c.nome LIKE ?)`;
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }
  q += ' ORDER BY f.created_at DESC';
  return db.prepare(q).all(...params);
});

ipcMain.handle('get-fatura', (_, id) => {
  const fatura = db.prepare(`SELECT f.*, c.nome as cliente_nome, c.nif as cliente_nif, 
    c.telefone as cliente_tel, c.email as cliente_email, c.endereco as cliente_endereco
    FROM faturas f LEFT JOIN clientes c ON f.cliente_id=c.id WHERE f.id=?`).get(id);
  if (fatura) fatura.items = db.prepare('SELECT * FROM fatura_items WHERE fatura_id=?').all(id);
  return fatura;
});

ipcMain.handle('save-fatura', (_, data) => {
  const numero = data.numero || getNextNumeroFatura(data.serie || 'FT');
  const stmt = db.transaction(() => {
    let faturaId = data.id;
    if (data.id) {
      db.prepare(`UPDATE faturas SET cliente_id=?,data=?,data_vencimento=?,subtotal=?,iva=?,total=?,
        estado=?,observacoes=?,forma_pagamento=? WHERE id=?`)
        .run(data.cliente_id,data.data,data.data_vencimento,data.subtotal,data.iva_total,data.total,
          data.estado,data.observacoes,data.forma_pagamento,data.id);
      db.prepare('DELETE FROM fatura_items WHERE fatura_id=?').run(data.id);
    } else {
      const r = db.prepare(`INSERT INTO faturas (numero,serie,cliente_id,data,data_vencimento,subtotal,iva,total,estado,observacoes,forma_pagamento)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        .run(numero,data.serie||'FT',data.cliente_id,data.data,data.data_vencimento,
          data.subtotal,data.iva_total,data.total,data.estado||'Emitida',data.observacoes,data.forma_pagamento||'Transferência');
      faturaId = r.lastInsertRowid;
    }
    (data.items||[]).forEach(item => {
      db.prepare(`INSERT INTO fatura_items (fatura_id,servico_id,descricao,quantidade,preco_unitario,iva,subtotal) VALUES (?,?,?,?,?,?,?)`)
        .run(faturaId,item.servico_id||null,item.descricao,item.quantidade,item.preco_unitario,item.iva||14,item.subtotal);
    });
    return { id: faturaId, numero };
  });
  return stmt();
});

ipcMain.handle('update-estado-fatura', (_, { id, estado }) => {
  db.prepare('UPDATE faturas SET estado=? WHERE id=?').run(estado, id);
  return { success: true };
});

ipcMain.handle('delete-fatura', (_, id) => {
  db.prepare('DELETE FROM fatura_items WHERE fatura_id=?').run(id);
  db.prepare('DELETE FROM faturas WHERE id=?').run(id);
  return { success: true };
});

// Dashboard/Relatórios
ipcMain.handle('get-dashboard', () => {
  const hoje = new Date().toISOString().split('T')[0];
  const mesAtual = hoje.slice(0,7);
  const anoAtual = hoje.slice(0,4);
  return {
    totalClientes: db.prepare('SELECT COUNT(*) as c FROM clientes').get().c,
    totalServicos: db.prepare('SELECT COUNT(*) as c FROM servicos').get().c,
    faturasMes: db.prepare("SELECT COUNT(*) as c FROM faturas WHERE data LIKE ?").get(`${mesAtual}%`).c,
    receitaMes: db.prepare("SELECT COALESCE(SUM(total),0) as s FROM faturas WHERE data LIKE ? AND estado!='Cancelada'").get(`${mesAtual}%`).s,
    receitaAno: db.prepare("SELECT COALESCE(SUM(total),0) as s FROM faturas WHERE data LIKE ? AND estado!='Cancelada'").get(`${anoAtual}%`).s,
    faturasPendentes: db.prepare("SELECT COUNT(*) as c FROM faturas WHERE estado='Emitida'").get().c,
    ultimasFaturas: db.prepare(`SELECT f.numero, f.total, f.estado, f.data, c.nome as cliente_nome 
      FROM faturas f LEFT JOIN clientes c ON f.cliente_id=c.id ORDER BY f.created_at DESC LIMIT 5`).all(),
    receitaMensal: db.prepare(`SELECT strftime('%m',data) as mes, SUM(total) as total 
      FROM faturas WHERE data LIKE ? AND estado!='Cancelada' GROUP BY mes ORDER BY mes`)
      .all(`${anoAtual}%`)
  };
});

// Window controls
ipcMain.on('window-minimize', () => mainWindow.minimize());
ipcMain.on('window-maximize', () => mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize());
ipcMain.on('window-close', () => mainWindow.close());
