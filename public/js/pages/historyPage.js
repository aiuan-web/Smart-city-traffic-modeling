(function initHistoryPage() {
  const analyticsCount = document.getElementById("historyAnalyticsCount");
  const congestionCount = document.getElementById("historyCongestionCount");
  const actionsCount = document.getElementById("historyActionsCount");
  const weatherValue = document.getElementById("historyWeatherValue");

  const congestionTable = document.getElementById("congestionHistoryTable");
  const analyticsTable = document.getElementById("analyticsHistoryTable");
  const actionsTable = document.getElementById("actionsHistoryTable");

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString("ru-RU");
  }

  function formatWeather(value) {
    if (value === "rain") return "🌧 Дождь";
    if (value === "clear") return "☀️ Ясно";
    return value || "—";
  }

  function formatCongestion(value) {
    if (value === "high") return "🔴 Высокая";
    if (value === "medium") return "🟡 Средняя";
    if (value === "low") return "🟢 Низкая";
    return value || "—";
  }

  function renderEmpty(table, columns) {
    if (!table) return;

    table.innerHTML = `
      <tr>
        <td colspan="${columns}" class="placeholder-cell">
          Данные пока не сохранены. Запусти симуляцию на главной странице и подожди 5–10 секунд.
        </td>
      </tr>
    `;
  }

  function renderCongestion(rows) {
    if (!congestionTable) return;

    if (!rows.length) {
      renderEmpty(congestionTable, 7);
      return;
    }

    congestionTable.innerHTML = rows.map((row) => `
      <tr>
        <td>${formatDate(row.created_at)}</td>
        <td>${row.intersection_code}</td>
        <td>${row.vehicle_count}</td>
        <td>${Number(row.average_speed || 0).toFixed(1)} км/ч</td>
        <td>${row.queue_length}</td>
        <td>${formatCongestion(row.congestion_level)}</td>
        <td>${formatWeather(row.weather)}</td>
      </tr>
    `).join("");
  }

  function renderAnalytics(rows) {
    if (!analyticsTable) return;

    if (!rows.length) {
      renderEmpty(analyticsTable, 7);
      return;
    }

    analyticsTable.innerHTML = rows.map((row) => `
      <tr>
        <td>${formatDate(row.created_at)}</td>
        <td>${row.total_vehicles}</td>
        <td>${row.moving_vehicles}</td>
        <td>${row.stopped_vehicles}</td>
        <td>${Number(row.average_speed || 0).toFixed(1)} км/ч</td>
        <td>${formatCongestion(row.congestion_level)}</td>
        <td>${formatWeather(row.weather)}</td>
      </tr>
    `).join("");
  }

  function renderActions(rows) {
    if (!actionsTable) return;

    if (!rows.length) {
      renderEmpty(actionsTable, 5);
      return;
    }

    actionsTable.innerHTML = rows.map((row) => `
      <tr>
        <td>${formatDate(row.created_at)}</td>
        <td>${row.action_type}</td>
        <td>${row.target_type || "—"}</td>
        <td>${row.target_id || "—"}</td>
        <td>${row.description || "—"}</td>
      </tr>
    `).join("");
  }

  async function loadHistory() {
    try {
      const response = await fetch("/api/history");
      const data = await response.json();

      const analytics = data.analytics || [];
      const congestion = data.congestion || [];
      const actions = data.actions || [];

      if (analyticsCount) analyticsCount.textContent = String(analytics.length);
      if (congestionCount) congestionCount.textContent = String(congestion.length);
      if (actionsCount) actionsCount.textContent = String(actions.length);

      if (weatherValue) {
        weatherValue.textContent = formatWeather(analytics[0]?.weather || congestion[0]?.weather);
      }

      renderCongestion(congestion);
      renderAnalytics(analytics);
      renderActions(actions);
    } catch (error) {
      console.error("Ошибка загрузки истории:", error);
      renderEmpty(congestionTable, 7);
      renderEmpty(analyticsTable, 7);
      renderEmpty(actionsTable, 5);
    }
  }

  loadHistory();
  setInterval(loadHistory, 5000);
})();