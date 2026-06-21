class Intersection {
  constructor(config, horizontalRoad, verticalRoad) {
    this.id = config.id;
    this.code = config.code;
    this.x = config.x;
    this.y = config.y;
    this.horizontalRoadId = config.horizontalRoadId;
    this.verticalRoadId = config.verticalRoadId;
    this.horizontalRoad = horizontalRoad;
    this.verticalRoad = verticalRoad;

    this.radius = Math.max(horizontalRoad.height, verticalRoad.width) / 2;
    this.currentLoad = 0;
    this.averageSpeed = 0;
    this.queueLength = 0;
    this.congestionLevel = "low";
    this.predictedCongestion = "low";
  }

  containsPoint(px, py) {
    return (
      px >= this.x - this.radius &&
      px <= this.x + this.radius &&
      py >= this.y - this.radius &&
      py <= this.y + this.radius
    );
  }

  updateMetrics(metrics = {}) {
    this.currentLoad = metrics.currentLoad ?? this.currentLoad;
    this.averageSpeed = metrics.averageSpeed ?? this.averageSpeed;
    this.queueLength = metrics.queueLength ?? this.queueLength;
    this.congestionLevel = metrics.congestionLevel ?? this.congestionLevel;
    this.predictedCongestion = metrics.predictedCongestion ?? this.predictedCongestion;
  }

  getBounds() {
    return {
      left: this.x - this.radius,
      right: this.x + this.radius,
      top: this.y - this.radius,
      bottom: this.y + this.radius
    };
  }

  getStatusColor() {
    switch (this.congestionLevel) {
      case "high":
        return "#e05a5a";
      case "medium":
        return "#f2b94b";
      default:
        return "#43b97f";
    }
  }
}

window.Intersection = Intersection;