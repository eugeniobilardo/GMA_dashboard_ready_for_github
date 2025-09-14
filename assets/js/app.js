// Tab logic: switch between content sections
document.querySelectorAll('.tablink').forEach(btn => {
  btn.addEventListener('click', () => {
    // remove active state from all tabs and contents
    document.querySelectorAll('.tablink').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tabcontent').forEach(s => s.classList.remove('active'));
    // activate clicked tab and corresponding content
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// --- Scenario navigation state and helpers ---
// Arrays to store robustness and risk rows. These are filled when data loads.
let robustezzaData = [];
let rischiData = [];

/**
 * Initialize the scenario selector when both data sets are available.
 */
function tryInitNavigator() {
  if (robustezzaData.length > 0 && rischiData.length > 0) {
    initScenarioNavigator(robustezzaData, rischiData);
  }
}

/**
 * Populate the dropdown with scenario names and register the change handler.
 * @param {Array<Object>} rob - robustness data
 * @param {Array<Object>} rischi - risk data (unused in this function but kept for consistency)
 */
function initScenarioNavigator(rob, rischi) {
  const select = document.getElementById('scenario-select');
  if (!select) return;
  // Reset options and add a default entry
  select.innerHTML = '';
  const defaultOpt = document.createElement('option');
  defaultOpt.value = 'All';
  defaultOpt.textContent = 'Tutti gli scenari';
  select.appendChild(defaultOpt);
  rob.forEach(row => {
    const opt = document.createElement('option');
    opt.value = row['Scenario'];
    opt.textContent = row['Scenario'];
    select.appendChild(opt);
  });
  select.addEventListener('change', () => {
    updateScenarioView(select.value);
  });
  // Show average radar by default when the navigator is initialized
  updateScenarioView('All');
}

/**
 * Refresh radar charts and risk table according to selected scenario.
 * @param {string} selected - Scenario name or 'All' to show all.
 */
function updateScenarioView(selected) {
  const dims = ['Resilienza', 'Attribuzione', 'Risorse', 'Cooperazione', 'Tecnologia'];
  const thetaLabels = ['Resilienza sociale', 'Attribuzione', 'Risorse economiche', 'Cooperazione', 'Maturità tecnologica'];
  let series;
  if (selected === 'All') {
    // Compute average values across all scenarios to avoid overlapping polygons
    const avgVals = dims.map(d => {
      const sum = robustezzaData.reduce((acc, row) => acc + Number(row[d] ?? 0), 0);
      return sum / robustezzaData.length;
    });
    series = [
      {
        type: 'scatterpolar',
        r: avgVals,
        theta: thetaLabels,
        fill: 'toself',
        name: 'Media',
        opacity: 0.6,
      },
    ];
  } else {
    const rec = robustezzaData.find(r => r['Scenario'] === selected);
    series = rec
      ? [
          {
            type: 'scatterpolar',
            r: dims.map(d => Number(rec[d])),
            theta: thetaLabels,
            fill: 'toself',
            name: rec['Scenario'],
            opacity: 0.6,
          },
        ]
      : [];
  }
  const layout = {
    title: 'Robustezza scenari',
    polar: { radialaxis: { visible: true, range: [0, 5] } },
    legend: { orientation: 'h' },
    height: 400,
  };
  // Update only the detailed radar in the robustezza tab
  Plotly.react('radar-rob', series, layout, { responsive: true });
  // Filter risks table based on scenario selection
  const filtered = selected === 'All' ? rischiData : rischiData.filter(r => r['Scenario'] === selected);
  renderTable('#tbl-rischi', filtered);
}

/**
 * Helper to load a CSV via PapaParse.
 * @param {string} path - relative path to the CSV file.
 * @param {Function} cb - callback that receives parsed array of objects.
 */
function loadCSV(path, cb) {
  Papa.parse(path, {
    download: true,
    header: true,
    dynamicTyping: true,
    complete: res => cb(res.data),
  });
}

/**
 * Render a DataTable inside the container selector.
 * Uses DataTables' scrollX and responsive options to prevent column overlap.
 * @param {string} containerSel - CSS selector of container.
 * @param {Array<Object>} rows - Array of row objects.
 */
function renderTable(containerSel, rows) {
  const container = document.querySelector(containerSel);
  if (!rows || !rows.length) {
    container.innerHTML = '<p>Nessun dato</p>';
    return;
  }
  // Se esiste già una tabella DataTable all'interno del contenitore, distruggila per evitare memory leak
  const existingTable = container.querySelector('table');
  if (existingTable && $.fn.DataTable && $.fn.DataTable.isDataTable(existingTable)) {
    $(existingTable).DataTable().clear().destroy();
  }
  const cols = Object.keys(rows[0]);
  const table = document.createElement('table');
  table.className = 'display';
  table.style.width = '100%';
  // build thead and tbody
  const theadHtml = '<thead><tr>' + cols.map(c => `<th>${c}</th>`).join('') + '</tr></thead>';
  const tbodyHtml = '<tbody>' + rows.map(r => {
    return '<tr>' + cols.map(c => `<td>${r[c] ?? ''}</td>`).join('') + '</tr>';
  }).join('') + '</tbody>';
  table.innerHTML = theadHtml + tbodyHtml;
  container.innerHTML = '';
  container.appendChild(table);
  // initialize DataTable with horizontal scrolling and responsive mode
  $(table).DataTable({
    pageLength: 10,
    deferRender: true,
    scrollX: true,
    autoWidth: true,
    responsive: true,
  });
}

// Load datasets and render tables
loadCSV('data/csv/02_parametri_stati_wide.csv', data => {
  if (data.length) {
    // number of parameters
    document.getElementById('count-params').innerText = data.length;
    // compute theoretical number of combinations by multiplying the number of non-empty state columns per parameter
    let theoretical = 1;
    data.forEach(row => {
      // Count how many state columns are defined for this parameter
      let countStates = 0;
      Object.keys(row).forEach(key => {
        if (key.toLowerCase().startsWith('stato') && row[key] && row[key].trim() !== '') {
          countStates++;
        }
      });
      // If no states found, assume 1
      theoretical *= Math.max(countStates, 1);
    });
    const theorElem = document.getElementById('theoretical-count');
    if (theorElem) {
      theorElem.innerText = theoretical.toLocaleString('it-IT');
    }
    totalTheoretical = theoretical;
  }
  renderTable('#tbl-wide', data);
});
loadCSV('data/csv/01_parametri_stati_long.csv', data => renderTable('#tbl-long', data));
loadCSV('data/csv/03_regole_cca.csv', data => renderTable('#tbl-cca', data));
loadCSV('data/csv/04_kpi.csv', data => renderTable('#tbl-kpi', data));
loadCSV('data/csv/06_rischi.csv', data => {
  // Store risk data globally and render the initial table
  rischiData = data;
  renderTable('#tbl-rischi', data);
  tryInitNavigator();
});
// Load plausible configurations and initialize the interactive table with filters
loadCSV('data/csv/07_configurazioni_plausibili_sample_5k.csv', data => {
  if (data && data.length) {
    document.getElementById('count-sample').innerText = data.length.toLocaleString('it-IT');
  }
  initConfigSection(data || []);
});

// Data and instance for configurations tab
let configData = [];
let configTable;

// Track the theoretical number of configurations across all parameters
let totalTheoretical = 0;

/**
 * Update the summary of configurations: visible vs total.
 */
function updateConfigSummary() {
  const totalSpan = document.getElementById('count-config-total');
  const visibleSpan = document.getElementById('count-config-visible');
  if (!totalSpan || !visibleSpan || !configTable) return;
  const total = configTable.data().length;
  const visible = configTable.rows({ filter: 'applied' }).count();
  totalSpan.textContent = total.toLocaleString('it-IT');
  visibleSpan.textContent = visible.toLocaleString('it-IT');
  const eliminatedElem = document.getElementById('count-config-eliminated');
  if (eliminatedElem && totalTheoretical) {
    const eliminated = totalTheoretical - total;
    eliminatedElem.textContent = eliminated.toLocaleString('it-IT');
  }
}

/**
 * Initialize the configurations section: populate filters, create DataTable, and register events.
 * @param {Array<Object>} data - array of configuration objects
 */
function initConfigSection(data) {
  configData = data;
  // Populate parameter selection dropdown
  const paramSelect = document.getElementById('param-select');
  const stateSelect = document.getElementById('state-select');
  if (paramSelect && stateSelect && data && data.length) {
    const cols = Object.keys(data[0]);
    cols.forEach(col => {
      const opt = document.createElement('option');
      opt.value = col;
      opt.textContent = col;
      paramSelect.appendChild(opt);
    });
    // When a parameter is chosen, populate state options
    paramSelect.addEventListener('change', () => {
      const param = paramSelect.value;
      // Reset state select
      stateSelect.innerHTML = '';
      const opt0 = document.createElement('option');
      opt0.value = '';
      opt0.textContent = '— Tutti —';
      stateSelect.appendChild(opt0);
      if (!param) {
        stateSelect.disabled = true;
        if (configTable) {
          configTable.columns().search('').draw();
          updateConfigSummary();
        }
        return;
      }
      // Collect unique values for the selected parameter
      const uniqueVals = [...new Set(configData.map(row => row[param] ?? ''))].sort();
      uniqueVals.forEach(v => {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = v;
        stateSelect.appendChild(o);
      });
      stateSelect.disabled = false;
      // Clear previous filter for that column
      if (configTable) {
        configTable.column(`${param}:name`).search('').draw();
        updateConfigSummary();
      }
    });
    // Apply filter based on selected state value
    stateSelect.addEventListener('change', () => {
      if (!configTable) return;
      const param = paramSelect.value;
      const val = stateSelect.value;
      // First, reset all column searches
      configTable.columns().search('');
      if (param && val) {
        // Use ^...$ regex to match exactly the selected value
        configTable.column(`${param}:name`).search('^' + val + '$', true, false);
      }
      configTable.draw();
      updateConfigSummary();
    });
  }
  // Build the table structure and DataTable instance
  const container = document.querySelector('#tbl-config');
  if (!container) return;
  container.innerHTML = '<table id="configTable" class="display" style="width:100%"></table>';
  if (data && data.length) {
    const cols = Object.keys(data[0]).map(col => ({ title: col, data: col, name: col }));
    configTable = $('#configTable').DataTable({
      data: data,
      columns: cols,
      pageLength: 10,
      deferRender: true,
      scrollX: true,
      autoWidth: true,
      responsive: true,
    });
    // Update summary initially and whenever the search/filter is applied
    updateConfigSummary();
    configTable.on('draw', function () {
      updateConfigSummary();
    });
    // Display row details when clicked
    $('#configTable tbody').on('click', 'tr', function () {
      const rowData = configTable.row(this).data();
      showConfigDetails(rowData);
    });
  } else {
    container.innerHTML = '<p>Nessun dato</p>';
  }
}

/**
 * Render details of a configuration into a dedicated panel.
 * @param {Object} row - selected row data
 */
function showConfigDetails(row) {
  const detailsDiv = document.getElementById('config-details');
  if (!detailsDiv || !row) return;
  let html = '<h4>Dettagli configurazione</h4><ul>';
  Object.keys(row).forEach(key => {
    html += `<li><strong>${key}:</strong> ${row[key] ?? ''}</li>`;
  });
  html += '</ul>';
  detailsDiv.innerHTML = html;
  detailsDiv.style.display = 'block';
}

// Radar charts (overview and detailed robustness)
fetch('data/csv/05_robustezza.csv')
  .then(r => r.text())
  .then(t => Papa.parse(t, { header: true }).data)
  .then(rob => {
    if (!rob || !rob.length) {
      return;
    }
    // Store robustness data globally
    robustezzaData = rob;
    // define dimensions and the corresponding labels for the radar
    const dims = ['Resilienza', 'Attribuzione', 'Risorse', 'Cooperazione', 'Tecnologia'];
    // base layout for radar charts
    const baseLayout = {
      title: 'Radar – Robustezza scenari',
      polar: {
        radialaxis: { visible: true, range: [0, 5] },
      },
      legend: { orientation: 'h' },
      height: 400,
    };
    // build data for each scenario
    const data = rob.map(r => ({
      type: 'scatterpolar',
      r: dims.map(d => Number(r[d])),
      theta: ['Resilienza sociale', 'Attribuzione', 'Risorse economiche', 'Cooperazione', 'Maturità tecnologica'],
      fill: 'toself',
      name: r['Scenario'],
    }));
    // Calcola la media per ciascuna dimensione per evitare sovrapposizioni nel grafico di overview
    const avg = dims.map(d => {
      const sum = rob.reduce((acc, row) => acc + Number(row[d] ?? 0), 0);
      return sum / rob.length;
    });
    const overviewSeries = [
      {
        type: 'scatterpolar',
        r: avg,
        theta: ['Resilienza sociale', 'Attribuzione', 'Risorse economiche', 'Cooperazione', 'Maturità tecnologica'],
        fill: 'toself',
        name: 'Media',
        opacity: 0.6,
      },
    ];
    // Disegna il radar di overview con la media: elimina le sovrapposizioni delle poligonali
    Plotly.newPlot('radar', overviewSeries, baseLayout, { responsive: true });
    // Non disegnare subito il grafico dettagliato su 'radar-rob': verrà creato da initScenarioNavigator
    tryInitNavigator();
  })
  .catch(err => {
    console.error('Errore nel caricamento della robustezza:', err);
  });