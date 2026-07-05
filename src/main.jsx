import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Boxes,
  Calculator,
  Check,
  ChevronDown,
  ClipboardList,
  Download,
  FileText,
  Gauge,
  LayoutDashboard,
  Minus,
  PackageCheck,
  Plus,
  Printer,
  Search,
  Settings,
  SlidersHorizontal,
  Truck,
  UserRound,
} from 'lucide-react';
import './styles.css';

const assetBase = import.meta.env.BASE_URL;

const catalog = [
  { id: 'AF-38', category: 'Aluminium Frame', name: '38mm Shopfront Frame', unit: 'm', price: 128.5, stock: 184, supplier: 'AluPro', margin: 28 },
  { id: 'AF-44', category: 'Aluminium Frame', name: '44mm Heavy Duty Frame', unit: 'm', price: 164.25, stock: 96, supplier: 'AluPro', margin: 26 },
  { id: 'SG-06', category: 'Safety Glass', name: '6.38mm Laminated Safety Glass', unit: 'sqm', price: 685, stock: 340, supplier: 'ClearSpan', margin: 31 },
  { id: 'TG-10', category: 'Toughened Glass', name: '10mm Toughened Glass Panel', unit: 'sqm', price: 1120, stock: 122, supplier: 'ClearSpan', margin: 34 },
  { id: 'HW-RL', category: 'Hardware', name: 'Roller Lockset Kit', unit: 'set', price: 248, stock: 62, supplier: 'FixRight', margin: 24 },
  { id: 'HW-HG', category: 'Hardware', name: 'Stainless Hinge Pair', unit: 'pair', price: 176, stock: 148, supplier: 'FixRight', margin: 22 },
  { id: 'AC-SEAL', category: 'Consumables', name: 'Structural Silicone Sealant', unit: 'tube', price: 94.5, stock: 410, supplier: 'SealPro', margin: 38 },
  { id: 'LAB-IN', category: 'Labour', name: 'Installation Labour', unit: 'hr', price: 385, stock: 999, supplier: 'Internal', margin: 18 },
];

const initialLines = [
  { itemId: 'AF-38', qty: 18 },
  { itemId: 'SG-06', qty: 7.2 },
  { itemId: 'HW-RL', qty: 2 },
  { itemId: 'AC-SEAL', qty: 6 },
  { itemId: 'LAB-IN', qty: 8 },
];

const orders = [
  { id: 'ORD-1048', client: 'North Coast Build', value: 48220, status: 'Approved', stage: 'Supplier PO issued', due: '2026-07-09' },
  { id: 'ORD-1047', client: 'JM Aluminium', value: 18840, status: 'In production', stage: 'Glass cutting', due: '2026-07-08' },
  { id: 'ORD-1046', client: 'Retail Fitout Co', value: 61950, status: 'Awaiting deposit', stage: 'Quote accepted', due: '2026-07-12' },
  { id: 'ORD-1045', client: 'Coastal Doors', value: 9350, status: 'Dispatched', stage: 'Collection ready', due: '2026-07-05' },
];

const categoryDiscounts = {
  'Aluminium Frame': 4,
  'Safety Glass': 2.5,
  'Toughened Glass': 2,
  Hardware: 0,
  Consumables: 0,
  Labour: 0,
};

function currency(value) {
  return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(value);
}

