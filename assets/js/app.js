(function () {
  const stocks = window.STOCK_DATA || [];
  const storageKey = "atlas-portfolio";
  const page = document.body.dataset.page;

  function money(value) {
    return "$" + value.toFixed(2);
  }

  function getPortfolio() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch (error) {
      return [];
    }
  }

  function setPortfolio(symbols) {
    localStorage.setItem(storageKey, JSON.stringify([...new Set(symbols)]));
    updatePortfolioCount();
  }

  function findStock(value) {
    const query = String(value || "").trim().toUpperCase();
    return stocks.find((stock) => stock.symbol === query || stock.name.toUpperCase().includes(query));
  }

  function currentSymbol() {
    return new URLSearchParams(window.location.search).get("symbol") || "AAPL";
  }

  function updatePortfolioCount() {
    document.querySelectorAll("[data-portfolio-count]").forEach((node) => {
      node.textContent = getPortfolio().length;
    });
  }

  function setupSearch() {
    const list = document.querySelector("#ticker-list");
    const form = document.querySelector("#ticker-search");
    if (!list || !form) return;

    list.innerHTML = stocks.map((stock) => `<option value="${stock.symbol}">${stock.name}</option>`).join("");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = form.querySelector("input");
      const stock = findStock(input.value);
      if (!stock) {
        input.value = "";
        input.placeholder = "No encontrado. Prueba AAPL, MSFT, TSLA o AMZN";
        return;
      }
      window.location.href = `index.html?symbol=${stock.symbol}`;
    });
  }

  function renderChart(stock, range) {
    const svg = document.querySelector("#price-chart");
    if (!svg) return;

    const values = stock.charts[range];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = Math.max((max - min) * 0.18, 0.8);
    const floor = min - pad;
    const ceiling = max + pad;
    const width = 900;
    const height = 440;
    const left = 62;
    const right = 850;
    const top = 48;
    const bottom = 368;
    const plotWidth = right - left;
    const plotHeight = bottom - top;
    const positive = values[values.length - 1] >= values[0];
    const color = positive ? "#15130f" : "#c63b3b";
    const fill = positive ? "#11845b" : "#c63b3b";

    const points = values.map((value, index) => {
      const x = left + (plotWidth * index) / (values.length - 1);
      const y = bottom - ((value - floor) / (ceiling - floor)) * plotHeight;
      return [x, y];
    });

    const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"}${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${right} ${bottom} L${left} ${bottom} Z`;
    const grid = [top, top + plotHeight * 0.25, top + plotHeight * 0.5, top + plotHeight * 0.75, bottom];
    const labels = [ceiling, ceiling - (ceiling - floor) * 0.25, ceiling - (ceiling - floor) * 0.5, ceiling - (ceiling - floor) * 0.75];
    const last = points[points.length - 1];

    svg.innerHTML = `
      <rect width="${width}" height="${height}" fill="#fffdf8"></rect>
      <g stroke="#e5ded3" stroke-width="1">
        ${grid.map((y) => `<line x1="${left}" y1="${y}" x2="${right}" y2="${y}"></line>`).join("")}
        <line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}"></line>
        <line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}"></line>
      </g>
      ${labels.map((label, index) => `<text class="axis-label" x="14" y="${grid[index] + 5}">$${label.toFixed(0)}</text>`).join("")}
      <text class="axis-label" x="66" y="405">${range === "1W" ? "Lun" : "10:00"}</text>
      <text class="axis-label" x="270" y="405">${range === "1W" ? "Mie" : "12:00"}</text>
      <text class="axis-label" x="472" y="405">${range === "1W" ? "Vie" : "14:00"}</text>
      <text class="axis-label" x="676" y="405">${range === "1W" ? "Hoy" : "16:00"}</text>
      <path d="${areaPath}" fill="${fill}" opacity="0.09"></path>
      <path d="${linePath}" fill="none" stroke="${color}" stroke-width="4" stroke-linejoin="round"></path>
      <circle cx="${last[0]}" cy="${last[1]}" r="7" fill="${color}"></circle>
      <line x1="${last[0]}" y1="${last[1]}" x2="${last[0]}" y2="${bottom}" stroke="${color}" stroke-dasharray="4 8"></line>
    `;
  }

  function renderDetail() {
    const stock = findStock(currentSymbol()) || stocks[0];
    const portfolio = getPortfolio();
    const isSaved = portfolio.includes(stock.symbol);

    document.querySelector("[data-company-name]").textContent = stock.name;
    document.querySelector("[data-symbol]").textContent = stock.symbol;
    document.querySelector("[data-sector]").textContent = stock.sector;
    document.querySelector("[data-price]").textContent = money(stock.price);
    document.querySelector("[data-change]").textContent = `${stock.change > 0 ? "+" : ""}${stock.change.toFixed(2)}%`;
    document.querySelector("[data-change]").className = `day-change ${stock.change >= 0 ? "positive" : "negative"}`;
    document.querySelector("[data-market-note]").textContent = stock.note;
    document.querySelector("[data-chart-summary]").textContent = stock.summary;
    document.querySelector("[data-analysis-summary]").textContent = stock.analysis.reading;
    document.querySelector("[data-strength]").textContent = stock.analysis.strength;
    document.querySelector("[data-risk]").textContent = stock.analysis.risk;
    document.querySelector("[data-reading]").textContent = stock.analysis.reading;

    document.querySelector("[data-metrics]").innerHTML = Object.entries(stock.metrics)
      .map(([label, value]) => `<div class="metric"><b>${label}</b><strong>${value}</strong></div>`)
      .join("");

    document.querySelector("[data-news]").innerHTML = stock.news
      .map(([kind, title, text]) => `
        <article class="news-card">
          <div class="thumb ${kind}"></div>
          <div><h3>${title}</h3><p>${text}</p></div>
        </article>
      `)
      .join("");

    const addButton = document.querySelector("[data-add-portfolio]");
    addButton.textContent = isSaved ? "Guardada en portafolio" : "Anadir al portafolio";
    addButton.classList.toggle("saved", isSaved);
    addButton.onclick = () => {
      const nextPortfolio = getPortfolio();
      if (!nextPortfolio.includes(stock.symbol)) nextPortfolio.push(stock.symbol);
      setPortfolio(nextPortfolio);
      addButton.textContent = "Guardada en portafolio";
      addButton.classList.add("saved");
    };

    document.querySelectorAll("[data-range]").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelectorAll("[data-range]").forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        renderChart(stock, button.dataset.range);
      });
    });

    renderChart(stock, "1D");
  }

  function renderPortfolio() {
    const symbols = getPortfolio();
    const saved = symbols.map(findStock).filter(Boolean);
    const list = document.querySelector("[data-portfolio-list]");
    const cap = saved.reduce((sum, stock) => sum + stock.marketCapRaw, 0);
    const average = saved.length ? saved.reduce((sum, stock) => sum + stock.change, 0) / saved.length : 0;

    document.querySelector("[data-summary-count]").textContent = saved.length;
    document.querySelector("[data-summary-cap]").textContent = cap ? `$${(cap / 1000).toFixed(2)}T` : "$0";
    document.querySelector("[data-summary-change]").textContent = `${average >= 0 ? "+" : ""}${average.toFixed(2)}%`;

    if (!saved.length) {
      list.innerHTML = `
        <div class="empty-state">
          <h2>Tu portafolio esta vacio</h2>
          <p>Agrega Apple u otra empresa desde la pantalla de detalle para empezar tu seguimiento.</p>
          <a class="add-portfolio-button inline" href="index.html?symbol=AAPL">Ver Apple</a>
        </div>
      `;
      return;
    }

    list.innerHTML = saved.map((stock) => `
      <article class="portfolio-row" data-row="${stock.symbol}">
        <div>
          <h3>${stock.name}</h3>
          <span>${stock.symbol} · ${stock.sector.split("·").pop().trim()}</span>
        </div>
        <div><span>Precio</span><strong>${money(stock.price)}</strong></div>
        <div><span>Dia</span><strong class="${stock.change >= 0 ? "positive-text" : "negative-text"}">${stock.change >= 0 ? "+" : ""}${stock.change.toFixed(2)}%</strong></div>
        <div><span>Capitalizacion</span><strong>${stock.metrics.Capitalizacion}</strong></div>
        <div><span>Dividendo</span><strong>${stock.metrics.Dividendo}</strong></div>
        <div class="row-actions">
          <a class="text-button" href="index.html?symbol=${stock.symbol}">Ver</a>
          <button class="text-button danger" type="button" data-remove="${stock.symbol}">Quitar</button>
        </div>
      </article>
    `).join("");

    list.querySelectorAll("[data-remove]").forEach((button) => {
      button.addEventListener("click", () => {
        setPortfolio(getPortfolio().filter((symbol) => symbol !== button.dataset.remove));
        renderPortfolio();
      });
    });
  }

  setupSearch();
  updatePortfolioCount();
  if (page === "detail") renderDetail();
  if (page === "portfolio") renderPortfolio();
})();
