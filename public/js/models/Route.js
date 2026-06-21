class Route {
  constructor(config = {}) {
    this.id = config.id || `ROUTE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    this.startPointId = config.startPointId || null;
    this.endPointId = config.endPointId || null;
    this.points = Array.isArray(config.points) ? config.points : [];
    this.label = config.label || `${this.startPointId || "A"} → ${this.endPointId || "B"}`;
  }

  clone() {
    return new Route({
      id: this.id,
      startPointId: this.startPointId,
      endPointId: this.endPointId,
      points: this.points.map((point) => ({ ...point })),
      label: this.label
    });
  }

  getStartPoint() {
    return this.points[0] || null;
  }

  getEndPoint() {
    return this.points[this.points.length - 1] || null;
  }

  isValid() {
    return Array.isArray(this.points) && this.points.length >= 2;
  }
}

window.Route = Route;