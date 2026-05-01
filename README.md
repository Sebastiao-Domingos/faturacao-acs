# FaturaAC 🌬️
**Sistema de Faturação para Empresas de Montagem e Manutenção de Ar Condicionado**  
Desenvolvido para Angola · Compatível com requisitos AGT 2026

---

## 📋 Funcionalidades
- ✅ Emissão de faturas com numeração automática (`FT YYYY/XXXX`)
- ✅ Gestão de clientes (particulares e empresas)
- ✅ Catálogo de serviços tipicos de AC (instalação, manutenção, recarga de gás, etc.)
- ✅ Geração de PDF profissional por fatura
- ✅ Dashboard com receita mensal, gráficos e resumo
- ✅ Cálculo automático de IVA (0%, 5%, 7%, 14%)
- ✅ Base de dados local SQLite (sem necessidade de internet)
- ⏳ Integração AGT API (em desenvolvimento — aguarda certificação)

---

## 🚀 Instalação e Arranque

### Pré-requisitos
- **Node.js** v18 ou superior → [nodejs.org](https://nodejs.org)
- **npm** v9+

### Passos
```bash
# 1. Clonar o repositório
git clone https://github.com/SEU-USER/faturacao-ac.git
cd faturacao-ac

# 2. Instalar dependências
npm install

# 3. Arrancar em modo desenvolvimento
npm start
```

O comando `npm start` abre o React em `localhost:3000` e lança o Electron automaticamente.

---

## 📦 Dependências Principais

### Runtime
| Pacote | Versão | Função |
|---|---|---|
| `electron` | ^29 | Framework Desktop Windows/Mac/Linux |
| `react` | ^18 | Interface do utilizador |
| `react-dom` | ^18 | Renderização React |
| `better-sqlite3` | ^9 | Base de dados local SQLite |
| `jspdf` | ^2.5 | Geração de PDFs |
| `jspdf-autotable` | ^3.8 | Tabelas em PDF |
| `recharts` | ^2.12 | Gráficos do dashboard |
| `lucide-react` | ^0.363 | Ícones |
| `date-fns` | ^3.3 | Utilitários de datas |
| `electron-store` | ^8 | Armazenamento de configurações |

### Desenvolvimento
| Pacote | Função |
|---|---|
| `react-scripts` | Build e dev server React |
| `concurrently` | Correr React e Electron em paralelo |
| `wait-on` | Esperar o React iniciar antes do Electron |
| `electron-builder` | Empacotar `.exe` para Windows |

---

## 🏗️ Estrutura do Projecto

```
faturacao-ac/
├── electron.js          # Processo principal Electron + IPC handlers
├── preload.js           # Bridge segura entre Electron e React
├── package.json         # Dependências e scripts
├── public/
│   └── index.html       # HTML base do React
└── src/
    ├── index.js         # Entry point React
    ├── App.js           # Routing principal (sem react-router)
    ├── App.css          # Estilos globais (design dark theme)
    ├── components/
    │   ├── Sidebar.js   # Navegação lateral
    │   └── TitleBar.js  # Barra de título personalizada
    ├── pages/
    │   ├── Dashboard.js     # Visão geral + gráficos
    │   ├── Faturas.js       # Listagem de faturas
    │   ├── NovaFatura.js    # Editor de fatura
    │   ├── Clientes.js      # Gestão de clientes
    │   ├── Servicos.js      # Catálogo de serviços
    │   └── Configuracoes.js # Dados da empresa
    ├── utils/
    │   ├── formatters.js    # Formatação de moeda, datas, totais
    │   └── pdfGenerator.js  # Geração de PDF com jsPDF
    └── db/                  # (reservado para migrações futuras)
```

---

## 🏠 Build para Produção (`.exe` Windows)

```bash
npm run build
```

Gera o instalador em `dist/FaturaAC Setup X.X.X.exe`.

---

## 🔒 Certificação AGT (Angola — obrigatório a partir de Jan 2026)

Para obter certificação oficial da AGT:
1. Registar em [portaldoparceiro.minfin.gov.ao](https://portaldoparceiro.minfin.gov.ao)
2. Gerar par de chaves RSA 2048-bit
3. Submeter chave pública e aguardar validação
4. Integrar endpoint: `POST https://sifp.minfin.gov.ao/sigt/fe/v1/registarFactura`
5. Adicionar número de certificado `N/AGT/ANO` em todas as faturas

Legislação: **DP nº 71/25** e **DE nº 2683/25**

---

## 📄 Licença
MIT — livre para uso comercial e modificação.
