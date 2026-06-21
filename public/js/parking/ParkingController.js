class ParkingController {
  constructor(simulation, config) {
    this.simulation = simulation;
    this.config = config;
    this.parkingZones = [];

    this.initialize();
  }

  initialize() {
    this.parkingZones = (this.config.parkingZones || []).map((parking) => ({
      id: parking.id,
      name: parking.name || parking.id,
      x: parking.x,
      y: parking.y,
      width: parking.width,
      height: parking.height,
      capacity: parking.capacity || 10,
      occupied: Math.floor(Math.random() * Math.max(1, parking.capacity || 10)),
      status: "normal"
    }));

    this.updateStatuses();
    this.saveToStorage();
  }

  update() {
    this.parkingZones.forEach((parking) => {
      if (Math.random() > 0.96) {
        const change = Math.random() > 0.5 ? 1 : -1;
        parking.occupied = Math.max(0, Math.min(parking.capacity, parking.occupied + change));
      }
    });

    this.updateStatuses();
    this.saveToStorage();
  }

  updateStatuses() {
    this.parkingZones.forEach((parking) => {
      const percent = parking.occupied / parking.capacity;

      if (percent >= 0.9) {
        parking.status = "full";
      } else if (percent >= 0.65) {
        parking.status = "busy";
      } else {
        parking.status = "normal";
      }
    });
  }

  getParkingData() {
    return this.parkingZones;
  }

  saveToStorage() {
    localStorage.setItem("SMART_CITY_PARKING", JSON.stringify({
      savedAt: Date.now(),
      parkingZones: this.parkingZones
    }));
  }
}

window.ParkingController = ParkingController;