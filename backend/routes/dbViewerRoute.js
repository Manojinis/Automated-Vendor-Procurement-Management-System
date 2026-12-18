import express from 'express';
import { model, tables } from '../database.js';
const router = express.Router();
const visible = tables.filter(name => name !== 'User');
router.get('/api/db-view/collections', (req, res) => {
  res.json(visible.map(name => ({ name, count: model(name).countDocuments() })));
});
router.get('/api/db-view/data/:collectionName', async (req, res) => {
  const name = req.params.collectionName;
  if (!visible.includes(name)) return res.sendStatus(404);
  res.json(await model(name).find().limit(Math.min(500, Math.max(1, Number(req.query.limit) || 100))));
});
// Serve interactive Single-Page Database Viewer UI
router.get('/db', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SQLite Database Explorer</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #0f172a;
      --card-bg: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #38bdf8;
      --primary-hover: #0284c7;
      --accent: #818cf8;
      --green: #4ade80;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', sans-serif;
      background: var(--bg);
      color: var(--text);
      display: flex;
      height: 100vh;
      overflow: hidden;
    }
    aside {
      width: 280px;
      background: #0b132b;
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
    }
    .header {
      padding: 20px;
      border-bottom: 1px solid var(--border);
    }
    .header h1 {
      font-size: 16px;
      font-weight: 700;
      color: var(--primary);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .header p {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 4px;
    }
    .nav-list {
      flex: 1;
      overflow-y: auto;
      padding: 12px;
    }
    .nav-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 6px;
      cursor: pointer;
      font-size: 14px;
      color: var(--text-muted);
      transition: all 0.2s ease;
    }
    .nav-item:hover, .nav-item.active {
      background: var(--card-bg);
      color: var(--text);
    }
    .nav-item.active {
      border-left: 3px solid var(--primary);
      background: rgba(56, 189, 248, 0.1);
      color: var(--primary);
    }
    .badge {
      background: #1e293b;
      border: 1px solid var(--border);
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 12px;
      color: var(--accent);
    }
    main {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: var(--bg);
    }
    .top-bar {
      padding: 16px 24px;
      background: #0b132b;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .search-box {
      width: 300px;
      padding: 8px 14px;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text);
      font-size: 13px;
      outline: none;
    }
    .search-box:focus { border-color: var(--primary); }
    .content-area {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
    }
    .doc-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 16px;
      font-family: 'Fira Code', monospace;
      font-size: 13px;
      position: relative;
    }
    .doc-id {
      position: absolute;
      top: 12px;
      right: 16px;
      font-size: 11px;
      color: var(--green);
      background: rgba(74, 222, 128, 0.1);
      padding: 2px 8px;
      border-radius: 4px;
    }
    pre {
      white-space: pre-wrap;
      word-break: break-all;
      color: #e2e8f0;
    }
    .key { color: var(--primary); }
    .string { color: #f43f5e; }
    .number { color: #f59e0b; }
    .boolean { color: #a855f7; }
    .null { color: var(--text-muted); }
    .empty-state {
      text-align: center;
      margin-top: 80px;
      color: var(--text-muted);
    }
    .refresh-btn {
      background: var(--primary);
      color: #0f172a;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      font-size: 13px;
    }
    .refresh-btn:hover { background: var(--primary-hover); }
  </style>
</head>
<body>
  <aside>
    <div class="header">
      <h1>🗄️ Database Explorer</h1>
      <p>procurement_management</p>
    </div>
    <div class="nav-list" id="collections-list">
      <div style="padding: 12px; color: var(--text-muted);">Loading collections...</div>
    </div>
  </aside>
  <main>
    <div class="top-bar">
      <h2 id="active-collection-title" style="font-size: 16px;">Select a Collection</h2>
      <div style="display: flex; gap: 12px; align-items: center;">
        <input type="text" id="search-input" class="search-box" placeholder="Filter JSON documents..." onkeyup="filterDocs()">
        <button class="refresh-btn" onclick="loadCollections()">🔄 Refresh</button>
      </div>
    </div>
    <div class="content-area" id="docs-container">
      <div class="empty-state">Select a collection from the sidebar to view documents.</div>
    </div>
  </main>

  <script>
    let activeCollection = '';
    let currentDocs = [];

    async function loadCollections() {
      try {
        const res = await fetch('/api/db-view/collections');
        const collections = await res.json();
        const listEl = document.getElementById('collections-list');
        listEl.innerHTML = '';

        if (!collections.length) {
          listEl.innerHTML = '<div style="padding: 12px; color: var(--text-muted);">No collections found.</div>';
          return;
        }

        collections.forEach(col => {
          const item = document.createElement('div');
          item.className = 'nav-item' + (col.name === activeCollection ? ' active' : '');
          item.onclick = () => selectCollection(col.name);
          item.innerHTML = \`
            <span>📁 \${col.name}</span>
            <span class="badge">\${col.count}</span>
          \`;
          listEl.appendChild(item);
        });

        if (!activeCollection && collections.length > 0) {
          selectCollection(collections[0].name);
        }
      } catch (err) {
        console.error('Failed to load collections:', err);
      }
    }

    async function selectCollection(colName) {
      activeCollection = colName;
      document.getElementById('active-collection-title').innerText = '📁 Collection: ' + colName;
      document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.toggle('active', el.innerText.includes(colName));
      });

      const container = document.getElementById('docs-container');
      container.innerHTML = '<div class="empty-state">Loading documents...</div>';

      try {
        const res = await fetch('/api/db-view/data/' + colName);
        currentDocs = await res.json();
        renderDocs(currentDocs);
      } catch (err) {
        container.innerHTML = '<div class="empty-state" style="color: #f43f5e;">Failed to load documents.</div>';
      }
    }

    function syntaxHighlight(json) {
      if (typeof json !== 'string') {
        json = JSON.stringify(json, undefined, 2);
      }
      json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\\-]?\d+)?)/g, function (match) {
        let cls = 'number';
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'key';
          } else {
            cls = 'string';
          }
        } else if (/true|false/.test(match)) {
          cls = 'boolean';
        } else if (/null/.test(match)) {
          cls = 'null';
        }
        return '<span class="' + cls + '">' + match + '</span>';
      });
    }

    function renderDocs(docs) {
      const container = document.getElementById('docs-container');
      if (!docs || docs.length === 0) {
        container.innerHTML = '<div class="empty-state">No documents in this collection.</div>';
        return;
      }

      container.innerHTML = '';
      docs.forEach(doc => {
        const card = document.createElement('div');
        card.className = 'doc-card';
        const docId = doc._id ? (typeof doc._id === 'object' ? doc._id : doc._id) : '';
        card.innerHTML = \`
          \${docId ? '<div class="doc-id">ID: ' + docId + '</div>' : ''}
          <pre>\${syntaxHighlight(doc)}</pre>
        \`;
        container.appendChild(card);
      });
    }

    function filterDocs() {
      const query = document.getElementById('search-input').value.toLowerCase();
      if (!query) {
        renderDocs(currentDocs);
        return;
      }
      const filtered = currentDocs.filter(doc => JSON.stringify(doc).toLowerCase().includes(query));
      renderDocs(filtered);
    }

    loadCollections();
  </script>
</body>
</html>
  `);
});

export default router;
