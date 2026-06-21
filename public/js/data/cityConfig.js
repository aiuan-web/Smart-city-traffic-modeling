window.CITY_CONFIG = {
  canvas: {
    width: 1800,
    height: 1080,
    background: "#fcfdfd"
  },

  settings: {
    cityName: "Smart City Central District",
    speedLimitKmH: 60,
    targetVehicleCount: 40,
    bridgeCount: 1,
    roundaboutCount: 2,
    totalIntersections: 12,
    parkingStopMinSeconds: 3,
    parkingStopMaxSeconds: 7
  },

  roads: [
    {
      id: "R-H1",
      name: "North Avenue",
      type: "horizontal",
      x: 0,
      y: 120,
      width: 1800,
      height: 128,
      lanesForward: 3,
      lanesBackward: 3,
      laneWidth: 16,
      medianWidth: 12,
      busLane: true,
      bridge: false,
      category: "primary"
    },
    {
      id: "R-H2",
      name: "Central Boulevard",
      type: "horizontal",
      x: 0,
      y: 335,
      width: 1800,
      height: 156,
      lanesForward: 4,
      lanesBackward: 4,
      laneWidth: 16,
      medianWidth: 14,
      busLane: true,
      bridge: false,
      category: "main"
    },
    {
      id: "R-H3",
      name: "South Link",
      type: "horizontal",
      x: 0,
      y: 610,
      width: 1800,
      height: 128,
      lanesForward: 3,
      lanesBackward: 3,
      laneWidth: 16,
      medianWidth: 12,
      busLane: false,
      bridge: false,
      category: "primary"
    },
    {
      id: "R-H4",
      name: "Harbor Road",
      type: "horizontal",
      x: 0,
      y: 875,
      width: 1800,
      height: 96,
      lanesForward: 2,
      lanesBackward: 2,
      laneWidth: 18,
      medianWidth: 8,
      busLane: false,
      bridge: false,
      category: "secondary"
    },

    {
      id: "R-V1",
      name: "West Corridor",
      type: "vertical",
      x: 200,
      y: 0,
      width: 128,
      height: 1080,
      lanesForward: 3,
      lanesBackward: 3,
      laneWidth: 16,
      medianWidth: 12,
      busLane: false,
      bridge: false,
      category: "primary"
    },
    {
      id: "R-V2",
      name: "Grand Axis",
      type: "vertical",
      x: 520,
      y: 0,
      width: 156,
      height: 1080,
      lanesForward: 4,
      lanesBackward: 4,
      laneWidth: 16,
      medianWidth: 14,
      busLane: true,
      bridge: false,
      category: "main"
    },
    {
      id: "R-V3",
      name: "Sky Bridge Road",
      type: "vertical",
      x: 900,
      y: 0,
      width: 128,
      height: 1080,
      lanesForward: 3,
      lanesBackward: 3,
      laneWidth: 16,
      medianWidth: 12,
      busLane: false,
      bridge: true,
      category: "primary"
    },
    {
      id: "R-V4",
      name: "East Corridor",
      type: "vertical",
      x: 1280,
      y: 0,
      width: 128,
      height: 1080,
      lanesForward: 3,
      lanesBackward: 3,
      laneWidth: 16,
      medianWidth: 12,
      busLane: false,
      bridge: false,
      category: "primary"
    }
  ],

  intersections: [
    { id: "I-1", code: "A1", x: 264, y: 184, horizontalRoadId: "R-H1", verticalRoadId: "R-V1" },
    { id: "I-2", code: "A2", x: 598, y: 184, horizontalRoadId: "R-H1", verticalRoadId: "R-V2" },
    { id: "I-3", code: "A3", x: 964, y: 184, horizontalRoadId: "R-H1", verticalRoadId: "R-V3" },
    { id: "I-4", code: "A4", x: 1344, y: 184, horizontalRoadId: "R-H1", verticalRoadId: "R-V4" },

    { id: "I-5", code: "B1", x: 264, y: 413, horizontalRoadId: "R-H2", verticalRoadId: "R-V1" },
    { id: "I-6", code: "B2", x: 598, y: 413, horizontalRoadId: "R-H2", verticalRoadId: "R-V2" },
    { id: "I-7", code: "B3", x: 964, y: 413, horizontalRoadId: "R-H2", verticalRoadId: "R-V3" },
    { id: "I-8", code: "B4", x: 1344, y: 413, horizontalRoadId: "R-H2", verticalRoadId: "R-V4" },

    { id: "I-9", code: "C1", x: 264, y: 674, horizontalRoadId: "R-H3", verticalRoadId: "R-V1" },
    { id: "I-10", code: "C2", x: 598, y: 674, horizontalRoadId: "R-H3", verticalRoadId: "R-V2" },
    { id: "I-11", code: "C3", x: 964, y: 674, horizontalRoadId: "R-H3", verticalRoadId: "R-V3" },
    { id: "I-12", code: "C4", x: 1344, y: 674, horizontalRoadId: "R-H3", verticalRoadId: "R-V4" }
  ],

    roundabouts: [],

  bridgeZones: [
    {
      id: "BR-1",
      roadId: "R-V3",
      x: 900,
      y: 255,
      width: 128,
      height: 265,
      label: "Sky Bridge"
    }
  ],

  parkingZones: [
    { id: "P-1", x: 28, y: 28, width: 150, height: 82, capacity: 14, name: "West Parking A" },
    { id: "P-2", x: 1620, y: 32, width: 154, height: 82, capacity: 16, name: "North East Parking" },
    { id: "P-3", x: 30, y: 966, width: 162, height: 82, capacity: 18, name: "South Parking West" },
    { id: "P-4", x: 1600, y: 966, width: 168, height: 82, capacity: 20, name: "Harbor Parking" },
    { id: "P-5", x: 360, y: 30, width: 128, height: 72, capacity: 10, name: "Business Parking" },
    { id: "P-6", x: 1115, y: 30, width: 132, height: 72, capacity: 10, name: "Tower Parking" },
    { id: "P-7", x: 365, y: 788, width: 135, height: 74, capacity: 12, name: "South Plaza Parking" },
    { id: "P-8", x: 1110, y: 796, width: 142, height: 76, capacity: 12, name: "East Market Parking" }
  ],

  parkingRoutePoints: [
    { id: "PR-1", parkingId: "P-1", x: 178, y: 92, direction: "east", roadId: "R-H1" },
    { id: "PR-2", parkingId: "P-2", x: 1610, y: 92, direction: "west", roadId: "R-H1" },
    { id: "PR-3", parkingId: "P-3", x: 198, y: 918, direction: "east", roadId: "R-H4" },
    { id: "PR-4", parkingId: "P-4", x: 1590, y: 918, direction: "west", roadId: "R-H4" },
    { id: "PR-5", parkingId: "P-5", x: 500, y: 110, direction: "south", roadId: "R-V2" },
    { id: "PR-6", parkingId: "P-6", x: 1246, y: 110, direction: "south", roadId: "R-V4" },
    { id: "PR-7", parkingId: "P-7", x: 500, y: 874, direction: "north", roadId: "R-V2" },
    { id: "PR-8", parkingId: "P-8", x: 1248, y: 882, direction: "north", roadId: "R-V4" }
  ],

    spawnPoints: [
    { id: "SP-1", parkingId: "P-1", x: 178, y: 92, direction: "east", roadId: "R-H1" },
    { id: "SP-2", parkingId: "P-2", x: 1610, y: 92, direction: "west", roadId: "R-H1" },
    { id: "SP-3", parkingId: "P-3", x: 198, y: 918, direction: "east", roadId: "R-H4" },
    { id: "SP-4", parkingId: "P-4", x: 1590, y: 918, direction: "west", roadId: "R-H4" },
    { id: "SP-5", parkingId: "P-5", x: 500, y: 110, direction: "south", roadId: "R-V2" },
    { id: "SP-6", parkingId: "P-6", x: 1246, y: 110, direction: "south", roadId: "R-V4" },
    { id: "SP-7", parkingId: "P-7", x: 500, y: 874, direction: "north", roadId: "R-V2" },
    { id: "SP-8", parkingId: "P-8", x: 1248, y: 882, direction: "north", roadId: "R-V4" }
  ],

  busStops: [
    { id: "BS-1", x: 410, y: 300, width: 88, height: 18, roadId: "R-H2", direction: "east" },
    { id: "BS-2", x: 1088, y: 300, width: 88, height: 18, roadId: "R-H2", direction: "west" },
    { id: "BS-3", x: 692, y: 760, width: 18, height: 92, roadId: "R-V2", direction: "south" },
    { id: "BS-4", x: 1242, y: 760, width: 18, height: 92, roadId: "R-V4", direction: "north" }
  ],

  buildings: [
    { id: "BL-1", x: 32, y: 278, width: 138, height: 90, type: "residential" },
    { id: "BL-2", x: 32, y: 515, width: 140, height: 82, type: "office" },
    { id: "BL-3", x: 32, y: 770, width: 142, height: 110, type: "mall" },

    { id: "BL-4", x: 370, y: 144, width: 110, height: 90, type: "office" },
    { id: "BL-5", x: 362, y: 548, width: 124, height: 104, type: "residential" },
    { id: "BL-6", x: 360, y: 894, width: 126, height: 86, type: "school" },

    { id: "BL-7", x: 720, y: 30, width: 154, height: 86, type: "commercial" },
    { id: "BL-8", x: 716, y: 258, width: 160, height: 110, type: "residential" },
    { id: "BL-9", x: 710, y: 804, width: 166, height: 112, type: "office" },

    { id: "BL-10", x: 1060, y: 30, width: 168, height: 92, type: "commercial" },
    { id: "BL-11", x: 1060, y: 262, width: 170, height: 102, type: "residential" },
    { id: "BL-12", x: 1058, y: 806, width: 174, height: 118, type: "hospital" },

    { id: "BL-13", x: 1470, y: 302, width: 236, height: 136, type: "office" },
    { id: "BL-14", x: 1470, y: 514, width: 236, height: 120, type: "residential" },
    { id: "BL-15", x: 1470, y: 710, width: 236, height: 170, type: "commercial" }
  ]
};