function App() {
  const [view, setView] = useState('dashboard');
  const [query, setQuery] = useState('');
  const [quoteDiscount, setQuoteDiscount] = useState(3);
  const [vatEnabled, setVatEnabled] = useState(true);
  const [lines, setLines] = useState(initialLines);
  const [width, setWidth] = useState(1800);
  const [height, setHeight] = useState(2100);
  const [panes, setPanes] = useState(3);

  const quote = useMemo(() => {
    const enriched = lines.map((line) => {
      const item = catalog.find((entry) => entry.id === line.itemId);
      const gross = item.price * line.qty;
      const categoryDiscount = categoryDiscounts[item.category] || 0;
      const net = gross * (1 - categoryDiscount / 100);
      return { ...line, item, gross, categoryDiscount, net };
    });
    const subtotal = enriched.reduce((sum, line) => sum + line.net, 0);
    const afterQuoteDiscount = subtotal * (1 - quoteDiscount / 100);
    const vat = vatEnabled ? afterQuoteDiscount * 0.15 : 0;
    return { lines: enriched, subtotal, afterQuoteDiscount, vat, total: afterQuoteDiscount + vat };
  }, [lines, quoteDiscount, vatEnabled]);

  const glassArea = useMemo(() => ((width / 1000) * (height / 1000) * panes).toFixed(2), [width, height, panes]);
  const frameMeters = useMemo(() => ((((width + height) * 2) / 1000) * panes).toFixed(1), [width, height, panes]);

  function changeQty(itemId, delta) {
    setLines((current) =>
      current.map((line) => (line.itemId === itemId ? { ...line, qty: Math.max(0, Number((line.qty + delta).toFixed(2))) } : line)),
    );
  }

  function addItem(itemId) {
    setLines((current) => {
      const exists = current.find((line) => line.itemId === itemId);
      if (exists) return current.map((line) => (line.itemId === itemId ? { ...line, qty: line.qty + 1 } : line));
      return [...current, { itemId, qty: 1 }];
    });
  }

  const filteredCatalog = catalog.filter((item) => `${item.name} ${item.category} ${item.supplier}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="app-shell">
      <Sidebar view={view} setView={setView} />
      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Supplier and quoting portal</p>
            <h1>{view === 'guide' ? 'How to use AluGlassHub' : 'AluGlassHub Command Centre'}</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" title="Print current view" onClick={() => window.print()}><Printer size={18} /></button>
            <button className="primary-button" onClick={() => setView('guide')}><FileText size={18} /> Guide</button>
          </div>
        </header>

        {view === 'dashboard' && <Dashboard quote={quote} orders={orders} catalog={catalog} />}
        {view === 'quote' && (
          <QuoteBuilder
            quote={quote}
            quoteDiscount={quoteDiscount}
            setQuoteDiscount={setQuoteDiscount}
            vatEnabled={vatEnabled}
            setVatEnabled={setVatEnabled}
            changeQty={changeQty}
            filteredCatalog={filteredCatalog}
            query={query}
            setQuery={setQuery}
            addItem={addItem}
          />
        )}
        {view === 'calculator' && (
          <CalculatorView
            width={width}
            height={height}
            panes={panes}
            setWidth={setWidth}
            setHeight={setHeight}
            setPanes={setPanes}
            glassArea={glassArea}
            frameMeters={frameMeters}
          />
        )}
        {view === 'orders' && <OrdersView orders={orders} />}
        {view === 'guide' && <GuideView />}
      </main>
    </div>
  );
}

function Sidebar({ view, setView }) {
  const nav = [
    ['dashboard', LayoutDashboard, 'Dashboard'],
    ['quote', ClipboardList, 'Quote Builder'],
    ['calculator', Calculator, 'Calculator'],
    ['orders', Truck, 'Orders'],
    ['guide', FileText, 'Guide'],
  ];

  return (
    <aside className="sidebar">
      <img className="brand-logo" src={`${assetBase}aluglasshub-logo.svg`} alt="AluGlassHub" />
      <nav>
        {nav.map(([id, Icon, label]) => (
          <button key={id} className={view === id ? 'nav-item active' : 'nav-item'} onClick={() => setView(id)}>
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <Gauge size={18} />
        <span>Live prototype</span>
      </div>
    </aside>
  );
}

function Dashboard({ quote, orders, catalog }) {
  return (
    <section className="view-grid">
      <Metric icon={ClipboardList} label="Active quote" value={currency(quote.total)} hint="Includes VAT and discount rules" />
      <Metric icon={Boxes} label="Catalogue items" value={catalog.length} hint="Supplier-controlled sample data" />
      <Metric icon={PackageCheck} label="Open orders" value={orders.length} hint="Approval to dispatch pipeline" />
      <Metric icon={SlidersHorizontal} label="Avg margin" value="27%" hint="Blended across quote lines" />

      <section className="panel wide">
        <div className="panel-title">
          <h2>Quote Pipeline</h2>
          <button className="text-button"><Download size={16} /> Export</button>
        </div>
        <div className="pipeline">
          {['Draft', 'Approved', 'Supplier PO', 'Production', 'Dispatch'].map((stage, index) => (
            <div className="pipeline-step" key={stage}>
              <span>{index + 1}</span>
              <strong>{stage}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>Discount Rules</h2>
          <Settings size={18} />
        </div>
        {Object.entries(categoryDiscounts).map(([name, value]) => (
          <div className="rule-row" key={name}>
            <span>{name}</span>
            <strong>{value}%</strong>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>Today</h2>
          <ChevronDown size={18} />
        </div>
        {orders.slice(0, 3).map((order) => (
          <div className="order-mini" key={order.id}>
            <strong>{order.client}</strong>
            <span>{order.stage}</span>
          </div>
        ))}
      </section>
    </section>
  );
}

function Metric({ icon: Icon, label, value, hint }) {
  return (
    <section className="metric">
      <Icon size={22} />
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{hint}</small>
    </section>
  );
}

function QuoteBuilder({ quote, quoteDiscount, setQuoteDiscount, vatEnabled, setVatEnabled, changeQty, filteredCatalog, query, setQuery, addItem }) {
  return (
    <section className="quote-layout">
      <div className="panel quote-panel">
        <div className="panel-title">
          <h2>Quote AGH-2026-014</h2>
          <span className="status-chip"><Check size={14} /> Rules applied</span>
        </div>
        <div className="quote-meta">
          <label>Client<input defaultValue="North Coast Build" /></label>
          <label>Salesperson<input defaultValue="M. Larsen" /></label>
          <label>Valid until<input type="date" defaultValue="2026-07-19" /></label>
        </div>
        <div className="line-table">
          <div className="line-head"><span>Item</span><span>Qty</span><span>Discount</span><span>Total</span></div>
          {quote.lines.map((line) => (
            <div className="line-row" key={line.item.id}>
              <div><strong>{line.item.name}</strong><small>{line.item.category} | {line.item.unit}</small></div>
              <div className="qty-control">
                <button onClick={() => changeQty(line.item.id, -1)} title="Decrease"><Minus size={14} /></button>
                <span>{line.qty}</span>
                <button onClick={() => changeQty(line.item.id, 1)} title="Increase"><Plus size={14} /></button>
              </div>
              <span>{line.categoryDiscount}%</span>
              <strong>{currency(line.net)}</strong>
            </div>
          ))}
        </div>
      </div>

      <aside className="quote-side">
        <section className="panel">
          <div className="panel-title"><h2>Totals</h2></div>
          <SummaryRow label="Subtotal" value={currency(quote.subtotal)} />
          <label className="range-label">Quote discount <strong>{quoteDiscount}%</strong></label>
          <input type="range" min="0" max="12" value={quoteDiscount} onChange={(event) => setQuoteDiscount(Number(event.target.value))} />
          <label className="toggle-row"><input type="checkbox" checked={vatEnabled} onChange={(event) => setVatEnabled(event.target.checked)} /> VAT enabled</label>
          <SummaryRow label="VAT" value={currency(quote.vat)} />
          <div className="total-row"><span>Total</span><strong>{currency(quote.total)}</strong></div>
        </section>

        <section className="panel">
          <div className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search catalogue" /></div>
          <div className="catalog-list">
            {filteredCatalog.map((item) => (
              <button key={item.id} className="catalog-item" onClick={() => addItem(item.id)}>
                <span><strong>{item.name}</strong><small>{item.supplier} | {item.stock} in stock</small></span>
                <Plus size={16} />
              </button>
            ))}
          </div>
        </section>
      </aside>
    </section>
  );
}

function SummaryRow({ label, value }) {
  return <div className="summary-row"><span>{label}</span><strong>{value}</strong></div>;
}

function CalculatorView({ width, height, panes, setWidth, setHeight, setPanes, glassArea, frameMeters }) {
  return (
    <section className="calculator-layout">
      <div className="panel calculator-panel">
        <div className="panel-title">
          <h2>Measurement Calculator</h2>
          <Calculator size={18} />
        </div>
        <div className="measurement-grid">
          <label>Width mm<input type="number" value={width} onChange={(event) => setWidth(Number(event.target.value))} /></label>
          <label>Height mm<input type="number" value={height} onChange={(event) => setHeight(Number(event.target.value))} /></label>
          <label>Panels<input type="number" min="1" value={panes} onChange={(event) => setPanes(Number(event.target.value))} /></label>
        </div>
        <div className="window-preview" style={{ '--ratio': `${Math.max(0.55, Math.min(1.65, width / height))}`, '--panes': panes }}>
          {Array.from({ length: panes }).map((_, index) => <div className="pane" key={index} />)}
        </div>
      </div>

      <aside className="panel result-panel">
        <div className="result-block"><span>Glass required</span><strong>{glassArea} sqm</strong></div>
        <div className="result-block"><span>Frame required</span><strong>{frameMeters} m</strong></div>
        <div className="result-block"><span>Sealant estimate</span><strong>{Math.ceil(Number(frameMeters) / 4)} tubes</strong></div>
        <p className="note">Use these outputs to add frame, glass, sealant and labour quantities to the quote builder.</p>
      </aside>
    </section>
  );
}

function OrdersView({ orders }) {
  return (
    <section className="panel">
      <div className="panel-title">
        <h2>Order Tracking</h2>
        <Truck size={18} />
      </div>
      <div className="order-table">
        <div className="order-head"><span>Order</span><span>Client</span><span>Status</span><span>Stage</span><span>Due</span><span>Value</span></div>
        {orders.map((order) => (
          <div className="order-row" key={order.id}>
            <strong>{order.id}</strong>
            <span>{order.client}</span>
            <span className="status-pill">{order.status}</span>
            <span>{order.stage}</span>
            <span>{order.due}</span>
            <strong>{currency(order.value)}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function GuideView() {
  const steps = [
    ['Review the dashboard', 'Use the opening dashboard to see the active quote total, catalogue coverage, order count and pipeline stage.'],
    ['Build a quote', 'Open Quote Builder, add catalogue items, adjust quantities and set the quote-level discount with the slider.'],
    ['Calculate measurements', 'Use the calculator for width, height and panel count. Copy the glass area, frame metres and sealant estimate into the quote.'],
    ['Track fulfilment', 'Move approved work through supplier PO, production and dispatch using the order tracking view.'],
  ];

  return (
    <section className="guide">
      <div className="guide-intro">
        <FileText size={24} />
        <p>This guide is built into the deployed prototype. The screenshots in the repository are generated from the same screens, so the guide stays aligned with the app.</p>
      </div>
      {steps.map(([title, body], index) => (
        <article className="guide-step" key={title}>
          <span>{index + 1}</span>
          <div>
            <h2>{title}</h2>
            <p>{body}</p>
          </div>
        </article>
      ))}
      <div className="guide-shortcuts">
        <button><UserRound size={16} /> Sales role</button>
        <button><Boxes size={16} /> Supplier role</button>
        <button><ClipboardList size={16} /> Manager role</button>
      </div>
    </section>
  );
}

createRoot(document.getElementById('root')).render(<App />);
