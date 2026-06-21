class Car {
  constructor(config = {}) {
    this.id = config.id || `CAR-${Math.random().toString(36).slice(2, 9).toUpperCase()}`;
    this.plateNumber = config.plateNumber || Car.generatePlateNumber();
    this.type = config.type || "car";
    this.color = config.color || Car.getRandomColor(this.type);

    this.width = this.type === "bus" ? 34 : 19;
    this.height = this.type === "bus" ? 14 : 10;

    this.x = config.x || 0;
    this.y = config.y || 0;

    this.speed = 0;
    this.maxSpeed = this.type === "bus" ? 28 : 34;
    this.acceleration = this.type === "bus" ? 2.2 : 2.8;
    this.deceleration = this.type === "bus" ? 7 : 8.5;
    this.visualSpeedScale = 0.38;

    this.direction = config.direction || "east";
    this.status = "moving";

    this.route = config.route || null;
    this.routeLabel = this.route ? this.route.label : "Unknown";
    this.routePoints = this.route ? [...this.route.points] : [];
    this.currentPointIndex = 0;

    this.currentRoadId = config.currentRoadId || null;
    this.currentIntersectionCode = null;

    this.distanceTravelled = 0;
    this.waitTime = 0;
  }

  static generatePlateNumber() {
    const letters = "ABCEHKMOPTXY";
    const randomLetter = () => letters[Math.floor(Math.random() * letters.length)];
    const randomDigit = () => Math.floor(Math.random() * 10);
    return `KZ ${randomDigit()}${randomDigit()}${randomDigit()} ${randomLetter()}${randomLetter()}`;
  }

  static getRandomColor(type = "car") {
    if (type === "bus") return "#27b26b";

    const palette = [
      "#4ea6e9", "#ef6b6b", "#8b7cf6", "#f2b94b",
      "#45c2b1", "#ff8c42", "#7986cb", "#ec70a5",
      "#7ac943", "#4db6ac"
    ];

    return palette[Math.floor(Math.random() * palette.length)];
  }

  setRoute(route) {
    this.route = route;
    this.routeLabel = route?.label || "Unknown";
    this.routePoints = route?.points ? [...route.points] : [];
    this.currentPointIndex = 0;

    if (this.routePoints.length > 0) {
      this.x = this.routePoints[0].x;
      this.y = this.routePoints[0].y;
      this.currentPointIndex = 1;
    }
  }

  getCurrentTargetPoint() {
    if (!this.routePoints.length) return null;
    return this.routePoints[this.currentPointIndex] || null;
  }

  move(deltaSeconds, context = {}) {
    const targetPoint = this.getCurrentTargetPoint();

    if (!targetPoint) {
      this.speed = 0;
      this.status = "idle";
      return;
    }

    const canMove = context.canMove !== false;
    const preferredSpeed = typeof context.preferredSpeed === "number"
      ? Math.max(0, Math.min(context.preferredSpeed, this.maxSpeed))
      : this.maxSpeed;

    if (!canMove) {
      this.speed = Math.max(0, this.speed - this.deceleration * deltaSeconds);
      this.status = this.speed <= 0.25 ? "stopped" : "slowing";
      this.waitTime += deltaSeconds;

      if (this.speed < 0.25) this.speed = 0;
      return;
    }

    if (this.speed < preferredSpeed) {
      this.speed = Math.min(preferredSpeed, this.speed + this.acceleration * deltaSeconds);
    } else if (this.speed > preferredSpeed) {
      this.speed = Math.max(preferredSpeed, this.speed - this.deceleration * deltaSeconds);
    }

    const dx = targetPoint.x - this.x;
    const dy = targetPoint.y - this.y;
    const distanceToTarget = Math.hypot(dx, dy);

    if (distanceToTarget < 0.1) {
      this.advanceToNextPoint();
      return;
    }

    const movementDistance = this.speed * deltaSeconds * this.visualSpeedScale;
    const step = Math.min(distanceToTarget, movementDistance);
    const ratio = step / distanceToTarget;

    this.x += dx * ratio;
    this.y += dy * ratio;

    this.updateDirection(dx, dy);

    this.status = this.speed <= 0.25 ? "stopped" : "moving";
    this.distanceTravelled += step;
    this.waitTime = this.speed > 0 ? 0 : this.waitTime;

    if (step >= distanceToTarget - 0.1) {
      this.advanceToNextPoint();
    }
  }

  advanceToNextPoint() {
    if (this.currentPointIndex < this.routePoints.length - 1) {
      this.currentPointIndex += 1;
    } else {
      this.speed = 0;
      this.status = "arrived";
    }
  }

  updateDirection(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) {
      this.direction = dx >= 0 ? "east" : "west";
    } else {
      this.direction = dy >= 0 ? "south" : "north";
    }
  }

  respawnWithRoute(route) {
    this.setRoute(route);
    this.speed = 0;
    this.status = "moving";
    this.currentIntersectionCode = null;
  }

  containsPoint(px, py) {
    return (
      px >= this.x - this.width / 2 &&
      px <= this.x + this.width / 2 &&
      py >= this.y - this.height / 2 &&
      py <= this.y + this.height / 2
    );
  }

  getInfo() {
    return {
      id: this.id,
      plateNumber: this.plateNumber,
      type: this.type,
      speed: Number(this.speed.toFixed(1)),
      status: this.status,
      direction: this.direction,
      routeLabel: this.routeLabel,
      currentRoadId: this.currentRoadId,
      currentIntersectionCode: this.currentIntersectionCode
    };
  }
}

window.Car = Car;