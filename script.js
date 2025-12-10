// Pair Database (Approximate Standard Lot Pip Values)
const PAIRS_DB = [
    // Majors
    { id: 'EURUSD', name: 'EUR/USD', val: 10, cat: 'Major' },
    { id: 'GBPUSD', name: 'GBP/USD', val: 10, cat: 'Major' },
    { id: 'AUDUSD', name: 'AUD/USD', val: 10, cat: 'Major' },
    { id: 'NZDUSD', name: 'NZD/USD', val: 10, cat: 'Major' },
    { id: 'USDCAD', name: 'USD/CAD', val: 7.4, cat: 'Major' }, // Approx based on 1.35 rate
    { id: 'USDCHF', name: 'USD/CHF', val: 11.2, cat: 'Major' }, // Approx based on 0.89 rate
    { id: 'USDJPY', name: 'USD/JPY', val: 6.8, cat: 'Major' },  // Approx based on 147 rate

    // Minors / Crosses
    { id: 'EURGBP', name: 'EUR/GBP', val: 12.7, cat: 'Cross' }, // Pays in GBP
    { id: 'EURJPY', name: 'EUR/JPY', val: 6.8, cat: 'Cross' },  // Pays in JPY
    { id: 'GBPJPY', name: 'GBP/JPY', val: 6.8, cat: 'Cross' },
    { id: 'AUDJPY', name: 'AUD/JPY', val: 6.8, cat: 'Cross' },
    { id: 'CADJPY', name: 'CAD/JPY', val: 6.8, cat: 'Cross' },
    { id: 'CHFJPY', name: 'CHF/JPY', val: 6.8, cat: 'Cross' },
    { id: 'NZDJPY', name: 'NZD/JPY', val: 6.8, cat: 'Cross' },

    { id: 'EURAUD', name: 'EUR/AUD', val: 6.5, cat: 'Cross' }, // Pays in AUD
    { id: 'GBPAUD', name: 'GBP/AUD', val: 6.5, cat: 'Cross' },
    { id: 'AUDCAD', name: 'AUD/CAD', val: 7.4, cat: 'Cross' },
    { id: 'AUDCHF', name: 'AUD/CHF', val: 11.2, cat: 'Cross' },
    { id: 'AUDNZD', name: 'AUD/NZD', val: 6.1, cat: 'Cross' },

    { id: 'EURNZD', name: 'EUR/NZD', val: 6.1, cat: 'Cross' },
    { id: 'GBPNZD', name: 'GBP/NZD', val: 6.1, cat: 'Cross' },
    { id: 'NZDCAD', name: 'NZD/CAD', val: 7.4, cat: 'Cross' },
    { id: 'NZDCHF', name: 'NZD/CHF', val: 11.2, cat: 'Cross' },

    { id: 'CADCHF', name: 'CAD/CHF', val: 11.2, cat: 'Cross' },
    { id: 'GBPCAD', name: 'GBP/CAD', val: 7.4, cat: 'Cross' },
    { id: 'GBPCHF', name: 'GBP/CHF', val: 11.2, cat: 'Cross' },
    { id: 'EURCAD', name: 'EUR/CAD', val: 7.4, cat: 'Cross' },
    { id: 'EURCHF', name: 'EUR/CHF', val: 11.2, cat: 'Cross' },

    // Metals & Crypto
    { id: 'XAUUSD', name: 'XAU/USD (Gold)', val: 10, cat: 'Metal' }, // Standard contract
    { id: 'XAGUSD', name: 'XAG/USD (Silver)', val: 50, cat: 'Metal' }, // 5000oz contract sometimes differs
    { id: 'BTCUSD', name: 'BTC/USD', val: 1, cat: 'Crypto' },       // Often 1 contract = $1 per point
    { id: 'ETHUSD', name: 'ETH/USD', val: 1, cat: 'Crypto' },

    // Indices (Very approximate, depends on broker contract size)
    { id: 'US30', name: 'US30 / DJI', val: 1, cat: 'Index' },
    { id: 'NAS100', name: 'NAS100 / NDX', val: 1, cat: 'Index' },
    { id: 'SPX500', name: 'SPX500', val: 1, cat: 'Index' },
    { id: 'GER30', name: 'GER30 / DAX', val: 1, cat: 'Index' } // Usually in EUR
];

// STATE
let STATE = {
    balance: 10000,
    history: [],
    selectedPairValue: 10 // Default
};

// DOM Elements
const els = {
    calc: {
        balance: document.getElementById('calc-balance'),
        risk: document.getElementById('calc-risk'),
        sl: document.getElementById('calc-sl'),
        pairSearch: document.getElementById('pair-search'), // New Input
        pairDropdown: document.getElementById('pair-dropdown'), // New Dropdown
        resLots: document.getElementById('res-lots'),
        resRisk: document.getElementById('res-risk-money'),
        form: document.getElementById('calculator-form')
    },
    journal: {
        form: document.getElementById('journal-form'),
        result: document.getElementById('trade-result'),
        rr: document.getElementById('trade-rr'),
        list: document.getElementById('history-list')
    },
    headerBalance: document.getElementById('header-balance'),
    chartCtx: document.getElementById('balanceChart').getContext('2d')
};

