class Road {
  constructor(config) {
    this.id = config.id;
    this.name = config.name;
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.width = config.width;
    this.height = config.height;
    this.lanesForward = config.lanesForward || 2;
    this.lanesBackward = config.lanesBackward || 2;
    this.laneWidth = config.laneWidth || 16;
    this.medianWidth = config.medianWidth || 10;
    this.busLane = Boolean(config.busLane);
    this.bridge = Boolean(config.bridge);
    this.category = config.category || "primary";
  }

  isHorizontal() {
    return this.type === "horizontal";
  }

  isVertical() {
    return this.type === "vertical";
  }

  containsPoint(px, py) {
    return (
      px >= this.x &&
      px <= this.x + this.width &&
      py >= this.y &&
      py <= this.y + this.height
    );
  }

  getMedianStart() {
    if (this.isHorizontal()) {
      return this.y + this.lanesForward * this.laneWidth;
    }

    return this.x + this.lanesForward * this.laneWidth;
  }

  getForwardLaneCenters() {
    const centers = [];

    if (this.isHorizontal()) {
      for (let i = 0; i < this.lanesForward; i++) {
        centers.push(this.y + i * this.laneWidth + this.laneWidth / 2);
      }
    } else {
      for (let i = 0; i < this.lanesForward; i++) {
        centers.push(this.x + i * this.laneWidth + this.laneWidth / 2);
      }
    }

    return centers;
  }

  getBackwardLaneCenters() {
    const centers = [];

    if (this.isHorizontal()) {
      const start = this.y + this.lanesForward * this.laneWidth + this.medianWidth;

      for (let i = 0; i < this.lanesBackward; i++) {
        centers.push(start + i * this.laneWidth + this.laneWidth / 2);
      }
    } else {
      const start = this.x + this.lanesForward * this.laneWidth + this.medianWidth;

      for (let i = 0; i < this.lanesBackward; i++) {
        centers.push(start + i * this.laneWidth + this.laneWidth / 2);
      }
    }

    return centers;
  }

  getLaneCenterByDirection(direction = "east", laneIndex = 0) {
    const forward = direction === "east" || direction === "south";

    const centers = forward
      ? this.getForwardLaneCenters()
      : this.getBackwardLaneCenters();

    if (!centers.length) {
      return this.isHorizontal()
        ? this.y + this.height / 2
        : this.x + this.width / 2;
    }

    const safeIndex = Math.max(0, Math.min(laneIndex, centers.length - 1));
    return centers[safeIndex];
  }
}

window.Road = Road;