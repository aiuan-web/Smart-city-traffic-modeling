(function initDatabasePage() {
  const dbVehiclesCount = document.getElementById("dbVehiclesCount");
  const dbTrafficLightsCount = document.getElementById("dbTrafficLightsCount");
  const dbAnalyticsCount = document.getElementById("dbAnalyticsCount");
  const dbActionsCount = document.getElementById("dbActionsCount");

  const dbVehiclesTable = document.getElementById("dbVehiclesTable");
  const dbTrafficLightsTable = document.getElementById("dbTrafficLightsTable");
  const dbAnalyticsTable = document.getElementById("dbAnalyticsTable");
  const dbActionsTable = document.getElementById("dbActionsTable");

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString("ru-RU");
  }

  function emptyRow(columns) {
    return `
      <tr>
        <td colspan="${columns}" class="placeholder-cell">
          Данных пока нет. Запусти симуляцию и подожди 5–10 секунд.
        </td>
      </tr>
    `;
  }

  function renderVehicles(rows) {
    if (!dbVehiclesTable) return;

    if (!rows.length) {
      dbVehiclesTable.innerHTML = emptyRow(7);
      return;
    }

    dbVehiclesTable.innerHTML = rows.map((row) => `
      <tr>
        <td>${row.id}</td>
        <td>${row.plate_number}</td>
        <td>${row.vehicle_type}</td>
        <td>${row.route_label || "—"}</td>
        <td>${Number(row.current_speed || 0).toFixed(1)} км/ч</td>
        <td>${row.is_active ? "Да" : "Нет"}</td>
        <td>${formatDate(row.created_at)}</td>
      </tr>
    `).join("");
  }

  function renderTrafficLights(rows) {
    if (!dbTrafficLightsTable) return;

    if (!rows.length) {
      dbTrafficLightsTable.innerHTML = emptyRow(6);
      return;
    }

    dbTrafficLightsTable.innerHTML = rows.map((row) => `
      <tr>
        <td>${row.id}</td>
        <td>${row.intersection_code}</td>
        <td>${String(row.mode || "—").toUpperCase()}</td>
        <td>${row.horizontal_state || "—"}</td>
        <td>${row.vertical_state || "—"}</td>
        <td>${formatDate(row.updated_at)}</td>
      </tr>
    `).join("");
  }

  function renderAnalytics(rows) {
    if (!dbAnalyticsTable) return;

    if (!rows.length) {
      dbAnalyticsTable.innerHTML = emptyRow(8);
      return;
    }

    dbAnalyticsTable.innerHTML = rows.map((row) => `
      <tr>
        <td>${row.id}</td>
        <td>${row.total_vehicles}</td>
        <td>${row.moving_vehicles}</td>
        <td>${row.stopped_vehicles}</td>
        <td>${Number(row.average_speed || 0).toFixed(1)} км/ч</td>
        <td>${row.congestion_level}</td>
        <td>${row.weather}</td>
        <td>${formatDate(row.created_at)}</td>
      </tr>
    `).join("");
  }

  function renderActions(rows) {
    if (!dbActionsTable) return;

    if (!rows.length) {
      dbActionsTable.innerHTML = emptyRow(6);
      return;
    }

    dbActionsTable.innerHTML = rows.map((row) => `
      <tr>
        <td>${row.id}</td>
        <td>${row.action_type}</td>
        <td>${row.target_type || "—"}</td>
        <td>${row.target_id || "—"}</td>
        <td>${row.description || "—"}</td>
        <td>${formatDate(row.created_at)}</td>
      </tr>
    `).join("");
  }

  async function loadDatabase() {
    try {
      const response = await fetch("/api/database");
      const data = await response.json();

      const tables = data.tables || {};

      const vehicles = tables.vehicles || [];
      const trafficLights = tables.trafficLights || [];
      const analytics = tables.analytics || [];
      const actions = tables.actions || [];

      if (dbVehiclesCount) dbVehiclesCount.textContent = String(vehicles.length);
      if (dbTrafficLightsCount) dbTrafficLightsCount.textContent = String(trafficLights.length);
      if (dbAnalyticsCount) dbAnalyticsCount.textContent = String(analytics.length);
      if (dbActionsCount) dbActionsCount.textContent = String(actions.length);

      renderVehicles(vehicles);
      renderTrafficLights(trafficLights);
      renderAnalytics(analytics);
      renderActions(actions);
    } catch (error) {
      console.error("Ошибка загрузки базы данных:", error);

      if (dbVehiclesTable) dbVehiclesTable.innerHTML = emptyRow(7);
      if (dbTrafficLightsTable) dbTrafficLightsTable.innerHTML = emptyRow(6);
      if (dbAnalyticsTable) dbAnalyticsTable.innerHTML = emptyRow(8);
      if (dbActionsTable) dbActionsTable.innerHTML = emptyRow(6);
    }
  }

  loadDatabase();
  setInterval(loadDatabase, 5000);
})();