class MapInteractionController {
  constructor(options) {
    this.canvas = options.canvas;
    this.canvasStage = options.canvasStage;
    this.simulation = options.simulation;
    this.popupManager = options.popupManager;
    this.drawEngine = options.drawEngine;
  }

  initialize() {
    if (!this.canvas) {
      return;
    }

    this.canvas.addEventListener("click", (event) => {
      this.handleCanvasClick(event);
    });

    document.addEventListener("click", (event) => {
      const clickedInsidePopup = event.target.closest(".map-popup");
      const clickedCanvas = event.target.closest("#cityCanvas");

      if (!clickedInsidePopup && !clickedCanvas) {
        this.popupManager.clear();

        if (this.drawEngine && typeof this.drawEngine.clearSelectedVehicle === "function") {
          this.drawEngine.clearSelectedVehicle();
        }
      }
    });
  }

  handleCanvasClick(event) {
    const point = this.getCanvasPoint(event);
    const vehicle = this.simulation.getVehicleAtPoint(point.x, point.y);

    if (vehicle) {
      if (this.drawEngine && typeof this.drawEngine.setSelectedVehicle === "function") {
        this.drawEngine.setSelectedVehicle(vehicle);
      }

      this.popupManager.toggleVehiclePopup(
        vehicle,
        point.screenX + 12,
        point.screenY + 12
      );

      return;
    }

    const trafficLightPayload = this.simulation.getTrafficLightAtPoint(point.x, point.y);

    if (trafficLightPayload) {
      if (this.drawEngine && typeof this.drawEngine.clearSelectedVehicle === "function") {
        this.drawEngine.clearSelectedVehicle();
      }

      this.popupManager.toggleTrafficLightPopup(
        trafficLightPayload,
        point.screenX + 12,
        point.screenY + 12,
        async (actionPayload) => {
          await this.applyTrafficLightAction(actionPayload);
          this.drawEngine.render();
        }
      );

      return;
    }

    this.popupManager.clear();

    if (this.drawEngine && typeof this.drawEngine.clearSelectedVehicle === "function") {
      this.drawEngine.clearSelectedVehicle();
    }
  }

  async applyTrafficLightAction(payload) {
    const light = this.simulation.getLightByIntersectionCode(payload.intersectionCode);

    if (!light) {
      return;
    }

    if (payload.action === "mode") {
      light.setMode(payload.value);
    }

    if (payload.action === "manual") {
      light.setManualState(payload.axis, payload.value);
    }

    if (payload.action === "clear-manual") {
      light.clearManualOverride();
    }

    await this.saveTrafficLightToDatabase(light, payload);
  }

  async saveTrafficLightToDatabase(light, payload) {
    try {
      await fetch("/api/database/traffic-light", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          intersectionCode: light.intersectionCode,
          mode: light.mode,
          horizontalState: light.horizontalState,
          verticalState: light.verticalState
        })
      });

      await fetch("/api/database/action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          actionType: "traffic_light_change",
          targetType: "traffic_light",
          targetId: light.intersectionCode,
          description: `Светофор ${light.intersectionCode}: действие ${payload.action}, значение ${payload.value || "manual cleared"}`
        })
      });
    } catch (error) {
      console.error("Не удалось сохранить светофор:", error);
    }
  }

  getCanvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();

    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    return {
      x,
      y,
      screenX: event.clientX - rect.left,
      screenY: event.clientY - rect.top
    };
  }
}

window.MapInteractionController = MapInteractionController;