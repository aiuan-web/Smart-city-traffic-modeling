class DrawEngine {
  constructor(canvas, simulation, config) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.simulation = simulation;
    this.config = config;
  }

  render() {
    this.clearCanvas();
    this.drawCityGround();
    this.drawGreenBlocks();
    this.drawBuildings();
    this.drawParkingZones();
    this.drawRoads();
    this.drawBridgeZones();
    this.drawBusStops();
    this.drawIntersections();
    this.drawCrosswalks();
    this.drawStopLines();
    this.drawTrafficLights();
    this.drawTrafficCameras();
    this.drawVehicles();
    this.drawCityLabels();
  }

  clearCanvas() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = "#eef3ec";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawCityGround() {
    this.ctx.fillStyle = "#d8dfd2";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "rgba(255,255,255,0.22)";
    for (let x = 0; x < this.canvas.width; x += 90) {
      this.ctx.fillRect(x, 0, 1, this.canvas.height);
    }

    for (let y = 0; y < this.canvas.height; y += 90) {
      this.ctx.fillRect(0, y, this.canvas.width, 1);
    }
  }

  drawGreenBlocks() {
    const blocks = [
      { x: 34, y: 26, w: 150, h: 96 },
      { x: 300, y: 28, w: 140, h: 82 },
      { x: 560, y: 26, w: 164, h: 94 },
      { x: 810, y: 28, w: 150, h: 92 },
      { x: 1260, y: 30, w: 160, h: 90 },

      { x: 40, y: 270, w: 150, h: 115 },
      { x: 332, y: 270, w: 150, h: 110 },
      { x: 710, y: 270, w: 170, h: 118 },
      { x: 1060, y: 270, w: 176, h: 118 },
      { x: 1450, y: 270, w: 210, h: 125 },

      { x: 40, y: 620, w: 150, h: 120 },
      { x: 345, y: 620, w: 160, h: 120 },
      { x: 715, y: 620, w: 176, h: 125 },
      { x: 1060, y: 620, w: 180, h: 130 },
      { x: 1465, y: 620, w: 220, h: 140 },

      { x: 38, y: 900, w: 165, h: 120 },
      { x: 350, y: 900, w: 160, h: 110 },
      { x: 720, y: 900, w: 170, h: 115 },
      { x: 1080, y: 900, w: 175, h: 120 },
      { x: 1510, y: 900, w: 170, h: 115 }
    ];

    blocks.forEach((block) => {
      this.ctx.fillStyle = "#77a75f";
      this.roundRect(block.x, block.y, block.w, block.h, 12, true, false);

      this.ctx.fillStyle = "#a8c980";
      this.roundRect(block.x + 10, block.y + 10, block.w - 20, block.h - 20, 10, true, false);

      this.drawTreesAround(block.x, block.y, block.w, block.h);
    });
  }

  drawTreesAround(x, y, w, h) {
    const points = [];

    for (let px = x + 10; px < x + w - 8; px += 22) {
      points.push({ x: px, y: y + 8 });
      points.push({ x: px, y: y + h - 8 });
    }

    for (let py = y + 18; py < y + h - 12; py += 24) {
      points.push({ x: x + 8, y: py });
      points.push({ x: x + w - 8, y: py });
    }

    points.forEach((p) => {
      this.ctx.fillStyle = "#2f6d2f";
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = "#4f8f37";
      this.ctx.beginPath();
      this.ctx.arc(p.x - 3, p.y - 3, 4, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  drawBuildings() {
    (this.config.buildings || []).forEach((building) => {
      const x = building.x;
      const y = building.y;
      const w = building.width;
      const h = building.height;

      this.ctx.fillStyle = "#c9b49f";
      this.roundRect(x - 4, y - 4, w + 8, h + 8, 4, true, false);

      const gradient = this.ctx.createLinearGradient(x, y, x + w, y + h);
      gradient.addColorStop(0, "#ead8c6");
      gradient.addColorStop(1, "#cdb79f");

      this.ctx.fillStyle = gradient;
      this.roundRect(x, y, w, h, 4, true, false);

      this.ctx.strokeStyle = "#9c8b7a";
      this.ctx.lineWidth = 1.5;
      this.roundRect(x, y, w, h, 4, false, true);

      this.ctx.fillStyle = "rgba(255,255,255,0.42)";
      for (let wx = x + 12; wx < x + w - 10; wx += 28) {
        for (let wy = y + 26; wy < y + h - 8; wy += 20) {
          this.ctx.fillRect(wx, wy, 9, 7);
        }
      }

      this.ctx.fillStyle = "#2f302f";
      this.ctx.font = "bold 10px Segoe UI";
      this.ctx.textAlign = "center";
      this.ctx.fillText(String(building.type || "BUILDING").toUpperCase(), x + w / 2, y + 22);
      this.ctx.textAlign = "start";
    });
  }

  drawParkingZones() {
  const parkingData = window.__SMART_CITY__?.parkingController?.getParkingData?.() || this.config.parkingZones || [];

  parkingData.forEach((parking) => {
    let borderColor = "#31d67b";

    if (parking.status === "busy") {
      borderColor = "#ffd447";
    }

    if (parking.status === "full") {
      borderColor = "#ff4d4d";
    }

    this.ctx.save();

    this.ctx.shadowColor = borderColor;
    this.ctx.shadowBlur = 10;

    this.ctx.fillStyle = "#5f6870";
    this.roundRect(parking.x, parking.y, parking.width, parking.height, 4, true, false);

    this.ctx.strokeStyle = borderColor;
    this.ctx.lineWidth = 3;
    this.roundRect(parking.x, parking.y, parking.width, parking.height, 4, false, true);

    this.ctx.shadowBlur = 0;

    this.ctx.strokeStyle = "rgba(255,255,255,0.55)";
    this.ctx.lineWidth = 1;

    const slots = Math.max(4, Math.floor(parking.width / 24));

    for (let i = 1; i < slots; i += 1) {
      const sx = parking.x + (parking.width / slots) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(sx, parking.y + 10);
      this.ctx.lineTo(sx, parking.y + parking.height - 10);
      this.ctx.stroke();
    }

    this.ctx.fillStyle = "#ffffff";
    this.ctx.font = "bold 13px Segoe UI";
    this.ctx.fillText("PARKING", parking.x + 10, parking.y + 22);

    this.ctx.font = "bold 12px Segoe UI";
    this.ctx.fillText(`${parking.occupied || 0}/${parking.capacity || 0}`, parking.x + 10, parking.y + 42);

    this.ctx.restore();
  });
}

  drawRoads() {
    this.simulation.roads.forEach((road) => {
      this.ctx.fillStyle = "#2f3438";
      this.ctx.fillRect(road.x, road.y, road.width, road.height);

      this.ctx.fillStyle = "rgba(255,255,255,0.04)";
      this.ctx.fillRect(road.x, road.y, road.width, road.height);

      this.drawRoadEdges(road);
      this.drawMedianSafe(road);
      this.drawLaneMarkingsSafe(road);
      this.drawRoadLabel(road);
      this.drawBusLane(road);
    });
  }

  drawRoadEdges(road) {
    this.ctx.strokeStyle = "#c9c9c9";
    this.ctx.lineWidth = 2;

    if (road.isHorizontal()) {
      this.ctx.beginPath();
      this.ctx.moveTo(road.x, road.y);
      this.ctx.lineTo(road.x + road.width, road.y);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(road.x, road.y + road.height);
      this.ctx.lineTo(road.x + road.width, road.y + road.height);
      this.ctx.stroke();
    } else {
      this.ctx.beginPath();
      this.ctx.moveTo(road.x, road.y);
      this.ctx.lineTo(road.x, road.y + road.height);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(road.x + road.width, road.y);
      this.ctx.lineTo(road.x + road.width, road.y + road.height);
      this.ctx.stroke();
    }
  }

  drawMedianSafe(road) {
    this.ctx.strokeStyle = "#f1c232";
    this.ctx.lineWidth = 3;

    if (road.isHorizontal()) {
      const medianY = road.getMedianStart() + road.medianWidth / 2;

      this.drawBrokenRoadLine(road, {
        horizontal: true,
        fixed: medianY - 3,
        from: road.x,
        to: road.x + road.width
      });

      this.drawBrokenRoadLine(road, {
        horizontal: true,
        fixed: medianY + 3,
        from: road.x,
        to: road.x + road.width
      });
    } else {
      const medianX = road.getMedianStart() + road.medianWidth / 2;

      this.drawBrokenRoadLine(road, {
        horizontal: false,
        fixed: medianX - 3,
        from: road.y,
        to: road.y + road.height
      });

      this.drawBrokenRoadLine(road, {
        horizontal: false,
        fixed: medianX + 3,
        from: road.y,
        to: road.y + road.height
      });
    }
  }

  drawLaneMarkingsSafe(road) {
    this.ctx.strokeStyle = "#ffffff";
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([18, 18]);

    if (road.isHorizontal()) {
      for (let lane = 1; lane < road.lanesForward; lane++) {
        const y = road.y + lane * road.laneWidth;
        this.drawBrokenRoadLine(road, {
          horizontal: true,
          fixed: y,
          from: road.x,
          to: road.x + road.width
        });
      }

      const backwardStart = road.y + road.lanesForward * road.laneWidth + road.medianWidth;

      for (let lane = 1; lane < road.lanesBackward; lane++) {
        const y = backwardStart + lane * road.laneWidth;
        this.drawBrokenRoadLine(road, {
          horizontal: true,
          fixed: y,
          from: road.x,
          to: road.x + road.width
        });
      }
    } else {
      for (let lane = 1; lane < road.lanesForward; lane++) {
        const x = road.x + lane * road.laneWidth;
        this.drawBrokenRoadLine(road, {
          horizontal: false,
          fixed: x,
          from: road.y,
          to: road.y + road.height
        });
      }

      const backwardStart = road.x + road.lanesForward * road.laneWidth + road.medianWidth;

      for (let lane = 1; lane < road.lanesBackward; lane++) {
        const x = backwardStart + lane * road.laneWidth;
        this.drawBrokenRoadLine(road, {
          horizontal: false,
          fixed: x,
          from: road.y,
          to: road.y + road.height
        });
      }
    }

    this.ctx.setLineDash([]);
  }

  drawBrokenRoadLine(road, options) {
    const gaps = this.getIntersectionGapsForRoad(road, 74);
    let current = options.from;

    gaps.forEach((gap) => {
      if (current < gap.start) {
        this.ctx.beginPath();

        if (options.horizontal) {
          this.ctx.moveTo(current, options.fixed);
          this.ctx.lineTo(gap.start, options.fixed);
        } else {
          this.ctx.moveTo(options.fixed, current);
          this.ctx.lineTo(options.fixed, gap.start);
        }

        this.ctx.stroke();
      }

      current = Math.max(current, gap.end);
    });

    if (current < options.to) {
      this.ctx.beginPath();

      if (options.horizontal) {
        this.ctx.moveTo(current, options.fixed);
        this.ctx.lineTo(options.to, options.fixed);
      } else {
        this.ctx.moveTo(options.fixed, current);
        this.ctx.lineTo(options.fixed, options.to);
      }

      this.ctx.stroke();
    }
  }

  getIntersectionGapsForRoad(road, size = 74) {
    return this.simulation.intersections
      .filter((intersection) => {
        return (
          intersection.horizontalRoadId === road.id ||
          intersection.verticalRoadId === road.id ||
          intersection.horizontalRoad?.id === road.id ||
          intersection.verticalRoad?.id === road.id
        );
      })
      .map((intersection) => {
        if (road.isHorizontal()) {
          return {
            start: intersection.x - size,
            end: intersection.x + size
          };
        }

        return {
          start: intersection.y - size,
          end: intersection.y + size
        };
      })
      .sort((a, b) => a.start - b.start);
  }

  drawRoadLabel(road) {
    this.ctx.fillStyle = "#ffffff";
    this.ctx.font = "bold 13px Segoe UI";

    if (road.isHorizontal()) {
      this.ctx.fillText(road.name, road.x + 12, road.y + 26);
    } else {
      this.ctx.save();
      this.ctx.translate(road.x + 24, road.y + 110);
      this.ctx.rotate(-Math.PI / 2);
      this.ctx.fillText(road.name, 0, 0);
      this.ctx.restore();
    }
  }

  drawBusLane(road) {
    if (!road.busLane) return;

    this.ctx.fillStyle = "rgba(20, 140, 75, 0.28)";

    if (road.isHorizontal()) {
      this.ctx.fillRect(road.x, road.y, road.width, road.laneWidth);
    } else {
      this.ctx.fillRect(road.x, road.y, road.laneWidth, road.height);
    }
  }

  drawBridgeZones() {
    (this.config.bridgeZones || []).forEach((bridge) => {
      this.ctx.fillStyle = "rgba(100, 130, 150, 0.25)";
      this.ctx.fillRect(bridge.x, bridge.y, bridge.width, bridge.height);
      this.ctx.strokeStyle = "#8aa0af";
      this.ctx.strokeRect(bridge.x, bridge.y, bridge.width, bridge.height);
    });
  }

  drawBusStops() {
    (this.config.busStops || []).forEach((stop) => {
      this.ctx.fillStyle = "#7dd99c";
      this.ctx.fillRect(stop.x, stop.y, stop.width, stop.height);
      this.ctx.strokeStyle = "#1d8d56";
      this.ctx.strokeRect(stop.x, stop.y, stop.width, stop.height);
      this.ctx.fillStyle = "#0c5f34";
      this.ctx.font = "bold 9px Segoe UI";
      this.ctx.fillText("STOP", stop.x + 4, stop.y + 11);
    });
  }

  drawIntersections() {
    this.simulation.intersections.forEach((intersection) => {
      this.ctx.fillStyle = "#2f3438";
      this.roundRect(intersection.x - 72, intersection.y - 72, 144, 144, 6, true, false);

      this.ctx.fillStyle = "rgba(255,255,255,0.05)";
      this.roundRect(intersection.x - 66, intersection.y - 66, 132, 132, 4, true, false);

      this.ctx.fillStyle = "#d9d9d9";
      this.ctx.font = "bold 12px Segoe UI";
      this.ctx.fillText(intersection.code, intersection.x - 10, intersection.y - 8);
    });
  }

  drawCrosswalks() {
    this.simulation.intersections.forEach((intersection) => {
      this.drawCrosswalkVertical(intersection.x - 74, intersection.y);
      this.drawCrosswalkVertical(intersection.x + 64, intersection.y);
      this.drawCrosswalkHorizontal(intersection.x, intersection.y - 74);
      this.drawCrosswalkHorizontal(intersection.x, intersection.y + 64);
    });
  }

  drawCrosswalkVertical(x, centerY) {
    this.ctx.fillStyle = "#ffffff";
    for (let i = -36; i <= 36; i += 10) {
      this.ctx.fillRect(x, centerY + i, 5, 7);
    }
  }

  drawCrosswalkHorizontal(centerX, y) {
    this.ctx.fillStyle = "#ffffff";
    for (let i = -36; i <= 36; i += 10) {
      this.ctx.fillRect(centerX + i, y, 7, 5);
    }
  }

  drawStopLines() {
    this.simulation.intersections.forEach((intersection) => {
      const d = 76;
      const laneSpan = 58;

      this.ctx.strokeStyle = "#ffffff";
      this.ctx.lineWidth = 5;
      this.ctx.setLineDash([]);

      this.ctx.beginPath();
      this.ctx.moveTo(intersection.x - d, intersection.y - laneSpan);
      this.ctx.lineTo(intersection.x - d, intersection.y - 10);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(intersection.x + d, intersection.y + 10);
      this.ctx.lineTo(intersection.x + d, intersection.y + laneSpan);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(intersection.x + 10, intersection.y - d);
      this.ctx.lineTo(intersection.x + laneSpan, intersection.y - d);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(intersection.x - laneSpan, intersection.y + d);
      this.ctx.lineTo(intersection.x - 10, intersection.y + d);
      this.ctx.stroke();
    });
  }

  drawTrafficLights() {
  this.simulation.intersections.forEach((intersection) => {
    const light = this.simulation.getLightByIntersectionCode(intersection.code);
    if (!light) return;

    this.drawLightUnit(intersection.x - 88, intersection.y - 48, light.horizontalState, light.phaseTime, light.mode);
    this.drawLightUnit(intersection.x + 78, intersection.y + 30, light.horizontalState, light.phaseTime, light.mode);

    this.drawLightUnit(intersection.x + 32, intersection.y - 88, light.verticalState, light.phaseTime, light.mode);
    this.drawLightUnit(intersection.x - 52, intersection.y + 78, light.verticalState, light.phaseTime, light.mode);
  });
}

  drawLightUnit(x, y, state, phaseTime = 0, mode = "auto") {
  this.ctx.save();

  if (mode === "ai") {
    this.ctx.shadowColor = "#0099ff";
    this.ctx.shadowBlur = 18;
  }

  if (mode === "auto") {
    this.ctx.shadowColor = "#00ff99";
    this.ctx.shadowBlur = 12;
  }

  if (mode === "timer") {
    this.ctx.shadowColor = "#ffaa00";
    this.ctx.shadowBlur = 10;
  }

  this.ctx.fillStyle = "#101820";
  this.roundRect(x, y, 13, 30, 3, true, false);

  this.ctx.shadowBlur = 0;

  const colors = {
    red: "#f24f4f",
    yellow: "#ffd65a",
    green: "#34d075"
  };

  let activeColor = colors[state] || "#777";

  if (state === "yellow") {
    const blink = Math.floor(phaseTime * 4) % 2 === 0;
    activeColor = blink ? "#ffd65a" : "#55481c";
  }

  this.ctx.fillStyle = activeColor;
  this.ctx.beginPath();
  this.ctx.arc(x + 6.5, y + 8, 4, 0, Math.PI * 2);
  this.ctx.fill();

  this.ctx.fillStyle = "#1c2833";
  this.ctx.beginPath();
  this.ctx.arc(x + 6.5, y + 20, 4, 0, Math.PI * 2);
  this.ctx.fill();

  this.ctx.restore();
}м

  drawVehicles() {
    this.simulation.vehicles.forEach((vehicle) => {
      this.ctx.save();
      this.ctx.translate(vehicle.x, vehicle.y);
      this.ctx.rotate(this.getVehicleRotation(vehicle.direction));

      this.ctx.fillStyle = "rgba(0,0,0,0.25)";
      this.roundRect(-vehicle.width / 2 + 2, -vehicle.height / 2 + 2, vehicle.width, vehicle.height, 2, true, false);

      this.ctx.fillStyle = vehicle.color;
      this.roundRect(-vehicle.width / 2, -vehicle.height / 2, vehicle.width, vehicle.height, 3, true, false);

      this.ctx.fillStyle = "rgba(255,255,255,0.75)";
      this.ctx.fillRect(vehicle.width / 8, -vehicle.height / 2 + 2, vehicle.width / 3, vehicle.height - 4);

      this.ctx.restore();
    });
  }

  getVehicleRotation(direction) {
    if (direction === "south") return Math.PI / 2;
    if (direction === "west") return Math.PI;
    if (direction === "north") return -Math.PI / 2;
    return 0;
  }

  drawCityLabels() {
    this.ctx.fillStyle = "#ffffff";
    this.ctx.font = "bold 14px Segoe UI";
    this.ctx.fillText(this.config.settings.cityName || "Smart City", 22, 28);
  }

  drawTrafficCameras() {
  if (!this.simulation.trafficCameras) {
    return;
  }

  this.simulation.trafficCameras.forEach((camera) => {
    let color = "#31d67b";

    if (camera.status === "warning") {
      color = "#ffd447";
    }

    if (camera.status === "danger") {
      color = "#ff4d4d";
    }

    const x = camera.x + 48;
    const y = camera.y - 54;

    this.ctx.save();

    this.ctx.shadowColor = color;
    this.ctx.shadowBlur = 14;

    this.ctx.fillStyle = "#111827";
    this.roundRect(x, y, 18, 14, 3, true, false);

    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x + 13, y + 7, 4, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.shadowBlur = 0;
    this.ctx.fillStyle = "#ffffff";
    this.ctx.font = "bold 8px Segoe UI";
    this.ctx.fillText("CAM", x - 2, y - 4);

    this.ctx.restore();
  });
}

  roundRect(x, y, width, height, radius, fill, stroke) {
    const r = Math.min(radius, width / 2, height / 2);

    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.lineTo(x + width - r, y);
    this.ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    this.ctx.lineTo(x + width, y + height - r);
    this.ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    this.ctx.lineTo(x + r, y + height);
    this.ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    this.ctx.lineTo(x, y + r);
    this.ctx.quadraticCurveTo(x, y, x + r, y);
    this.ctx.closePath();

    if (fill) this.ctx.fill();
    if (stroke) this.ctx.stroke();
  }
}

window.DrawEngine = DrawEngine;