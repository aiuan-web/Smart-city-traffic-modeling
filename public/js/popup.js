class PopupManager {
  constructor(container) {
    this.container = container;
    this.activePopup = null;
    this.activeType = null;
    this.activeTargetId = null;
  }

  clear() {
    if (!this.container) {
      return;
    }

    this.container.innerHTML = "";
    this.activePopup = null;
    this.activeType = null;
    this.activeTargetId = null;
  }

  toggleVehiclePopup(vehicle, screenX, screenY) {
    if (
      this.activeType === "vehicle" &&
      this.activeTargetId === vehicle.id
    ) {
      this.clear();
      return;
    }

    this.showVehiclePopup(vehicle, screenX, screenY);
  }

  toggleTrafficLightPopup(payload, screenX, screenY, onAction) {
    if (
      this.activeType === "traffic-light" &&
      this.activeTargetId === payload.light.id
    ) {
      this.clear();
      return;
    }

    this.showTrafficLightPopup(payload, screenX, screenY, onAction);
  }

  showVehiclePopup(vehicle, screenX, screenY) {
    this.clear();

    const info = vehicle.getInfo();

    const popup = document.createElement("div");
    popup.className = "map-popup vehicle-popup";
    popup.style.left = `${screenX}px`;
    popup.style.top = `${screenY}px`;

    popup.innerHTML = `
      <div class="popup-header">
        <strong>🚗 ${info.plateNumber}</strong>
        <button class="popup-close-btn" type="button">×</button>
      </div>

      <div class="popup-body">
        <div class="popup-row">
          <span>Тип</span>
          <strong>${info.type === "bus" ? "Автобус" : "Автомобиль"}</strong>
        </div>
        <div class="popup-row">
          <span>Скорость</span>
          <strong>${info.speed} км/ч</strong>
        </div>
        <div class="popup-row">
          <span>Статус</span>
          <strong>${this.formatVehicleStatus(info.status)}</strong>
        </div>
        <div class="popup-row">
          <span>Маршрут</span>
          <strong>${info.routeLabel}</strong>
        </div>
        <div class="popup-row">
          <span>Направление</span>
          <strong>${info.direction}</strong>
        </div>
      </div>
      <div class="popup-grid single-row">
  <button class="popup-action-btn red-btn" data-action="remove-vehicle">
    Убрать машину с карты
  </button>
</div>
    `;

    popup.querySelector(".popup-close-btn").addEventListener("click", () => {
      this.clear();
    });

    const removeVehicleBtn = popup.querySelector('[data-action="remove-vehicle"]');

if (removeVehicleBtn) {
  removeVehicleBtn.addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("smart-city-remove-vehicle", {
      detail: {
        vehicleId: vehicle.id,
        plateNumber: vehicle.plateNumber
      }
    }));

    this.clear();
  });
}

    this.container.appendChild(popup);

    this.activePopup = popup;
    this.activeType = "vehicle";
    this.activeTargetId = vehicle.id;
  }

  showTrafficLightPopup(payload, screenX, screenY, onAction) {
    this.clear();

    const { intersection, light } = payload;

    const modeClass = (mode) => {
      return light.mode === mode ? "active-blue-glow" : "";
    };

    const horizontalColorClass = (color) => {
      if (light.horizontalState !== color) return "";
      if (color === "red") return "active-red-glow";
      if (color === "yellow") return "active-yellow-glow";
      if (color === "green") return "active-green-glow";
      return "";
    };

    const verticalColorClass = (color) => {
      if (light.verticalState !== color) return "";
      if (color === "red") return "active-red-glow";
      if (color === "yellow") return "active-yellow-glow";
      if (color === "green") return "active-green-glow";
      return "";
    };

    const popup = document.createElement("div");
    popup.className = "map-popup traffic-light-popup";
    popup.style.left = `${screenX}px`;
    popup.style.top = `${screenY}px`;

    popup.innerHTML = `
      <div class="popup-header">
        <strong>🚦 Светофор ${intersection.code}</strong>
        <button class="popup-close-btn" type="button">×</button>
      </div>

      <div class="popup-body">
        <div class="popup-row">
          <span>Режим</span>
          <strong>${String(light.mode).toUpperCase()}</strong>
        </div>
        <div class="popup-row">
          <span>Горизонталь</span>
          <strong>${this.formatLightState(light.horizontalState)}</strong>
        </div>
        <div class="popup-row">
          <span>Вертикаль</span>
          <strong>${this.formatLightState(light.verticalState)}</strong>
        </div>
      </div>

      <div class="popup-section-title">Режимы</div>
      <div class="popup-grid">
        <button class="popup-action-btn ${modeClass("timer")}" data-action="mode" data-value="timer">TIMER</button>
        <button class="popup-action-btn ${modeClass("ai")}" data-action="mode" data-value="ai">AI</button>
        <button class="popup-action-btn ${modeClass("auto")}" data-action="mode" data-value="auto">AUTO</button>
      </div>

      <div class="popup-section-title">Горизонтальная дорога</div>
      <div class="popup-grid">
        <button class="popup-action-btn red-btn ${horizontalColorClass("red")}" data-action="manual" data-axis="horizontal" data-value="red">H 🔴</button>
        <button class="popup-action-btn yellow-btn ${horizontalColorClass("yellow")}" data-action="manual" data-axis="horizontal" data-value="yellow">H 🟡</button>
        <button class="popup-action-btn green-btn ${horizontalColorClass("green")}" data-action="manual" data-axis="horizontal" data-value="green">H 🟢</button>
      </div>

      <div class="popup-section-title">Вертикальная дорога</div>
      <div class="popup-grid">
        <button class="popup-action-btn red-btn ${verticalColorClass("red")}" data-action="manual" data-axis="vertical" data-value="red">V 🔴</button>
        <button class="popup-action-btn yellow-btn ${verticalColorClass("yellow")}" data-action="manual" data-axis="vertical" data-value="yellow">V 🟡</button>
        <button class="popup-action-btn green-btn ${verticalColorClass("green")}" data-action="manual" data-axis="vertical" data-value="green">V 🟢</button>
      </div>

      <div class="popup-grid single-row">
        <button class="popup-action-btn clear-btn" data-action="clear-manual">Снять manual</button>
      </div>
    `;

    popup.querySelector(".popup-close-btn").addEventListener("click", () => {
      this.clear();
    });

    popup.querySelectorAll(".popup-action-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.action;
        const value = button.dataset.value;
        const axis = button.dataset.axis;

        if (typeof onAction === "function") {
          onAction({
            action,
            value,
            axis,
            intersectionCode: intersection.code
          });
        }

        this.clear();
      });
    });

    this.container.appendChild(popup);

    this.activePopup = popup;
    this.activeType = "traffic-light";
    this.activeTargetId = light.id;
  }

  formatVehicleStatus(status) {
    switch (status) {
      case "moving":
        return "Едет";
      case "stopped":
        return "Стоит";
      case "slowing":
        return "Тормозит";
      case "arrived":
        return "Прибыл";
      case "idle":
        return "Ожидание";
      default:
        return status;
    }
  }

  formatLightState(state) {
    switch (state) {
      case "red":
        return "Красный";
      case "yellow":
        return "Жёлтый";
      case "green":
        return "Зелёный";
      case "blinking-green":
        return "Мигающий зелёный";
      default:
        return state;
    }
  }
}

window.PopupManager = PopupManager;