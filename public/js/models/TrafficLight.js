class TrafficLight {
  constructor(intersection) {
    this.id = `TL-${intersection.code}`;
    this.intersectionId = intersection.id;
    this.intersectionCode = intersection.code;

    this.mode = "auto";
    this.manualOverride = false;

    this.horizontalState = "green";
    this.verticalState = "red";

    this.phase = "horizontal-green";
    this.phaseTime = 0;

    this.greenDuration = 13;
this.yellowDuration = 6;
this.minPhaseDuration = 7;

    this.aiRecommendedAxis = "horizontal";
    this.lastDecisionSource = "system";
  }

  setMode(mode) {
    const allowedModes = ["timer", "ai", "auto"];
    if (!allowedModes.includes(mode)) return;

    this.mode = mode;
    this.manualOverride = false;
    this.phaseTime = 0;
    this.lastDecisionSource = "user";
  }

  setManualState(axis, color) {
    const allowedColors = ["red", "yellow", "green"];
    const allowedAxes = ["horizontal", "vertical"];

    if (!allowedColors.includes(color) || !allowedAxes.includes(axis)) return;

    this.manualOverride = true;
    this.lastDecisionSource = "user-manual";

    if (axis === "horizontal") {
      this.horizontalState = color;
      this.verticalState = color === "green" ? "red" : "green";
      if (color === "yellow") this.verticalState = "red";
    } else {
      this.verticalState = color;
      this.horizontalState = color === "green" ? "red" : "green";
      if (color === "yellow") this.horizontalState = "red";
    }
  }

  clearManualOverride() {
    this.manualOverride = false;
    this.phaseTime = 0;
    this.lastDecisionSource = "system";
  }

  update(deltaSeconds, metrics = {}) {
    if (this.manualOverride) return;

    if (this.mode === "ai") {
      this.applyAiLogic(deltaSeconds, metrics);
      return;
    }

    if (this.mode === "auto") {
      const load = metrics.currentLoad || 0;
      const speed = metrics.averageSpeed || 60;

      if (load >= 5 || speed < 28) {
        this.applyAiLogic(deltaSeconds, metrics);
      } else {
        this.applyTimerLogic(deltaSeconds);
      }

      return;
    }

    this.applyTimerLogic(deltaSeconds);
  }

  applyTimerLogic(deltaSeconds) {
    this.phaseTime += deltaSeconds;

    if (this.phase === "horizontal-green" && this.phaseTime >= this.greenDuration) {
      this.phase = "horizontal-yellow";
      this.phaseTime = 0;
      this.horizontalState = "yellow";
      this.verticalState = "red";
      return;
    }

    if (this.phase === "horizontal-yellow" && this.phaseTime >= this.yellowDuration) {
      this.phase = "vertical-green";
      this.phaseTime = 0;
      this.horizontalState = "red";
      this.verticalState = "green";
      return;
    }

    if (this.phase === "vertical-green" && this.phaseTime >= this.greenDuration) {
      this.phase = "vertical-yellow";
      this.phaseTime = 0;
      this.horizontalState = "red";
      this.verticalState = "yellow";
      return;
    }

    if (this.phase === "vertical-yellow" && this.phaseTime >= this.yellowDuration) {
      this.phase = "horizontal-green";
      this.phaseTime = 0;
      this.horizontalState = "green";
      this.verticalState = "red";
    }
  }

  applyAiLogic(deltaSeconds, metrics = {}) {
    this.phaseTime += deltaSeconds;
    this.applyDynamicAiTiming(metrics);

    const horizontalLoad = metrics.horizontalLoad || 0;
    const verticalLoad = metrics.verticalLoad || 0;
    const horizontalQueue = metrics.horizontalQueue || 0;
    const verticalQueue = metrics.verticalQueue || 0;

    const weather = metrics.weather || "clear";
const rainMultiplier = weather === "rain" ? 1.7 : 1;

const horizontalScore = (horizontalLoad * 2 + horizontalQueue * 4) * rainMultiplier;
const verticalScore = (verticalLoad * 2 + verticalQueue * 4) * rainMultiplier;

    const preferredAxis = horizontalScore >= verticalScore ? "horizontal" : "vertical";

    if (this.phaseTime < this.minPhaseDuration) return;

    const currentAxis = this.horizontalState === "green" ? "horizontal" : "vertical";

    if (currentAxis === preferredAxis) {
      if (this.phaseTime < this.greenDuration + 5) return;
    }

    if (preferredAxis === "horizontal" && this.horizontalState !== "green") {
      if (this.verticalState === "green") {
        this.verticalState = "yellow";
        this.horizontalState = "red";
        this.phase = "vertical-yellow";
        this.phaseTime = 0;
        return;
      }

      if (this.phase === "vertical-yellow" && this.phaseTime >= this.yellowDuration) {
        this.horizontalState = "green";
        this.verticalState = "red";
        this.phase = "horizontal-green";
        this.phaseTime = 0;
        this.lastDecisionSource = "ai";
      }

      return;
    }

    if (preferredAxis === "vertical" && this.verticalState !== "green") {
      if (this.horizontalState === "green") {
        this.horizontalState = "yellow";
        this.verticalState = "red";
        this.phase = "horizontal-yellow";
        this.phaseTime = 0;
        return;
      }

      if (this.phase === "horizontal-yellow" && this.phaseTime >= this.yellowDuration) {
        this.horizontalState = "red";
        this.verticalState = "green";
        this.phase = "vertical-green";
        this.phaseTime = 0;
        this.lastDecisionSource = "ai";
      }
    }
  }
  
    applyDynamicAiTiming(metrics = {}) {
    if (this.mode !== "ai" && this.mode !== "auto") {
      return;
    }

    const load = metrics.currentLoad || 0;
    const avgSpeed = metrics.averageSpeed || 60;
    const horizontalQueue = metrics.horizontalQueue || 0;
    const verticalQueue = metrics.verticalQueue || 0;
    const weather = metrics.weather || "clear";

    const queue = Math.max(horizontalQueue, verticalQueue);

    let dynamicGreen = 13;
    let dynamicYellow = 6;

    if (load >= 8) {
      dynamicGreen += 3;
    }

    if (queue >= 5) {
      dynamicGreen += 4;
    }

    if (avgSpeed < 14) {
      dynamicGreen += 3;
    }

    if (weather === "rain") {
      dynamicGreen += 3;
      dynamicYellow += 1;
    }

    this.greenDuration = Math.min(dynamicGreen, 22);
    this.yellowDuration = Math.min(dynamicYellow, 8);
  }
  
  getState() {
    return {
      id: this.id,
      intersectionCode: this.intersectionCode,
      mode: this.mode,
      manualOverride: this.manualOverride,
      horizontalState: this.horizontalState,
      verticalState: this.verticalState,
      phase: this.phase,
      phaseTime: this.phaseTime,
      decisionSource: this.lastDecisionSource
    };
  }
}

window.TrafficLight = TrafficLight;