// Chart Instance
let balanceChart;

// Initialization
function init() {
    loadState();
    setupEventListeners();
    setupPairSelector();
    renderAll();
}

function loadState() {
    const saved = localStorage.getItem('forexriskpro_data');
    if (saved) {
        const parsed = JSON.parse(saved);
        STATE.balance = parsed.balance;
        STATE.history = parsed.history;

        els.calc.balance.value = STATE.balance;
        // Default pair
        els.calc.pairSearch.value = "EUR/USD";
        STATE.selectedPairValue = 10;
    } else {
        // Initial Dummy Data
        STATE.balance = 10500;
        STATE.history = [
            { id: 1, result: 'WIN', risk: 100, rr: 2, pl: 200, balance: 10200, date: new Date().toISOString() },
            { id: 2, result: 'LOSS', risk: 100, rr: 1, pl: -100, balance: 10100, date: new Date().toISOString() },
            { id: 3, result: 'WIN', risk: 100, rr: 4, pl: 400, balance: 10500, date: new Date().toISOString() }
        ];
        els.calc.balance.value = STATE.balance;
        els.calc.pairSearch.value = "EUR/USD";
        STATE.selectedPairValue = 10;
        saveState();
    }
}

function saveState() {
    localStorage.setItem('forexriskpro_data', JSON.stringify(STATE));
}

function setupEventListeners() {
    // Calculator Inputs -> Auto Calculate
    ['input', 'change'].forEach(evt => {
        els.calc.balance.addEventListener(evt, calculateRole);
        els.calc.risk.addEventListener(evt, calculateRole);
        els.calc.sl.addEventListener(evt, calculateRole);
        // pairSearch input handled in setupPairSelector
    });

    // Journal Form
    els.journal.form.addEventListener('submit', (e) => {
        e.preventDefault();
        addTrade();
    });
}

function setupPairSelector() {
    const { pairSearch, pairDropdown } = els.calc;

    const renderList = (filter = '') => {
        pairDropdown.innerHTML = '';
        const lower = filter.toLowerCase();

        const filtered = PAIRS_DB.filter(p =>
            p.name.toLowerCase().includes(lower) ||
            p.id.toLowerCase().includes(lower)
        );

        if (filtered.length === 0) {
            pairDropdown.innerHTML = `<div class="p-3 text-slate-500 text-xs">No se encontraron pares</div>`;
            return;
        }

        filtered.forEach(p => {
            const div = document.createElement('div');
            div.className = "flex justify-between items-center p-3 hover:bg-slate-700 cursor-pointer border-b border-slate-700/50 last:border-0";
            div.innerHTML = `
                <span class="font-bold text-slate-200 text-sm">${p.name}</span>
                <span class="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">Pip ~$${p.val}</span>
            `;
            div.onclick = () => {
                pairSearch.value = p.name;
                STATE.selectedPairValue = p.val;
                pairDropdown.classList.add('hidden');
                calculateRole();
            };
            pairDropdown.appendChild(div);
        });
    };

    pairSearch.addEventListener('input', (e) => {
        renderList(e.target.value);
        pairDropdown.classList.remove('hidden');
    });

    pairSearch.addEventListener('focus', () => {
        renderList(pairSearch.value);
        pairDropdown.classList.remove('hidden');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!pairSearch.contains(e.target) && !pairDropdown.contains(e.target)) {
            pairDropdown.classList.add('hidden');
        }
    });
}

function calculateRole() {
    const balance = parseFloat(els.calc.balance.value) || 0;
    const riskPct = parseFloat(els.calc.risk.value) || 0;
    const sl = parseFloat(els.calc.sl.value) || 0;
    const pipValue = STATE.selectedPairValue || 10; // Use selected value

    if (balance > 0 && riskPct > 0 && sl > 0) {
        const riskMoney = balance * (riskPct / 100);
        // Formula: Lots = RiskMoney / (SL * PipValuePerLot)
        const lots = riskMoney / (sl * pipValue);

        els.calc.resLots.textContent = lots.toFixed(2);
        els.calc.resRisk.textContent = `$${riskMoney.toFixed(2)}`;
    } else {
        els.calc.resLots.textContent = "0.00";
        els.calc.resRisk.textContent = "$0.00";
    }
}

