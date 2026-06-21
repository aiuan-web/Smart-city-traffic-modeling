class AiTrafficController {
  constructor(simulation) {
    this.simulation = simulation;

    this.lastRerouteAt = 0;
    this.rerouteCooldown = 6000;

    this.maxChangesPerCycle = 2;
    this.minVehicleDistanceFromProblem = 130;
  }

  update(timestamp) {
    if (!this.simulation || !this.simulation.isRunning) {
      return;
    }

    if (timestamp - this.lastRerouteAt < this.rerouteCooldown) {
      return;
    }

    this.lastRerouteAt = timestamp;
    this.processCongestion();
  }

  processCongestion() {
    this.optimizeTrafficLights();

    const badIntersections = this.getBadIntersections();

    if (!badIntersections.length) {
      return;
    }

    let changedCount = 0;

    for (const vehicle of this.simulation.vehicles) {
      if (changedCount >= this.maxChangesPerCycle) {
        break;
      }

      if (!this.canVehicleBeRerouted(vehicle)) {
        continue;
      }

      const problemIntersection = this.findProblemIntersectionOnVehicleRoute(
        vehicle,
        badIntersections
      );

      if (!problemIntersection) {
        continue;
      }

      const distanceToProblem = Math.hypot(
        vehicle.x - problemIntersection.x,
        vehicle.y - problemIntersection.y
      );

      if (distanceToProblem < this.minVehicleDistanceFromProblem) {
        continue;
      }

      const changed = this.applyAlternativeRoute(vehicle, problemIntersection);

      if (changed) {
        changedCount += 1;
      }
    }
  }

  optimizeTrafficLights() {
    const weather = window.weatherController?.getWeather?.() || "clear";

    this.simulation.trafficLights.forEach((light) => {
      if (light.mode !== "ai" && light.mode !== "auto") {
        return;
      }

      const intersection = this.simulation.intersections.find(
        (item) => item.code === light.intersectionCode
      );

      if (!intersection) {
        return;
      }

      const load = intersection.currentLoad || 0;
      const queue = intersection.queueLength || 0;
      const avgSpeed = intersection.averageSpeed || 60;

      if (queue >= 6 || load >= 10 || avgSpeed < 10) {
        light.greenDuration = weather === "rain" ? 18 : 15;
        light.yellowDuration = weather === "rain" ? 8 : 6;
        light.lastDecisionSource = "ai";
      } else if (queue >= 3 || load >= 6 || avgSpeed < 25) {
        light.greenDuration = weather === "rain" ? 15 : 13;
        light.yellowDuration = weather === "rain" ? 7 : 6;
        light.lastDecisionSource = "ai";
      } else {
        light.greenDuration = weather === "rain" ? 13 : 11;
        light.yellowDuration = weather === "rain" ? 6 : 5;
      }
    });
  }

  getBadIntersections() {
    return this.simulation.intersections.filter((intersection) => {
      const camera = this.simulation.trafficCameras?.find(
        (item) => item.intersectionCode === intersection.code
      );

      const cameraDanger = camera?.status === "danger";
      const cameraWarning = camera?.status === "warning";

      return (
        intersection.queueLength >= 7 ||
        intersection.averageSpeed < 10 ||
        intersection.congestionLevel === "high" ||
        cameraDanger ||
        (cameraWarning && intersection.queueLength >= 5)
      );
    });
  }

  canVehicleBeRerouted(vehicle) {
    if (!vehicle) {
      return false;
    }

    if (vehicle.aiRerouted) {
      return false;
    }

    if (vehicle.status === "arrived" || vehicle.status === "idle") {
      return false;
    }

    if (!vehicle.routePoints || vehicle.routePoints.length < 3) {
      return false;
    }

    if (vehicle.speed < 0.5 && vehicle.waitTime > 4) {
      return false;
    }

    return true;
  }

  findProblemIntersectionOnVehicleRoute(vehicle, badIntersections) {
    return badIntersections.find((intersection) => {
      return vehicle.routePoints.some((point) => {
        const distance = Math.hypot(point.x - intersection.x, point.y - intersection.y);
        return distance < 120;
      });
    }) || null;
  }

  applyAlternativeRoute(vehicle, problemIntersection) {
    const routes = this.createAlternativeRoutes(vehicle);

    if (!routes.length) {
      return false;
    }

    const safeRoutes = routes.filter((route) => {
      return !this.routePassesThroughIntersection(route, problemIntersection);
    });

    const candidates = safeRoutes.length ? safeRoutes : routes;

    const selectedRoute = candidates[Math.floor(Math.random() * candidates.length)];

    if (!selectedRoute || !selectedRoute.points || selectedRoute.points.length < 2) {
      return false;
    }

    const oldRouteLabel = vehicle.routeLabel || "Unknown";

    vehicle.aiRerouted = true;
    vehicle.originalRoutePoints = vehicle.routePoints ? [...vehicle.routePoints] : [];
    vehicle.aiRoutePoints = [...selectedRoute.points];

    vehicle.route = selectedRoute;
    vehicle.routeLabel = selectedRoute.label || "AI Route";
    vehicle.routePoints = [...selectedRoute.points];
    vehicle.currentPointIndex = 0;

    const firstPoint = vehicle.routePoints[0];

    if (firstPoint) {
      vehicle.x = firstPoint.x;
      vehicle.y = firstPoint.y;
      vehicle.currentPointIndex = 1;
    }

    vehicle.speed = Math.min(vehicle.speed || 0, 8);

    if (this.simulation.stats) {
      this.simulation.stats.aiInterventions += 1;
    }

    this.saveRerouteHistory(vehicle, oldRouteLabel, selectedRoute, problemIntersection);

    return true;
  }

  createAlternativeRoutes(vehicle) {
    const routes = [];
    const attempts = 16;

    for (let index = 0; index < attempts; index += 1) {
      const route = this.simulation.navigationAI.createInitialRouteForVehicle(index);

      if (!route || !route.points || route.points.length < 2) {
        continue;
      }

      if (route.label === vehicle.routeLabel) {
        continue;
      }

      routes.push(route);
    }

    return routes;
  }

  routePassesThroughIntersection(route, intersection) {
    if (!route || !route.points || !intersection) {
      return false;
    }

    return route.points.some((point) => {
      const distance = Math.hypot(point.x - intersection.x, point.y - intersection.y);
      return distance < 120;
    });
  }

  async saveRerouteHistory(vehicle, oldRouteLabel, newRoute, problemIntersection) {
    try {
      await fetch("/api/database/action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          actionType: "ai_reroute",
          targetType: "vehicle",
          targetId: vehicle.plateNumber,
          description: `AI изменил маршрут ${oldRouteLabel} → ${newRoute.label || "AI Route"} из-за пробки на ${problemIntersection.code}`
        })
      });
    } catch (error) {
      console.error("Ошибка сохранения AI reroute:", error);
    }
  }
}

window.AiTrafficController = AiTrafficController;