class WeatherController {
  constructor() {
    this.weather = localStorage.getItem("SMART_CITY_WEATHER") || "clear";

    this.clearBtn = document.getElementById("clearWeatherBtn");
    this.rainBtn = document.getElementById("rainWeatherBtn");
    this.weatherAiMode = document.getElementById("weatherAiMode");

    this.initialize();
  }

  initialize() {
    if (this.clearBtn) {
      this.clearBtn.addEventListener("click", () => {
        this.setWeather("clear");
      });
    }

    if (this.rainBtn) {
      this.rainBtn.addEventListener("click", () => {
        this.setWeather("rain");
      });
    }

    this.updateUI();
    this.syncBackendWeather();
  }

  async setWeather(weather) {
    this.weather = weather;
    localStorage.setItem("SMART_CITY_WEATHER", weather);
    this.updateUI();

    window.dispatchEvent(new CustomEvent("smart-city-weather-change", {
      detail: { weather }
    }));

    await this.syncBackendWeather();
  }

  async syncBackendWeather() {
    try {
      await fetch("/api/simulation/weather", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          weather: this.weather
        })
      });
    } catch (error) {
      console.error("Не удалось синхронизировать погоду:", error);
    }
  }

  getWeather() {
    return this.weather;
  }

  isRain() {
    return this.weather === "rain";
  }

  getTrafficMultiplier() {
    return this.isRain() ? 0.62 : 1;
  }

  getAiModeLabel() {
    return this.isRain() ? "Күшейтілген AI" : "Обычный";
  }

  updateUI() {
    if (this.clearBtn) {
      this.clearBtn.classList.toggle("active-weather", this.weather === "clear");
    }

    if (this.rainBtn) {
      this.rainBtn.classList.toggle("active-weather", this.weather === "rain");
    }

    if (this.weatherAiMode) {
      this.weatherAiMode.textContent = this.getAiModeLabel();
    }

    document.body.classList.toggle("rain-mode", this.weather === "rain");
  }
}

window.WeatherController = WeatherController;
window.weatherController = new WeatherController();