export const createPopoutWindow = (streamName = "Race") => {
  const popoutWindow = window.open(
    "",
    "leaderboard",
    "width=700,height=820,scrollbars=yes,resizable=yes,status=no,location=no,toolbar=no,menubar=no"
  );

  if (!popoutWindow) {
    throw new Error("Pop-up blocked! Please allow pop-ups for this site.");
  }

  popoutWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Live Leaderboard - ${streamName}</title>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      
      <!-- Load fonts -->
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Roboto:wght@400;500;700&family=Montserrat:wght@400;600;700&display=swap" rel="stylesheet">
      <style>
        /* Reset & base */
        :root{
          --bg:#0b1020;
          --card:#0f1724;
          --muted:#9aa4b2;
          --accent:#2563eb;
          --accent-2:#fbbf24;
          --surface: rgba(255,255,255,0.04);
        }
        html,body{
        height:100%; 
        margin:0; 
        font-family: 'Roboto', sans-serif;
         background:linear-gradient(180deg,var(--bg), #05060a); 
         color:#e6eef8;}
        a{color:inherit}

        .container {
          max-width: 960px;
          margin: 16px auto;
          padding: 16px;
        }

        .header {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          margin-bottom: 12px;
        }

          /* Fonts */
    .font-bebas { font-family: 'Bebas Neue', cursive; }
    .font-roboto { font-family: 'Roboto', sans-serif; }
    .font-montserrat { font-family: 'Montserrat', sans-serif; }


        .title {
          display:flex;
          align-items:center;
          gap:10px;
        }

        .title h1{
          font-size:20px;
          margin:0;
          color:#ffffff;
          letter-spacing: -0.2px;
           font-family:'Bebas Neue', cursive;
        }

        .title .sub {
          font-size:12px;
          color:var(--muted);
          font-family:'Bebas Neue', cursive;
        }

        .status {
          display:flex;
          align-items:center;
          gap:8px;
          font-size:13px;
          color:var(--muted);
          font-family:'Roboto', sans-serif;
        }

        .status-dot {
          width:10px;
          height:10px;
          border-radius:50%;
          background:#f59e0b;
          box-shadow: none;
          transition: all 300ms ease;
        }
        .status-connected { background: #10b981; box-shadow: 0 0 6px rgba(16,185,129,0.22); }
        .status-error { background: #ef4444; box-shadow: 0 0 6px rgba(239,68,68,0.22); }
        .status-connecting { background: #f59e0b; box-shadow: 0 0 6px rgba(245,158,11,0.12); }

        .card {
          background: var(--card);
          border-radius:10px;
          border:1px solid rgba(255,255,255,0.04);
          padding:12px;
          box-shadow: 0 6px 22px rgba(2,6,23,0.6);
        }

        .stats {
          display:flex;
          gap:10px;
          margin:12px 0;
          flex-wrap:wrap;
        }

        .stat {
          min-width:110px;
          flex:1;
          padding:10px;
          background: var(--surface);
          border-radius:8px;
        }
        .stat .val { font-weight:700; font-size:18px; color:#dbeafe; font-family:'Roboto', sans-serif; }
        .stat .label { font-size:11px; color:var(--muted); margin-top:4px; font-family:'Roboto', sans-serif; }

        .leaderboard-wrap {
          margin-top:8px;
        }

        table {
          width:100%;
          border-collapse:collapse;
          font-size:14px;
          color:#e6eef8;
        }
        thead th {
          text-align:left;
          padding:12px;
          font-size:12px;
          color:var(--muted);
          text-transform:uppercase;
          letter-spacing:0.6px;
           font-family:'Bebas Neue', cursive;
          border-bottom:1px solid rgba(255,255,255,0.04);
          background: linear-gradient(180deg, rgba(255,255,255,0.02), transparent);
        }
        tbody tr {
          transition: background 240ms ease, transform 200ms ease;
        }
        tbody tr:hover {
          background: rgba(255,255,255,0.02);
          transform: translateY(-2px);
        }
        tbody td {
          padding:12px;
          border-bottom:1px solid rgba(255,255,255,0.02);
          font-family:'Montserrat', sans-serif;
        }

        .position {
          font-weight:800;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, "Roboto Mono", monospace;
          width:72px;
        }

        .driver {
          font-weight:700;
          font-family:'Montserrat', sans-serif;
        }
        .team { color:var(--muted); font-size:13px; }
        .lap { color:#a5b4fc; font-weight:600; font-family: ui-monospace, monospace; }
        .status-badge {
          display:inline-block;
          padding:6px 10px;
          font-size:12px;
          border-radius:999px;
          font-weight:700;
        }
        .in-track { background: #10b981; color:#021014; }
        .pit-stop { background:#fbbf24; color:#081108; }
        .finished { background:#60a5fa; color:#021228; }
        .injured { background:#fb7185; color:#2b0610; }

        /* subtle highlight for updated rows */
        .highlight {
          background: linear-gradient(90deg, rgba(251,191,36,0.08), rgba(249,115,22,0.04));
          box-shadow: inset 4px 0 0 rgba(251,191,36,0.12);
          transition: background 900ms ease;
        }

        /* podium markers */
        .podium-1 { border-left:4px solid #fbbf24; }
        .podium-2 { border-left:4px solid #9ca3af; }
        .podium-3 { border-left:4px solid #ea580c; }

        .empty {
          text-align:center;
          padding:40px 12px;
          color:var(--muted);
        }

        /* Injured driver subtle glow */
    .driver.injured-glow {
      color:#fca5a5; /* soft red */
      text-shadow:0 0 6px rgba(239,68,68,0.6);
    }

        .refresh {
          position:fixed;
          right:18px;
          top:18px;
          background: rgba(37,99,235,0.9);
          color:white;
          padding:8px 12px;
          border-radius:999px;
          font-weight:700;
          font-size:13px;
          opacity:0;
          transform: translateY(-6px);
          transition: all 320ms ease;
        }
        .refresh.show { opacity:1; transform: translateY(0); }

        @media (max-width:720px) {
          .container { padding:12px; }
          thead { display:none; }
          table, tbody, tr, td { display:block; width:100%; }
          tbody tr { margin-bottom:12px; border-radius:8px; overflow:hidden; background:var(--surface); }
          td { padding:12px; border-bottom:none; }
          .position { display:inline-block; margin-bottom:8px; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="title">
            <div>
              <h1>Live Leaderboard</h1>
              <div class="sub">${streamName}</div>
            </div>
          </div>
          <div class="status">
            <div id="statusDot" class="status-dot status-connecting"></div>
            <div id="statusText">Connecting...</div>
          </div>
        </div>

        <div class="card">
          <div id="statsBar" class="stats" style="display:none;">
            <div class="stat">
              <div class="val" id="totalDrivers">0</div>
              <div class="label">Total</div>
            </div>
            <div class="stat">
              <div class="val" id="inTrack">0</div>
              <div class="label">Racing</div>
            </div>
            <div class="stat">
              <div class="val" id="inPit">0</div>
              <div class="label">Pit Stop</div>
            </div>
            <div class="stat">
              <div class="val" id="finished">0</div>
              <div class="label">Finished</div>
            </div>
          </div>

          <div class="leaderboard-wrap" id="leaderboardContent">
            <div class="empty">Loading leaderboard…</div>
          </div>
        </div>

        <div id="refreshIndicator" class="refresh">Updated</div>
      </div>

      <script>
        // keep state local to popout
        let currentLeaderboard = [];
        let updatedEntries = new Set();
        let refreshTimeout = null;

        function setStatus(status) {
          const dot = document.getElementById('statusDot');
          const text = document.getElementById('statusText');
          if (!dot || !text) return;
          dot.className = 'status-dot';
          if (status === 'Connected') dot.classList.add('status-connected');
          else if (status === 'Connecting...') dot.classList.add('status-connecting');
          else dot.classList.add('status-error');
          text.textContent = status;
        }

        function showRefreshIndicator() {
          const el = document.getElementById('refreshIndicator');
          if (!el) return;
          el.classList.add('show');
          if (refreshTimeout) clearTimeout(refreshTimeout);
          refreshTimeout = setTimeout(() => { el.classList.remove('show'); }, 1800);
        }

        function updateStats(board) {
          if (!Array.isArray(board)) return;
          const total = board.length;
          const inTrack = board.filter(x => x.status === 'In Track').length;
          const inPit = board.filter(x => x.status === 'Pit Stop').length;
          const finished = board.filter(x => x.status === 'Finished').length;

          const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
          setText('totalDrivers', total);
          setText('inTrack', inTrack);
          setText('inPit', inPit);
          setText('finished', finished);
          const statsBar = document.getElementById('statsBar');
          if (statsBar) statsBar.style.display = total > 0 ? 'flex' : 'none';
        }

        function clearHighlight(id) {
          setTimeout(() => {
            updatedEntries.delete(id);
            renderLeaderboard();
          }, 1800);
        }

        function renderLeaderboard() {
          const wrapper = document.getElementById('leaderboardContent');
          if (!wrapper) return;

          if (!currentLeaderboard || currentLeaderboard.length === 0) {
            wrapper.innerHTML = '<div class="empty">No leaderboard data available</div>';
            updateStats([]);
            return;
          }

          const sorted = [...currentLeaderboard].sort((a,b) => (a.position||999) - (b.position||999));
          updateStats(sorted);

          // Build compact table
          let html = '<table><thead><tr><th>Position</th><th>Driver</th><th>Team</th><th>Lap</th><th>Status</th></tr></thead><tbody>';
          sorted.forEach((row, i) => {
      const isUpdated = updatedEntries.has(row._id);
      const podiumClass = i === 0 ? 'podium-1' : i === 1 ? 'podium-2' : i === 2 ? 'podium-3' : '';
      const highlight = isUpdated ? 'highlight' : '';
      const statusCls = row.status === 'In Track'
        ? 'in-track'
        : row.status === 'Pit Stop'
        ? 'pit-stop'
        : row.status === 'Finished'
        ? 'finished'
        : 'injured';

      const injuredDriverClass = row.status === 'Injured' ? 'injured-glow' : '';

      html += \`
        <tr class="\${podiumClass} \${highlight}">
          <td class="position">\${row.position}</td>
          <td class="driver \${injuredDriverClass}">\${row.driverName}</td>
          <td class="team">\${row.team || '-'}</td>
          <td class="lap">\${row.lap}</td>
          <td><span class="status-badge \${statusCls}">\${row.status}</span></td>
        </tr>
      \`;
    });
          html += '</tbody></table>';
          wrapper.innerHTML = html;
        }

        // Public handlers
        const handlers = {
          updateLeaderboard(data) {
            currentLeaderboard = Array.isArray(data) ? data : [];
            renderLeaderboard();
          },

          updateLeaderboardEntry(entry) {
            if (!entry || !entry._id) return;
            updatedEntries.add(entry._id);
            clearHighlight(entry._id);

            const idx = currentLeaderboard.findIndex(x => String(x._id) === String(entry._id));
            if (idx === -1) currentLeaderboard.push(entry);
            else currentLeaderboard[idx] = {...currentLeaderboard[idx], ...entry};

            renderLeaderboard();
            showRefreshIndicator();
          },

          updateConnectionStatus(status) {
            setStatus(status);
          }
        };

        // attach handlers to window (so parent can call)
        Object.assign(window, handlers);
      </script>
    </body>
    </html>
  `);

  popoutWindow.document.close();
  return popoutWindow;
};

export const setupPopoutWindowHandlers = (popoutWindow) => {
  if (!popoutWindow) return null;

  const safeCall = (fnName) => (arg) => {
    try {
      if (!popoutWindow || popoutWindow.closed) return;
      const fn = popoutWindow[fnName];
      if (typeof fn === "function") fn(arg);
    } catch (err) {}
  };

  const handlers = {
    updateLeaderboard: safeCall("updateLeaderboard"),
    updateLeaderboardEntry: safeCall("updateLeaderboardEntry"),
    updateConnectionStatus: safeCall("updateConnectionStatus"),
  };

  return handlers;
};
