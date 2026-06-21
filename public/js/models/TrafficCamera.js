class TrafficCamera {
  constructor(intersection) {
    this.id = `CAM-${intersection.code}`;
    this.intersectionCode = intersection.code;
    this.x = intersection.x;
    this.y = intersection.y;
    this.status = "normal";
    this.vehicleCount = 0;
    this.averageSpeed = 0;
    this.queueLength = 0;
  }

  update(intersection) {
    this.vehicleCount = intersection.currentLoad || 0;
    this.averageSpeed = intersection.averageSpeed || 0;
    this.queueLength = intersection.queueLength || 0;

    if (this.queueLength >= 7 || this.averageSpeed < 10) {
      this.status = "danger";
    } else if (this.queueLength >= 4 || this.averageSpeed < 22) {
      this.status = "warning";
    } else {
      this.status = "normal";
    }
  }

  getAiSignal() {
    return {
      cameraId: this.id,
      intersectionCode: this.intersectionCode,
      status: this.status,
      vehicleCount: this.vehicleCount,
      averageSpeed: this.averageSpeed,
      queueLength: this.queueLength
    };
  }
}

window.TrafficCamera = TrafficCamera;