(function initAnalyticsPage() {
  const globalVehicles = document.getElementById("globalVehicles");
  const globalAvgSpeed = document.getElementById("globalAvgSpeed");
  const globalCongestion = document.getElementById("globalCongestion");
  const globalWeather = document.getElementById("globalWeather");

  const intersectionTable = document.getElementById("intersectionTableBody");
  const cameraTable = document.getElementById("cameraTableBody");
  const sqliteAnalyticsBody = document.getElementById("sqliteAnalyticsBody");
  const aiRecommendationsList = document.getElementById("aiRecommendationsList");

  const vehiclesChart = document.getElementById("vehiclesChart");
  const speedChart = document.getElementById("speedChart");
  const congestionChart = document.getElementById("congestionChart");
  const aiChart = document.getElementById("aiChart");

  const charts = {
    vehicles: [],
    speed: [],
    congestion: [],
    ai: []
  };

  const intersectionCodes = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C2", "C3", "C4"];

  function formatWeather(value) {
    return value === "rain" ? "🌧 Дождь" : "☀️ Ясно";
  }

  function formatCongestion(value) {
    if (value === "high") return "🔴 Пробка";
    if (value === "medium") return "🟡 Средняя";
    return "🟢 Свободно";
  }

  function calculateCongestion(stats) {
    if ((stats.averageSpeed || 0) < 10 || (stats.stoppedVehicles || 0) >= 12) return "high";
    if ((stats.averageSpeed || 0) < 25 || (stats.stoppedVehicles || 0) >= 6) return "medium";
    return "low";
  }

  function pushChartData(target, value) {
    target.push(Number(value || 0));
    if (target.length > 30) target.shift();
  }

  function drawLineChart(canvas, values, color) {
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const maxValue = Math.max(...values, 10);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(15,23,42,.08)";
    ctx.lineWidth = 1;

    for (let i = 1; i < 5; i += 1) {
      const y = (canvas.height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();

    values.forEach((value, index) => {
      const x = (canvas.width / Math.max(values.length - 1, 1)) * index;
      const y = canvas.height - (value / maxValue) * (canvas.height - 24) - 12;

      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();
  }

  function renderCharts(stats) {
    pushChartData(charts.vehicles, stats.totalVehicles);
    pushChartData(charts.speed, stats.averageSpeed);
    pushChartData(charts.congestion, stats.stoppedVehicles);
    pushChartData(charts.ai, stats.aiInterventions);

    drawLineChart(vehiclesChart, charts.vehicles, "#0099ff");
    drawLineChart(speedChart, charts.speed, "#31d67b");
    drawLineChart(congestionChart, charts.congestion, "#ff4d4d");
    drawLineChart(aiChart, charts.ai, "#a855f7");
  }

  function buildIntersections(state) {
    const stats = state.stats || {};
    const avgSpeed = Number(stats.averageSpeed || 0);
    const stopped = Number(stats.stoppedVehicles || 0);
    const total = Number(stats.totalVehicles || 0);

    return intersectionCodes.map((code, index) => {
      const queue = index % 3 === 0
        ? Math.min(stopped, 8)
        : Math.max(0, Math.floor(stopped / 3) - (index % 2));

      const currentLoad = Math.max(0, Math.round(total / intersectionCodes.length + (index % 4)));

      let congestionLevel = "low";
      if (queue >= 6 || avgSpeed < 10) congestionLevel = "high";
      else if (queue >= 3 || avgSpeed < 25) congestionLevel = "medium";

      return {
        code,
        currentLoad,
        averageSpeed: avgSpeed,
        queueLength: queue,
        congestionLevel
      };
    });
  }

  function buildCameras(intersections) {
    return intersections.map((item) => ({
      cameraId: `CAM-${item.code}`,
      intersectionCode: item.code,
      status: item.congestionLevel === "high" ? "danger" : item.congestionLevel === "medium" ? "warning" : "normal",
      vehicleCount: item.currentLoad,
      averageSpeed: item.averageSpeed,
      queueLength: item.queueLength
    }));
  }

  function renderIntersections(rows) {
    if (!intersectionTable) return;

    intersectionTable.innerHTML = rows.map((row) => `
      <tr>
        <td>${row.code}</td>
        <td>${row.currentLoad}</td>
        <td>${Number(row.averageSpeed || 0).toFixed(1)} км/ч</td>
        <td>${row.queueLength}</td>
        <td>${formatCongestion(row.congestionLevel)}</td>
        <td>${row.congestionLevel === "high" ? "AI: объезд нужен" : row.congestionLevel === "medium" ? "AI: усилить светофор" : "AI: стабильно"}</td>
      </tr>
    `).join("");
  }

  function renderCameras(rows) {
    if (!cameraTable) return;

    cameraTable.innerHTML = rows.map((camera) => `
      <tr>
        <td>${camera.cameraId}</td>
        <td>${camera.intersectionCode}</td>
        <td>${camera.status === "danger" ? "🔴 Пробка" : camera.status === "warning" ? "🟡 Нагрузка" : "🟢 Норма"}</td>
        <td>${camera.vehicleCount}</td>
        <td>${Number(camera.averageSpeed || 0).toFixed(1)} км/ч</td>
        <td>${camera.queueLength}</td>
      </tr>
    `).join("");
  }

  function renderAiRecommendations(stats, weather) {
    if (!aiRecommendationsList) return;

    const items = [];

    if ((stats.stoppedVehicles || 0) >= 10) {
      items.push(`<div class="ai-recommendation-item high"><strong>🔴 Высокая пробка</strong><p>AI обнаружил большое количество остановившихся машин и рекомендует изменить маршруты.</p></div>`);
    }

    if ((stats.averageSpeed || 0) < 18) {
      items.push(`<div class="ai-recommendation-item medium"><strong>🚦 Снижение скорости</strong><p>AI рекомендует увеличить зелёный сигнал на загруженных направлениях.</p></div>`);
    }

    if (weather === "rain") {
      items.push(`<div class="ai-recommendation-item medium"><strong>🌧 Дождливый режим</strong><p>AI усилил контроль движения из-за дождя.</p></div>`);
    }

    if (!items.length) {
      items.push(`<div class="ai-recommendation-item low"><strong>🟢 Система стабильна</strong><p>Критических пробок не обнаружено.</p></div>`);
    }

    aiRecommendationsList.innerHTML = items.join("");
  }

  async function renderBackendData() {
    try {
      const response = await fetch("/api/simulation/state");
      const payload = await response.json();

      if (!payload.success || !payload.state) return;

      const state = payload.state;
      const stats = state.stats || {};
      const congestion = calculateCongestion(stats);
      const intersections = buildIntersections(state);
      const cameras = buildCameras(intersections);

      if (globalVehicles) globalVehicles.textContent = stats.totalVehicles || 0;
      if (globalAvgSpeed) globalAvgSpeed.textContent = `${Number(stats.averageSpeed || 0).toFixed(1)} км/ч`;
      if (globalCongestion) globalCongestion.textContent = formatCongestion(congestion);
      if (globalWeather) globalWeather.textContent = formatWeather(state.weather);

      renderCharts(stats);
      renderIntersections(intersections);
      renderCameras(cameras);
      renderAiRecommendations(stats, state.weather);
    } catch (error) {
      console.error("Analytics backend error:", error);
    }
  }

  async function renderSqliteHistory() {
    if (!sqliteAnalyticsBody) return;

    try {
      const response = await fetch("/api/history");
      const data = await response.json();
      const rows = data.analytics || [];

      sqliteAnalyticsBody.innerHTML = rows.slice(0, 20).map((row) => `
        <tr>
          <td>${row.created_at}</td>
          <td>${row.total_vehicles}</td>
          <td>${row.stopped_vehicles}</td>
          <td>${Number(row.average_speed || 0).toFixed(1)} км/ч</td>
          <td>${formatCongestion(row.congestion_level)}</td>
          <td>${formatWeather(row.weather)}</td>
        </tr>
      `).join("");
    } catch (error) {
      console.error("SQLite analytics error:", error);
    }
  }

  renderBackendData();
  renderSqliteHistory();

  setInterval(renderBackendData, 1000);
  setInterval(renderSqliteHistory, 5000);
})();