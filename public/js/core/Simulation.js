class Simulation {
  constructor(config) {
    this.config = config;

    this.roads = [];
    this.intersections = [];
    this.trafficLights = [];
    this.vehicles = [];
    this.trafficCameras = [];

    this.navigationAI = new NavigationAI(config);

    this.isRunning = false;
    this.lastFrameTime = 0;
    this.totalAiInterventions = 0;

    this.stats = {
      totalVehicles: 0,
      movingVehicles: 0,
      stoppedVehicles: 0,
      averageSpeed: 0,
      aiInterventions: 0
    };

    this.initializeCity();
    this.initializeVehicles();
  }

  initializeCity() {
    this.roads = this.config.roads.map((roadConfig) => new Road(roadConfig));

    this.intersections = this.config.intersections.map((intersectionConfig) => {
      const horizontalRoad = this.roads.find((road) => road.id === intersectionConfig.horizontalRoadId);
      const verticalRoad = this.roads.find((road) => road.id === intersectionConfig.verticalRoadId);

      return new Intersection(intersectionConfig, horizontalRoad, verticalRoad);
    });

    this.trafficLights = this.intersections.map((intersection) => new TrafficLight(intersection));
    this.trafficCameras = this.intersections.map((intersection) => new TrafficCamera(intersection));
  }

  initializeVehicles() {
    const vehicleCount = this.config.settings.targetVehicleCount || 40;

    for (let index = 0; index < vehicleCount; index += 1) {
      const route = this.navigationAI.createInitialRouteForVehicle(index);
      const startPoint = route.getStartPoint();

      const type = index % 9 === 0 ? "bus" : "car";

      const vehicle = new Car({
        id: `VEH-${String(index + 1).padStart(3, "0")}`,
        x: startPoint?.x || 0,
        y: startPoint?.y || 0,
        type,
        route,
        currentRoadId: this.detectRoadAtPoint(startPoint?.x || 0, startPoint?.y || 0)?.id || null,
        direction: this.inferDirectionFromRoute(route, 0)
      });

      vehicle.setRoute(route);
      this.snapVehicleToLane(vehicle);
      this.vehicles.push(vehicle);
    }

    this.updateStats();
  }

  inferDirectionFromRoute(route, pointIndex = 0) {
    if (!route || !route.points || route.points.length < 2) {
      return "east";
    }

    const current = route.points[pointIndex];
    const next = route.points[pointIndex + 1];

    if (!current || !next) {
      return "east";
    }

    const dx = next.x - current.x;
    const dy = next.y - current.y;

    if (Math.abs(dx) > Math.abs(dy)) {
      return dx >= 0 ? "east" : "west";
    }

    return dy >= 0 ? "south" : "north";
  }

  detectRoadAtPoint(x, y) {
    return this.roads.find((road) => road.containsPoint(x, y)) || null;
  }

  detectIntersectionAtPoint(x, y) {
    return this.intersections.find((intersection) => intersection.containsPoint(x, y)) || null;
  }

  start() {
    this.isRunning = true;
  }

  pause() {
    this.isRunning = false;
  }

  reset() {
    this.isRunning = false;
    this.lastFrameTime = 0;
    this.totalAiInterventions = 0;
    this.vehicles = [];

    this.trafficLights.forEach((light) => {
      light.mode = "auto";
      light.manualOverride = false;
      light.horizontalState = "green";
      light.verticalState = "red";
      light.phase = "horizontal-green";
      light.phaseTime = 0;
    });

    this.initializeVehicles();
    this.updateStats();
  }

  update(timestamp) {
    if (!this.isRunning) {
      this.lastFrameTime = timestamp;
      this.updateStats();
      return;
    }

    if (!this.lastFrameTime) {
      this.lastFrameTime = timestamp;
    }

    const deltaSeconds = Math.min((timestamp - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = timestamp;

    this.updateIntersectionMetrics();
    this.updateTrafficLights(deltaSeconds);
    this.updateVehicles(deltaSeconds);
    this.updateStats();
    this.saveCameraSignals();
  }

  updateIntersectionMetrics() {
    this.intersections.forEach((intersection) => {
      const vehiclesNear = this.vehicles.filter((vehicle) =>
        Math.abs(vehicle.x - intersection.x) < 95 &&
        Math.abs(vehicle.y - intersection.y) < 95
      );

      const horizontalVehicles = vehiclesNear.filter((vehicle) =>
        vehicle.direction === "east" || vehicle.direction === "west"
      );

      const verticalVehicles = vehiclesNear.filter((vehicle) =>
        vehicle.direction === "north" || vehicle.direction === "south"
      );

      const stoppedHorizontal = horizontalVehicles.filter((vehicle) => vehicle.speed <= 0.4);
      const stoppedVertical = verticalVehicles.filter((vehicle) => vehicle.speed <= 0.4);

      const totalSpeed = vehiclesNear.reduce((sum, vehicle) => sum + vehicle.speed, 0);
      const averageSpeed = vehiclesNear.length ? totalSpeed / vehiclesNear.length : 0;
      const queueLength = vehiclesNear.filter((vehicle) => vehicle.speed <= 0.4).length;

      let congestionLevel = "low";

      if (vehiclesNear.length >= 7 || averageSpeed < 20 || queueLength >= 4) {
        congestionLevel = "medium";
      }

      if (vehiclesNear.length >= 11 || averageSpeed < 10 || queueLength >= 7) {
        congestionLevel = "high";
      }

      intersection.updateMetrics({
        currentLoad: vehiclesNear.length,
        averageSpeed,
        queueLength,
        congestionLevel,
        predictedCongestion: congestionLevel,
        horizontalLoad: horizontalVehicles.length,
        verticalLoad: verticalVehicles.length
      });

      intersection.horizontalLoad = horizontalVehicles.length;
      intersection.verticalLoad = verticalVehicles.length;
      intersection.horizontalQueue = stoppedHorizontal.length;
      intersection.verticalQueue = stoppedVertical.length;
    });
    this.trafficCameras.forEach((camera) => {
  const intersection = this.intersections.find((item) => item.code === camera.intersectionCode);
  if (intersection) {
    camera.update(intersection);
  }
});
  }

  updateTrafficLights(deltaSeconds) {
    this.trafficLights.forEach((trafficLight) => {
      const intersection = this.intersections.find(
        (item) => item.code === trafficLight.intersectionCode
      );

      const beforeState = `${trafficLight.horizontalState}-${trafficLight.verticalState}`;
      
      const weather = window.weatherController?.getWeather?.() || "clear";
const rainBoost = weather === "rain" ? 1.8 : 1;

      trafficLight.update(deltaSeconds, {
  currentLoad: (intersection?.currentLoad || 0) * rainBoost,
  averageSpeed: weather === "rain"
    ? (intersection?.averageSpeed || 60) * 0.65
    : (intersection?.averageSpeed || 60),
  horizontalLoad: (intersection?.horizontalLoad || 0) * rainBoost,
  verticalLoad: (intersection?.verticalLoad || 0) * rainBoost,
  horizontalQueue: (intersection?.horizontalQueue || 0) * rainBoost,
  verticalQueue: (intersection?.verticalQueue || 0) * rainBoost,
  weather
});

      const afterState = `${trafficLight.horizontalState}-${trafficLight.verticalState}`;

      if (beforeState !== afterState && trafficLight.lastDecisionSource === "ai") {
        this.totalAiInterventions += 1;
      }
    });
  }

    updateVehicles(deltaSeconds) {
    this.vehicles.forEach((vehicle) => {
      if (vehicle.status === "arrived") {
        const nextRoute = this.navigationAI.createNextRoute(vehicle.route?.endPointId);
        vehicle.respawnWithRoute(nextRoute);
        this.snapVehicleToLane(vehicle);
      }

      const nextTarget = vehicle.getCurrentTargetPoint();
      const currentRoad = this.detectRoadAtPoint(vehicle.x, vehicle.y);
      const currentIntersection = this.detectIntersectionAtPoint(vehicle.x, vehicle.y);

      vehicle.currentRoadId = currentRoad?.id || vehicle.currentRoadId;
      vehicle.currentIntersectionCode = currentIntersection?.code || null;

      const trafficControl = this.getTrafficControlForVehicle(vehicle, nextTarget);
      const frontVehicle = this.findVehicleAhead(vehicle);
      const preferredSpeed = this.calculatePreferredSpeed(vehicle, frontVehicle, trafficControl);

      vehicle.move(deltaSeconds, {
        canMove: trafficControl.canMove,
        preferredSpeed
      });

      const insideIntersection = this.detectIntersectionAtPoint(vehicle.x, vehicle.y);

      if (!insideIntersection) {
        this.snapVehicleToLane(vehicle);
      }
    });
  }

    snapVehicleToLane(vehicle) {
    const road = this.detectRoadAtPoint(vehicle.x, vehicle.y);
    const intersection = this.detectIntersectionAtPoint(vehicle.x, vehicle.y);

    if (!road || intersection) {
      return;
    }

    if (road.isHorizontal()) {
      if (vehicle.direction === "east" || vehicle.direction === "west") {
        vehicle.y = road.getLaneCenterByDirection(vehicle.direction, 0);
      }
    } else {
      if (vehicle.direction === "north" || vehicle.direction === "south") {
        vehicle.x = road.getLaneCenterByDirection(vehicle.direction, 0);
      }
    }
  }

  getApproachingIntersection(vehicle, nextTarget) {
    if (!nextTarget) {
      return null;
    }

    return this.intersections.find((intersection) => {
      const distanceToTarget = Math.hypot(nextTarget.x - intersection.x, nextTarget.y - intersection.y);
      const distanceToVehicle = Math.hypot(vehicle.x - intersection.x, vehicle.y - intersection.y);

      return distanceToTarget < 16 && distanceToVehicle < 135;
    }) || null;
  }

  hasPassedStopLine(vehicle, intersection) {
    const stopDistance = 58;

    if (vehicle.direction === "east") return vehicle.x > intersection.x - stopDistance;
    if (vehicle.direction === "west") return vehicle.x < intersection.x + stopDistance;
    if (vehicle.direction === "south") return vehicle.y > intersection.y - stopDistance;
    if (vehicle.direction === "north") return vehicle.y < intersection.y + stopDistance;

    return false;
  }

  distanceToStopLine(vehicle, intersection) {
    const stopDistance = 58;

    if (vehicle.direction === "east") return (intersection.x - stopDistance) - vehicle.x;
    if (vehicle.direction === "west") return vehicle.x - (intersection.x + stopDistance);
    if (vehicle.direction === "south") return (intersection.y - stopDistance) - vehicle.y;
    if (vehicle.direction === "north") return vehicle.y - (intersection.y + stopDistance);

    return 999;
  }

  isIntersectionExitBlocked(vehicle, intersection) {
    const exitDistance = 90;

    return this.vehicles.some((otherVehicle) => {
      if (otherVehicle.id === vehicle.id) return false;

      if (vehicle.direction === "east") {
        return otherVehicle.x > intersection.x && otherVehicle.x < intersection.x + exitDistance &&
          Math.abs(otherVehicle.y - vehicle.y) < 16;
      }

      if (vehicle.direction === "west") {
        return otherVehicle.x < intersection.x && otherVehicle.x > intersection.x - exitDistance &&
          Math.abs(otherVehicle.y - vehicle.y) < 16;
      }

      if (vehicle.direction === "south") {
        return otherVehicle.y > intersection.y && otherVehicle.y < intersection.y + exitDistance &&
          Math.abs(otherVehicle.x - vehicle.x) < 16;
      }

      if (vehicle.direction === "north") {
        return otherVehicle.y < intersection.y && otherVehicle.y > intersection.y - exitDistance &&
          Math.abs(otherVehicle.x - vehicle.x) < 16;
      }

      return false;
    });
  }

  getTrafficControlForVehicle(vehicle, nextTarget) {
    if (!nextTarget) {
      return {
        canMove: false,
        reason: "no-target"
      };
    }

    const approachingIntersection = this.getApproachingIntersection(vehicle, nextTarget);

    if (!approachingIntersection) {
      return {
        canMove: true,
        reason: "free-road"
      };
    }

    const light = this.trafficLights.find(
      (item) => item.intersectionCode === approachingIntersection.code
    );

    if (!light) {
      return {
        canMove: true,
        reason: "no-light"
      };
    }

    const alreadyInside = this.hasPassedStopLine(vehicle, approachingIntersection);
    const stopLineDistance = this.distanceToStopLine(vehicle, approachingIntersection);

    if (alreadyInside) {
      return {
        canMove: true,
        reason: "already-passed-stop-line"
      };
    }

    const isHorizontal = vehicle.direction === "east" || vehicle.direction === "west";
    const relevantState = isHorizontal ? light.horizontalState : light.verticalState;

    const redOrYellow = relevantState === "red" || relevantState === "yellow";

    if (redOrYellow && stopLineDistance < 42) {
      return {
        canMove: false,
        reason: "stop-before-line"
      };
    }

    if (this.isIntersectionExitBlocked(vehicle, approachingIntersection) && stopLineDistance < 55) {
      return {
        canMove: false,
        reason: "intersection-exit-blocked"
      };
    }

    return {
      canMove: true,
      reason: "allowed"
    };
  }

  findVehicleAhead(vehicle) {
    const candidates = this.vehicles.filter((otherVehicle) => {
      if (otherVehicle.id === vehicle.id) return false;

      const sameLane =
        (vehicle.direction === "east" || vehicle.direction === "west")
          ? Math.abs(otherVehicle.y - vehicle.y) < 10
          : Math.abs(otherVehicle.x - vehicle.x) < 10;

      if (!sameLane) return false;

      if (vehicle.direction === "east") {
        return otherVehicle.x > vehicle.x && otherVehicle.x - vehicle.x < 88;
      }

      if (vehicle.direction === "west") {
        return otherVehicle.x < vehicle.x && vehicle.x - otherVehicle.x < 88;
      }

      if (vehicle.direction === "south") {
        return otherVehicle.y > vehicle.y && otherVehicle.y - vehicle.y < 88;
      }

      return otherVehicle.y < vehicle.y && vehicle.y - otherVehicle.y < 88;
    });

    if (!candidates.length) {
      return null;
    }

    return candidates.sort((a, b) => {
      const distanceA = Math.hypot(a.x - vehicle.x, a.y - vehicle.y);
      const distanceB = Math.hypot(b.x - vehicle.x, b.y - vehicle.y);
      return distanceA - distanceB;
    })[0];
  }

  calculatePreferredSpeed(vehicle, frontVehicle, trafficControl) {
    if (!trafficControl.canMove) {
      return 0;
    }

    let preferredSpeed = vehicle.maxSpeed;

    const weather = window.weatherController?.getWeather?.() || "clear";

if (weather === "rain") {
  preferredSpeed *= 0.62;
}

    if (trafficControl.reason === "allowed") {
      preferredSpeed = Math.min(preferredSpeed, 35);
    }

    if (frontVehicle) {
      const distance = Math.hypot(frontVehicle.x - vehicle.x, frontVehicle.y - vehicle.y);

      if (distance < 18) return 0;
if (distance < 32) preferredSpeed = Math.min(preferredSpeed, 5);
else if (distance < 48) preferredSpeed = Math.min(preferredSpeed, 10);
else if (distance < 68) preferredSpeed = Math.min(preferredSpeed, 18);
else if (distance < 88) preferredSpeed = Math.min(preferredSpeed, 28);
    }

    const road = this.detectRoadAtPoint(vehicle.x, vehicle.y);

    if (road?.bridge) {
      preferredSpeed = Math.min(preferredSpeed, 28);
    }

    return preferredSpeed;
  }

  updateStats() {
    const totalVehicles = this.vehicles.length;
    const movingVehicles = this.vehicles.filter((vehicle) => vehicle.speed > 0.4).length;
    const stoppedVehicles = this.vehicles.filter((vehicle) => vehicle.speed <= 0.4).length;
    const averageSpeed = totalVehicles
      ? this.vehicles.reduce((sum, vehicle) => sum + vehicle.speed, 0) / totalVehicles
      : 0;

    this.stats = {
      totalVehicles,
      movingVehicles,
      stoppedVehicles,
      averageSpeed,
      aiInterventions: this.totalAiInterventions
    };
  }

    saveCameraSignals() {
    if (!this.trafficCameras) {
      return;
    }

    const signals = this.trafficCameras.map((camera) => camera.getAiSignal());

    localStorage.setItem("SMART_CITY_CAMERA_SIGNALS", JSON.stringify({
      savedAt: Date.now(),
      signals
    }));
  }
  
  removeVehicleById(vehicleId) {
    const vehicle = this.vehicles.find((item) => item.id === vehicleId);

    if (!vehicle) {
      return null;
    }

    this.vehicles = this.vehicles.filter((item) => item.id !== vehicleId);
    this.updateStats();

    return vehicle;
  }

  plateExists(plateNumber) {
    return this.vehicles.some((vehicle) =>
      String(vehicle.plateNumber).toLowerCase() === String(plateNumber).toLowerCase()
    );
  }

  createVehicleWithPlate(plateNumber) {
    if (!plateNumber || this.plateExists(plateNumber)) {
      return null;
    }

    const vehicleIndex = this.vehicles.length + Math.floor(Math.random() * 20);
    const route = this.navigationAI.createInitialRouteForVehicle(vehicleIndex);
    const startPoint = route.getStartPoint();

    const vehicle = new Car({
      id: `VEH-${String(Date.now()).slice(-6)}`,
      plateNumber,
      x: startPoint?.x || 0,
      y: startPoint?.y || 0,
      type: "car",
      route,
      currentRoadId: this.detectRoadAtPoint(startPoint?.x || 0, startPoint?.y || 0)?.id || null,
      direction: this.inferDirectionFromRoute(route, 0)
    });

    vehicle.setRoute(route);
    this.snapVehicleToLane(vehicle);
    this.vehicles.push(vehicle);
    this.updateStats();

    return vehicle;
  }

  restoreVehicleFromDatabase(vehicleData) {
    if (!vehicleData || !vehicleData.plate_number) {
      return null;
    }

    if (this.plateExists(vehicleData.plate_number)) {
      return null;
    }

    const vehicleIndex = this.vehicles.length + Math.floor(Math.random() * 30);
    const route = this.navigationAI.createInitialRouteForVehicle(vehicleIndex);
    const startPoint = route.getStartPoint();

    const vehicle = new Car({
      id: `RESTORED-${String(Date.now()).slice(-6)}`,
      plateNumber: vehicleData.plate_number,
      x: startPoint?.x || 0,
      y: startPoint?.y || 0,
      type: vehicleData.vehicle_type || "car",
      route,
      currentRoadId: this.detectRoadAtPoint(startPoint?.x || 0, startPoint?.y || 0)?.id || null,
      direction: this.inferDirectionFromRoute(route, 0)
    });

    vehicle.setRoute(route);
    this.snapVehicleToLane(vehicle);
    this.vehicles.push(vehicle);
    this.updateStats();

    return vehicle;
  }

    exportState() {
    return {
      savedAt: Date.now(),
      isRunning: this.isRunning,
      totalAiInterventions: this.totalAiInterventions,
      vehicles: this.vehicles.map((vehicle) => ({
        id: vehicle.id,
        plateNumber: vehicle.plateNumber,
        type: vehicle.type,
        color: vehicle.color,
        x: vehicle.x,
        y: vehicle.y,
        speed: vehicle.speed,
        maxSpeed: vehicle.maxSpeed,
        direction: vehicle.direction,
        status: vehicle.status,
        routeLabel: vehicle.routeLabel,
        currentPointIndex: vehicle.currentPointIndex,
        routePoints: vehicle.routePoints,
        aiRerouted: vehicle.aiRerouted || false,
        aiRoutePoints: vehicle.aiRoutePoints || null,
        originalRoutePoints: vehicle.originalRoutePoints || null
      }))
    };
  }

  importState(savedState) {
    if (!savedState || !Array.isArray(savedState.vehicles)) {
      return false;
    }

    this.isRunning = Boolean(savedState.isRunning);
    this.totalAiInterventions = Number(savedState.totalAiInterventions || 0);

    this.vehicles = savedState.vehicles.map((item) => {
      const route = new Route({
        id: `RESTORED-${item.id}`,
        label: item.routeLabel || "Restored Route",
        points: item.routePoints || []
      });

      const vehicle = new Car({
        id: item.id,
        plateNumber: item.plateNumber,
        type: item.type || "car",
        color: item.color,
        x: item.x,
        y: item.y,
        route,
        direction: item.direction || "east"
      });

      vehicle.routePoints = item.routePoints || [];
      vehicle.currentPointIndex = Number(item.currentPointIndex || 0);
      vehicle.speed = Number(item.speed || 0);
      vehicle.maxSpeed = Number(item.maxSpeed || vehicle.maxSpeed);
      vehicle.status = item.status || "moving";
      vehicle.routeLabel = item.routeLabel || route.label;
      vehicle.aiRerouted = Boolean(item.aiRerouted);
      vehicle.aiRoutePoints = item.aiRoutePoints || null;
      vehicle.originalRoutePoints = item.originalRoutePoints || null;

      return vehicle;
    });

    this.updateStats();
    return true;
  }

  getLightByIntersectionCode(code) {
    return this.trafficLights.find((light) => light.intersectionCode === code) || null;
  }

  getVehicleAtPoint(x, y) {
    return this.vehicles.find((vehicle) => vehicle.containsPoint(x, y)) || null;
  }

  getTrafficLightAtPoint(x, y) {
    for (const intersection of this.intersections) {
      const light = this.getLightByIntersectionCode(intersection.code);
      if (!light) continue;

      const lightBoxes = this.getTrafficLightHitboxes(intersection);
      const match = lightBoxes.find((box) =>
        x >= box.x &&
        x <= box.x + box.width &&
        y >= box.y &&
        y <= box.y + box.height
      );

      if (match) {
        return { intersection, light, axis: match.axis };
      }
    }

    return null;
  }

    getTrafficLightHitboxes(intersection) {
    return [
      { axis: "horizontal", x: intersection.x - 88, y: intersection.y - 48, width: 18, height: 36 },
      { axis: "horizontal", x: intersection.x + 78, y: intersection.y + 30, width: 18, height: 36 },
      { axis: "vertical", x: intersection.x + 32, y: intersection.y - 88, width: 18, height: 36 },
      { axis: "vertical", x: intersection.x - 52, y: intersection.y + 78, width: 18, height: 36 }
    ];
  }
}

window.Simulation = Simulation;