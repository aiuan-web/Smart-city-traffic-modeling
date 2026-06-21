(function initializeMainPage() {
  const canvas = document.getElementById("cityCanvas");

  if (!canvas || !window.CITY_CONFIG) {
    return;
  }

  const simulation = new Simulation(window.CITY_CONFIG);
  const aiTrafficController = new AiTrafficController(simulation);
  const parkingController = new ParkingController(simulation, window.CITY_CONFIG);
  const drawEngine = new DrawEngine(canvas, simulation, window.CITY_CONFIG);

  const popupContainer = document.getElementById("popupContainer");
  const popupManager = new PopupManager(popupContainer);

  const startBtn = document.getElementById("startSimulationBtn");
  const pauseBtn = document.getElementById("pauseSimulationBtn");
  const resetBtn = document.getElementById("resetSimulationBtn");

  const zoomInBtn = document.getElementById("zoomInBtn");
  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const resetViewBtn = document.getElementById("resetViewBtn");
  const fullscreenMapBtn = document.getElementById("fullscreenMapBtn");
  const fullscreenSidebarToggle = document.getElementById("fullscreenSidebarToggle");
  const closeSidebarBtn = document.getElementById("closeSidebarBtn");

  const fsStartBtn = document.getElementById("fsStartBtn");
  const fsPauseBtn = document.getElementById("fsPauseBtn");
  const fsResetBtn = document.getElementById("fsResetBtn");

  const mapCard = document.getElementById("mapCard");
  const mainSidebar = document.getElementById("mainSidebar");
  const canvasStage = document.getElementById("canvasStage");

  const simulationStatus = document.getElementById("simulationStatus");
  const vehicleCountValue = document.getElementById("vehicleCountValue");
  const avgSpeedValue = document.getElementById("avgSpeedValue");
  const stoppedCountValue = document.getElementById("stoppedCountValue");
  const aiHintStatus = document.getElementById("aiHintStatus");

  const vehiclePlateInput = document.getElementById("vehiclePlateInput");
  const addNewVehicleBtn = document.getElementById("addNewVehicleBtn");
  const restoreVehicleBtn = document.getElementById("restoreVehicleBtn");
  const vehicleControlMessage = document.getElementById("vehicleControlMessage");
  const removedVehiclesList = document.getElementById("removedVehiclesList");
  const MAP_STATE_KEY = "SMART_CITY_MAP_STATE";

  let zoomLevel = 0.62;
  let isFullscreen = false;
  let drawerOpen = false;

  let panX = 0;
  let panY = 0;
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;
  let panOriginX = 0;
  let panOriginY = 0;

  let lastDatabaseSaveAt = 0;

  function applyZoom() {
    if (!canvasStage) return;
    canvasStage.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomLevel})`;
  }

  function updateFullscreenUi() {
    if (!mapCard || !mainSidebar || !fullscreenSidebarToggle || !fullscreenMapBtn) return;

    document.body.classList.toggle("map-fullscreen-mode", isFullscreen);
    mapCard.classList.toggle("is-fullscreen", isFullscreen);

    const fsControls = document.getElementById("fullscreenControls");

    if (isFullscreen) {
      fullscreenMapBtn.textContent = "Обычный режим";
      fullscreenSidebarToggle.classList.remove("hidden-btn");

      if (fsControls) fsControls.classList.remove("hidden-btn");

      if (drawerOpen) {
        mainSidebar.classList.add("fullscreen-drawer");
        mainSidebar.classList.remove("hidden-in-fullscreen");
      } else {
        mainSidebar.classList.remove("fullscreen-drawer");
        mainSidebar.classList.add("hidden-in-fullscreen");
      }
    } else {
      fullscreenMapBtn.textContent = "На весь экран";
      fullscreenSidebarToggle.classList.add("hidden-btn");
      mainSidebar.classList.remove("fullscreen-drawer");
      mainSidebar.classList.remove("hidden-in-fullscreen");
      drawerOpen = false;

      if (fsControls) fsControls.classList.add("hidden-btn");
    }
  }

  async function fetchBackendState() {
    try {
      const response = await fetch("/api/simulation/state");
      const payload = await response.json();

      if (!payload.success || !payload.state) {
        return null;
      }

      return payload.state;
    } catch (error) {
      console.error("Не удалось получить backend state:", error);
      return null;
    }
  }

  function applyBackendStateToFrontend(state) {
    if (!state) return;

    simulation.isRunning = Boolean(state.running);

    if (state.stats) {
      simulation.stats.totalVehicles = Number(state.stats.totalVehicles || 0);
      simulation.stats.movingVehicles = Number(state.stats.movingVehicles || 0);
      simulation.stats.stoppedVehicles = Number(state.stats.stoppedVehicles || 0);
      simulation.stats.averageSpeed = Number(state.stats.averageSpeed || 0);
      simulation.stats.aiInterventions = Number(state.stats.aiInterventions || 0);
    }

    localStorage.setItem("SMART_CITY_STATS", JSON.stringify({
      stats: simulation.stats,
      intersections: simulation.intersections.map((i) => ({
        code: i.code,
        currentLoad: i.currentLoad,
        averageSpeed: i.averageSpeed,
        queueLength: i.queueLength,
        congestionLevel: i.congestionLevel
      })),
      cameras: (simulation.trafficCameras || []).map((camera) => camera.getAiSignal()),
      weather: state.weather || "clear",
      savedAt: Date.now()
    }));

    updateStatusPanel();
  }

  async function syncBackendState() {
    const state = await fetchBackendState();
    applyBackendStateToFrontend(state);
  }

  async function startBackendSimulation() {
    try {
      await fetch("/api/simulation/start");
      simulation.start();
      await syncBackendState();
      await logUserAction("start_simulation", "simulation", "main", "Пользователь запустил backend симуляцию");
    } catch (error) {
      console.error("Не удалось запустить backend simulation:", error);
    }
  }

  async function pauseBackendSimulation() {
    try {
      await fetch("/api/simulation/pause");
      simulation.pause();
      await syncBackendState();
      await logUserAction("pause_simulation", "simulation", "main", "Пользователь остановил backend симуляцию");
    } catch (error) {
      console.error("Не удалось остановить backend simulation:", error);
    }
  }

  async function resetBackendSimulation() {
    try {
      await fetch("/api/simulation/reset");
      simulation.reset();
      localStorage.removeItem(MAP_STATE_KEY);
      popupManager.clear();

      if (drawEngine.clearSelectedVehicle) {
        drawEngine.clearSelectedVehicle();
      }

      await syncBackendState();
      saveAnalyticsSnapshot();
      await logUserAction("reset_simulation", "simulation", "main", "Пользователь сбросил backend симуляцию");
    } catch (error) {
      console.error("Не удалось сбросить backend simulation:", error);
    }
  }

  function updateStatusPanel() {
    if (simulationStatus) {
      simulationStatus.textContent = simulation.isRunning ? "Запущена" : "Остановлена";
    }

    if (vehicleCountValue) {
      vehicleCountValue.textContent = String(simulation.stats.totalVehicles);
    }

    if (avgSpeedValue) {
      avgSpeedValue.textContent = `${Number(simulation.stats.averageSpeed || 0).toFixed(1)} км/ч`;
    }

    if (stoppedCountValue) {
      stoppedCountValue.textContent = String(simulation.stats.stoppedVehicles);
    }

    if (aiHintStatus) {
      aiHintStatus.textContent = simulation.stats.aiInterventions > 0
        ? `Активен (${simulation.stats.aiInterventions})`
        : "Ожидание";
    }
  }

  function saveAnalyticsSnapshot() {
    try {
      const cameraSignals = JSON.parse(
        localStorage.getItem("SMART_CITY_CAMERA_SIGNALS") || "{}"
      );

      const weather = window.weatherController?.getWeather?.() || "clear";

      localStorage.setItem("SMART_CITY_STATS", JSON.stringify({
        stats: {
          totalVehicles: simulation.stats.totalVehicles,
          movingVehicles: simulation.stats.movingVehicles,
          stoppedVehicles: simulation.stats.stoppedVehicles,
          averageSpeed: simulation.stats.averageSpeed,
          aiInterventions: simulation.stats.aiInterventions
        },
        intersections: simulation.intersections.map((i) => ({
          code: i.code,
          currentLoad: i.currentLoad,
          averageSpeed: i.averageSpeed,
          queueLength: i.queueLength,
          congestionLevel: i.congestionLevel
        })),
        cameras: cameraSignals.signals || [],
        weather,
        savedAt: Date.now()
      }));
    } catch (error) {
      console.error("Не удалось сохранить аналитику:", error);
    }
  }

  function saveMapState() {
  try {
    localStorage.setItem(MAP_STATE_KEY, JSON.stringify(simulation.exportState()));
  } catch (error) {
    console.error("Не удалось сохранить карту:", error);
  }
}

function restoreMapState() {
  try {
    const raw = localStorage.getItem(MAP_STATE_KEY);

    if (!raw) {
      return false;
    }

    const savedState = JSON.parse(raw);

    const restored = simulation.importState(savedState);

    if (restored) {
      updateStatusPanel();
      drawEngine.render();
    }

    return restored;
  } catch (error) {
    console.error("Не удалось восстановить карту:", error);
    return false;
  }
}

  async function saveAnalyticsToDatabase() {
    try {
    } catch (error) {
      console.error("Не удалось сохранить данные в БД:", error);
    }
  }

  async function saveVehiclesToDatabase() {
    try {
      const tasks = simulation.vehicles.slice(0, 10).map((vehicle) => {
        return fetch("/api/database/vehicle", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            plateNumber: vehicle.plateNumber,
            vehicleType: vehicle.type,
            routeLabel: vehicle.routeLabel,
            currentSpeed: vehicle.speed,
            isActive: true
          })
        });
      });

      await Promise.all(tasks);
    } catch (error) {
      console.error("Не удалось сохранить машины в БД:", error);
    }
  }

  async function logUserAction(actionType, targetType, targetId, description) {
    try {
      await fetch("/api/database/action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          actionType,
          targetType,
          targetId,
          description
        })
      });
    } catch (error) {
      console.error("Не удалось сохранить действие:", error);
    }
  }

  function showVehicleMessage(message, type = "success") {
    if (!vehicleControlMessage) return;

    vehicleControlMessage.textContent = message;
    vehicleControlMessage.classList.remove("success", "error");
    vehicleControlMessage.classList.add(type);
  }

  function normalizePlate(value) {
    return String(value || "").trim().toUpperCase();
  }

  async function fetchDatabaseVehicles() {
    const response = await fetch("/api/database");
    const data = await response.json();
    return data?.tables?.vehicles || [];
  }

  async function renderRemovedVehiclesList() {
    if (!removedVehiclesList) return;

    try {
      const dbVehicles = await fetchDatabaseVehicles();
      const removed = dbVehicles.filter((vehicle) => Number(vehicle.is_active) === 0);

      if (!removed.length) {
        removedVehiclesList.innerHTML = "Пока нет убранных машин";
        return;
      }

      removedVehiclesList.innerHTML = removed.map((vehicle) => `
        <div class="removed-vehicle-item">
          <strong>${vehicle.plate_number}</strong>
          <span>${vehicle.route_label || "Маршрут жоқ"}</span>
        </div>
      `).join("");
    } catch (error) {
      removedVehiclesList.innerHTML = "Не удалось загрузить список";
    }
  }

  function animationLoop(timestamp) {
    simulation.update(timestamp);
    aiTrafficController.update(timestamp);
    parkingController.update();
    drawEngine.render();
    updateStatusPanel();
    saveAnalyticsSnapshot();
    saveMapState();

    if (timestamp - lastDatabaseSaveAt > 5000) {
      lastDatabaseSaveAt = timestamp;
      saveAnalyticsToDatabase();
      saveVehiclesToDatabase();
    }

    window.requestAnimationFrame(animationLoop);
  }

  if (startBtn) {
    startBtn.addEventListener("click", startBackendSimulation);
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", pauseBackendSimulation);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetBackendSimulation);
  }

  if (fsStartBtn) {
    fsStartBtn.addEventListener("click", startBackendSimulation);
  }

  if (fsPauseBtn) {
    fsPauseBtn.addEventListener("click", pauseBackendSimulation);
  }

  if (fsResetBtn) {
    fsResetBtn.addEventListener("click", resetBackendSimulation);
  }

  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", () => {
      zoomLevel = Math.min(1.6, zoomLevel + 0.12);
      applyZoom();
    });
  }

  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", () => {
      zoomLevel = Math.max(0.35, zoomLevel - 0.12);
      applyZoom();
    });
  }

  if (resetViewBtn) {
    resetViewBtn.addEventListener("click", () => {
      zoomLevel = 0.62;
      panX = 0;
      panY = 0;
      applyZoom();
    });
  }

  if (canvasStage) {
    canvasStage.addEventListener("mousedown", (event) => {
      if (event.button !== 0) return;
      if (event.target.closest(".map-popup")) return;

      isPanning = true;
      panStartX = event.clientX;
      panStartY = event.clientY;
      panOriginX = panX;
      panOriginY = panY;
      canvasStage.classList.add("is-panning");
    });

    window.addEventListener("mousemove", (event) => {
      if (!isPanning) return;

      panX = panOriginX + (event.clientX - panStartX);
      panY = panOriginY + (event.clientY - panStartY);

      applyZoom();
    });

    window.addEventListener("mouseup", () => {
      isPanning = false;
      canvasStage.classList.remove("is-panning");
    });
  }

  if (fullscreenMapBtn) {
    fullscreenMapBtn.addEventListener("click", () => {
      isFullscreen = !isFullscreen;
      updateFullscreenUi();
      applyZoom();
    });
  }

  if (fullscreenSidebarToggle) {
    fullscreenSidebarToggle.addEventListener("click", () => {
      if (!isFullscreen) return;

      drawerOpen = !drawerOpen;
      updateFullscreenUi();
    });
  }

  if (closeSidebarBtn) {
    closeSidebarBtn.addEventListener("click", () => {
      drawerOpen = false;
      updateFullscreenUi();
    });
  }

  window.addEventListener("smart-city-remove-vehicle", async (event) => {
    const { vehicleId, plateNumber } = event.detail || {};

    const removedVehicle = simulation.removeVehicleById(vehicleId);

    if (!removedVehicle) return;

    if (drawEngine.clearSelectedVehicle) {
      drawEngine.clearSelectedVehicle();
    }

    popupManager.clear();
    updateStatusPanel();
    saveAnalyticsSnapshot();

    try {
      await fetch("/api/database/vehicle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plateNumber: removedVehicle.plateNumber,
          vehicleType: removedVehicle.type,
          routeLabel: removedVehicle.routeLabel,
          currentSpeed: removedVehicle.speed,
          isActive: false
        })
      });

      await logUserAction(
        "remove_vehicle",
        "vehicle",
        plateNumber,
        `Пользователь убрал машину ${plateNumber} с карты`
      );

      renderRemovedVehiclesList();
    } catch (error) {
      console.error("Не удалось сохранить удаление машины:", error);
    }
  });

  if (addNewVehicleBtn) {
    addNewVehicleBtn.addEventListener("click", async () => {
      const plateNumber = normalizePlate(vehiclePlateInput?.value);

      if (!plateNumber) {
        showVehicleMessage("Введите госномер", "error");
        return;
      }

      if (simulation.plateExists(plateNumber)) {
        showVehicleMessage("Такая машина уже есть на карте", "error");
        return;
      }

      const dbVehicles = await fetchDatabaseVehicles();
      const existsInDb = dbVehicles.some((vehicle) =>
        String(vehicle.plate_number).toLowerCase() === plateNumber.toLowerCase()
      );

      if (existsInDb) {
        showVehicleMessage("Такой госномер уже есть в базе. Введите другой", "error");
        return;
      }

      const vehicle = simulation.createVehicleWithPlate(plateNumber);

      if (!vehicle) {
        showVehicleMessage("Не удалось добавить машину", "error");
        return;
      }

      await fetch("/api/database/vehicle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plateNumber: vehicle.plateNumber,
          vehicleType: vehicle.type,
          routeLabel: vehicle.routeLabel,
          currentSpeed: vehicle.speed,
          isActive: true
        })
      });

      await logUserAction(
        "add_new_vehicle",
        "vehicle",
        vehicle.plateNumber,
        `Пользователь добавил новую машину ${vehicle.plateNumber}`
      );

      updateStatusPanel();
      saveAnalyticsSnapshot();

      if (vehiclePlateInput) {
        vehiclePlateInput.value = "";
      }

      showVehicleMessage(`Машина ${vehicle.plateNumber} добавлена`, "success");
      renderRemovedVehiclesList();
    });
  }

  if (restoreVehicleBtn) {
    restoreVehicleBtn.addEventListener("click", async () => {
      const dbVehicles = await fetchDatabaseVehicles();
      const inactiveVehicle = dbVehicles.find((vehicle) => Number(vehicle.is_active) === 0);

      if (!inactiveVehicle) {
        showVehicleMessage("Убранных машин в базе нет", "error");
        return;
      }

      const restoredVehicle = simulation.restoreVehicleFromDatabase(inactiveVehicle);

      if (!restoredVehicle) {
        showVehicleMessage("Эта машина уже есть на карте", "error");
        return;
      }

      await fetch("/api/database/vehicle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plateNumber: restoredVehicle.plateNumber,
          vehicleType: restoredVehicle.type,
          routeLabel: restoredVehicle.routeLabel,
          currentSpeed: restoredVehicle.speed,
          isActive: true
        })
      });

      await logUserAction(
        "restore_vehicle",
        "vehicle",
        restoredVehicle.plateNumber,
        `Пользователь вернул машину ${restoredVehicle.plateNumber} на карту`
      );

      updateStatusPanel();
      saveAnalyticsSnapshot();

      showVehicleMessage(`Машина ${restoredVehicle.plateNumber} возвращена`, "success");
      renderRemovedVehiclesList();
    });
  }

  const interactionController = new MapInteractionController({
    canvas,
    canvasStage,
    simulation,
    popupManager,
    drawEngine
  });

  interactionController.initialize();

  applyZoom();
  updateFullscreenUi();
 restoreMapState();
drawEngine.render();
updateStatusPanel();
saveAnalyticsSnapshot();
renderRemovedVehiclesList();

syncBackendState();
  setInterval(syncBackendState, 1000);
  setInterval(renderRemovedVehiclesList, 5000);

  window.requestAnimationFrame(animationLoop);

  window.__SMART_CITY__ = {
  simulation,
  drawEngine,
  popupManager,
  interactionController,
  aiTrafficController,
  parkingController
};
})();