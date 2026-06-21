(function createRouteOverlay() {
  if (!window.DrawEngine) {
    return;
  }

  DrawEngine.prototype.setSelectedVehicle = function setSelectedVehicle(vehicle) {
    this.selectedVehicle = vehicle || null;
  };

  DrawEngine.prototype.clearSelectedVehicle = function clearSelectedVehicle() {
    this.selectedVehicle = null;
  };

  DrawEngine.prototype.drawSelectedVehicleRoute = function drawSelectedVehicleRoute() {
    const vehicle = this.selectedVehicle;

    if (!vehicle || !vehicle.routePoints || vehicle.routePoints.length < 2) {
      return;
    }

    this.drawRouteLine(vehicle.routePoints, "#2396ff", 7, 0.85);

    if (vehicle.aiRerouted && vehicle.aiRoutePoints && vehicle.aiRoutePoints.length > 1) {
      this.drawRouteLine(vehicle.aiRoutePoints, "#ff3d3d", 7, 0.85);
    }
  };

  DrawEngine.prototype.drawRouteLine = function drawRouteLine(points, color, width, alpha) {
    this.ctx.save();

    this.ctx.globalAlpha = alpha;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";

    this.ctx.shadowColor = color;
    this.ctx.shadowBlur = 14;

    this.ctx.beginPath();

    points.forEach((point, index) => {
      if (index === 0) {
        this.ctx.moveTo(point.x, point.y);
      } else {
        this.ctx.lineTo(point.x, point.y);
      }
    });

    this.ctx.stroke();

    this.ctx.shadowBlur = 0;
    this.ctx.globalAlpha = 1;
    this.ctx.strokeStyle = "#ffffff";
    this.ctx.lineWidth = 2;

    this.ctx.beginPath();

    points.forEach((point, index) => {
      if (index === 0) {
        this.ctx.moveTo(point.x, point.y);
      } else {
        this.ctx.lineTo(point.x, point.y);
      }
    });

    this.ctx.stroke();

    this.ctx.restore();
  };

  const originalRender = DrawEngine.prototype.render;

  DrawEngine.prototype.render = function patchedRender() {
    originalRender.call(this);
    this.drawSelectedVehicleRoute();
  };
})();