function addTrade() {
    // Use calculator values for the risk context
    // If user changes calculator but doesn't log, it's fine.
    // For the journal, we need to know the 'Risk' amount to calculate P/L
    // We will pull the CURRENT calculated risk money from the math (re-calculate to be safe)

    // NOTE: In a real app we might want to lock this or have explicit inputs.
    // For this simplified version, we assume the user just calculated their risk
    // and is now logging the result of that trade setup.
    // However, the prompt implies "Lista historial de las últimas 5 operaciones" AND "Formulario para añadir resultado".

    // Let's assume the user enters the outcome of a trade that was BASED on the current calculator settings,
    // OR simplify: The journal just needs Risk $, R:R and Result. 
    // Let's use the current "Dinero en Riesgo" as the risk basis if <input> isn't provided,
    // but the inputs are [Result, RR]. 
    // We'll trust the current calculator state for the "Risk Amount" involved.

    const balance = parseFloat(els.calc.balance.value) || 0;
    const riskPct = parseFloat(els.calc.risk.value) || 0;
    const riskMoney = balance * (riskPct / 100);

    if (riskMoney <= 0) {
        alert("Por favor configura la calculadora con valores válidos antes de registrar una operación.");
        return;
    }

    const result = els.journal.result.value; // WIN, LOSS, BE
    const rr = parseFloat(els.journal.rr.value) || 0;

    let pl = 0;
    if (result === 'WIN') {
        pl = riskMoney * rr;
    } else if (result === 'LOSS') {
        pl = -riskMoney;
    } else {
        pl = 0; // BE
    }

    // UPDATE LOGIC: Use the input balance as the "current" balance if it differs from STATE.balance
    // because the user might have adjusted it manually.
    // If input is 20000 and STATE is 10000, we assume user updated their real balance to 20000.
    // So New Balance = InputBalance + PL.

    STATE.balance = balance + pl;

    // Add to history
    const trade = {
        id: Date.now(),
        result,
        risk: riskMoney,
        rr,
        pl,
        balance: STATE.balance,
        date: new Date().toISOString()
    };

    STATE.history.push(trade);

    // Update UI
    els.calc.balance.value = STATE.balance.toFixed(2); // Auto-update calculator input for next trade
    saveState();
    renderAll();
    calculateRole(); // Recalculate based on new balance
}

function renderAll() {
    renderHistory();
    renderChart();
    els.headerBalance.textContent = `$${STATE.balance.toFixed(2)}`;
}

function renderHistory() {
    const list = els.journal.list;
    list.innerHTML = '';

    // Show FULL history, reversed
    const recent = [...STATE.history].reverse();

    recent.forEach((trade, index) => {
        const tr = document.createElement('tr');
        tr.className = "border-b border-slate-700/50 hover:bg-slate-800/50 transition-colors";

        const isWin = trade.pl > 0;
        const isLoss = trade.pl < 0;
        const colorClass = isWin ? 'text-neon-green' : (isLoss ? 'text-neon-red' : 'text-slate-400');
        const sign = isWin ? '+' : '';

        tr.innerHTML = `
            <td class="py-3 px-2 text-slate-500 font-mono text-xs">#${recent.length - index}</td>
            <td class="py-3 px-2"><span class="font-bold ${colorClass} text-xs px-2 py-1 rounded bg-slate-900 border border-slate-700">${trade.result}</span></td>
            <td class="py-3 px-2 font-mono text-slate-300">$${trade.risk.toFixed(0)}</td>
            <td class="py-3 px-2 font-mono text-slate-400">${trade.rr}R</td>
            <td class="py-3 px-2 text-right font-mono font-bold ${colorClass}">${sign}$${trade.pl.toFixed(2)}</td>
            <td class="py-3 px-2 text-right font-mono text-slate-300">$${trade.balance.toFixed(2)}</td>
        `;
        list.appendChild(tr);
    });
}

function renderChart() {
    // Prepare Data
    // We want the chart to show the growth. 
    // Data points: Starting Balance (maybe?) + History Balances
    // Let's just track the history balances.

    const labels = STATE.history.map((_, i) => `Trade ${i + 1}`);
    const dataPoints = STATE.history.map(t => t.balance);

    // Add initial point if empty or just simply use history
    // If history is long, maybe slice it? The requirement says "Curva de balance... basada en el historial".
    // Let's show all history for the big picture.

    if (balanceChart) {
        balanceChart.destroy();
    }

    const ctx = els.chartCtx;

    // Gradient
    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(74, 222, 128, 0.2)'); // Greenish
    gradient.addColorStop(1, 'rgba(15, 23, 42, 0)');

    balanceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Balance',
                data: dataPoints,
                borderColor: '#4ade80',
                backgroundColor: gradient,
                borderWidth: 2,
                pointBackgroundColor: '#0f172a',
                pointBorderColor: '#4ade80',
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4 // Smooth curve
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false, // OFF for performance
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: false, // Hide x labels for cleaner look
                    grid: {
                        display: false
                    }
                },
                y: {
                    grid: {
                        color: '#334155',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        font: {
                            family: 'Inter'
                        },
                        callback: function (value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// Start
init();
