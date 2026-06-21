class NavigationAI {
  constructor(cityConfig) {
    this.cityConfig = cityConfig;
    this.spawnPoints = cityConfig.spawnPoints || [];
    this.intersections = cityConfig.intersections || [];
    this.roads = cityConfig.roads || [];
  }

  createInitialRouteForVehicle(vehicleIndex = 0) {
    const startPoint = this.spawnPoints[vehicleIndex % this.spawnPoints.length];
    const endPoint = this.pickDifferentSpawnPoint(startPoint.id);
    const laneIndex = vehicleIndex % 2;

    return this.buildRouteBetweenPoints(startPoint, endPoint, laneIndex);
  }

  createNextRoute(currentEndPointId = null) {
    const startPoint = this.spawnPoints.find((point) => point.id === currentEndPointId)
      || this.spawnPoints[Math.floor(Math.random() * this.spawnPoints.length)];

    const endPoint = this.pickDifferentSpawnPoint(startPoint.id);
    const laneIndex = Math.floor(Math.random() * 2);

    return this.buildRouteBetweenPoints(startPoint, endPoint, laneIndex);
  }

  pickDifferentSpawnPoint(excludedId) {
    const candidates = this.spawnPoints.filter((point) => point.id !== excludedId);
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  getRoadById(roadId) {
    return this.roads.find((road) => road.id === roadId) || null;
  }

  findNearestIntersection(x, y) {
    let nearest = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    this.intersections.forEach((intersection) => {
      const distance = Math.hypot(intersection.x - x, intersection.y - y);
      if (distance < bestDistance) {
        bestDistance = distance;
        nearest = intersection;
      }
    });

    return nearest;
  }

  getLaneCenterFromRawRoad(road, direction = "east", laneIndex = 0) {
    const laneWidth = road.laneWidth || 16;
    const medianWidth = road.medianWidth || 10;
    const lanesForward = road.lanesForward || 2;
    const lanesBackward = road.lanesBackward || 2;

    const safeForwardIndex = Math.max(0, Math.min(laneIndex, lanesForward - 1));
    const safeBackwardIndex = Math.max(0, Math.min(laneIndex, lanesBackward - 1));

    const isForwardDirection = direction === "east" || direction === "south";

    if (road.type === "horizontal") {
      if (isForwardDirection) {
        return road.y + safeForwardIndex * laneWidth + laneWidth / 2;
      }

      const backwardStart = road.y + lanesForward * laneWidth + medianWidth;
      return backwardStart + safeBackwardIndex * laneWidth + laneWidth / 2;
    }

    if (isForwardDirection) {
      return road.x + safeForwardIndex * laneWidth + laneWidth / 2;
    }

    const backwardStart = road.x + lanesForward * laneWidth + medianWidth;
    return backwardStart + safeBackwardIndex * laneWidth + laneWidth / 2;
  }

  normalizeSpawnPoint(spawnPoint, laneIndex = 0) {
    const road = this.getRoadById(spawnPoint.roadId);

    if (!road) {
      return {
        x: spawnPoint.x,
        y: spawnPoint.y,
        direction: spawnPoint.direction,
        roadId: spawnPoint.roadId
      };
    }

    if (road.type === "horizontal") {
      return {
        x: spawnPoint.x,
        y: this.getLaneCenterFromRawRoad(road, spawnPoint.direction, laneIndex),
        direction: spawnPoint.direction,
        roadId: spawnPoint.roadId
      };
    }

    return {
      x: this.getLaneCenterFromRawRoad(road, spawnPoint.direction, laneIndex),
      y: spawnPoint.y,
      direction: spawnPoint.direction,
      roadId: spawnPoint.roadId
    };
  }

  compactPoints(points) {
    const cleaned = [];

    for (const point of points) {
      const previous = cleaned[cleaned.length - 1];
      if (!previous || previous.x !== point.x || previous.y !== point.y) {
        cleaned.push(point);
      }
    }

    return cleaned;
  }

  buildRouteBetweenPoints(startPoint, endPoint, laneIndex = 0) {
    const normalizedStart = this.normalizeSpawnPoint(startPoint, laneIndex);
    const normalizedEnd = this.normalizeSpawnPoint(endPoint, laneIndex);

    const nearestStartIntersection = this.findNearestIntersection(normalizedStart.x, normalizedStart.y);
    const nearestEndIntersection = this.findNearestIntersection(normalizedEnd.x, normalizedEnd.y);

    const points = [
      {
        x: normalizedStart.x,
        y: normalizedStart.y,
        type: "spawn",
        refId: startPoint.id,
        roadId: startPoint.roadId
      }
    ];

    if (nearestStartIntersection) {
      if (startPoint.direction === "east" || startPoint.direction === "west") {
        points.push({
          x: nearestStartIntersection.x,
          y: normalizedStart.y,
          type: "lane-entry"
        });
      } else {
        points.push({
          x: normalizedStart.x,
          y: nearestStartIntersection.y,
          type: "lane-entry"
        });
      }

      points.push({
        x: nearestStartIntersection.x,
        y: nearestStartIntersection.y,
        type: "intersection",
        refId: nearestStartIntersection.id,
        code: nearestStartIntersection.code
      });
    }

    if (
      nearestStartIntersection &&
      nearestEndIntersection &&
      nearestStartIntersection.id !== nearestEndIntersection.id
    ) {
      const moveHorizontallyFirst = Math.random() > 0.5;

      if (moveHorizontallyFirst) {
        points.push({
          x: nearestEndIntersection.x,
          y: nearestStartIntersection.y,
          type: "turn"
        });
      } else {
        points.push({
          x: nearestStartIntersection.x,
          y: nearestEndIntersection.y,
          type: "turn"
        });
      }

      points.push({
        x: nearestEndIntersection.x,
        y: nearestEndIntersection.y,
        type: "intersection",
        refId: nearestEndIntersection.id,
        code: nearestEndIntersection.code
      });
    }

    if (nearestEndIntersection) {
      if (endPoint.direction === "east" || endPoint.direction === "west") {
        points.push({
          x: nearestEndIntersection.x,
          y: normalizedEnd.y,
          type: "lane-exit"
        });
      } else {
        points.push({
          x: normalizedEnd.x,
          y: nearestEndIntersection.y,
          type: "lane-exit"
        });
      }
    }

    points.push({
      x: normalizedEnd.x,
      y: normalizedEnd.y,
      type: "spawn",
      refId: endPoint.id,
      roadId: endPoint.roadId
    });

    const cleanedPoints = this.compactPoints(points);

    return new Route({
      id: `ROUTE-${startPoint.id}-${endPoint.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      startPointId: startPoint.id,
      endPointId: endPoint.id,
      points: cleanedPoints,
      label: `${startPoint.id} → ${endPoint.id}`
    });
  }

  getRouteLabel(route) {
    if (!route) {
      return "Unknown";
    }

    return route.label || `${route.startPointId} → ${route.endPointId}`;
  }
}

window.NavigationAI = NavigationAI;