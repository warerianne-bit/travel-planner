import { useState } from "react";

function WeatherAlerts({ current, daily, country }) {

  const [showAlerts, setShowAlerts] = useState(false);

  const alerts = [];

  const today = current?.time?.slice(0, 10);

  daily?.time?.forEach((date, i) => {

    // Ignore previous days
    if (today && date < today) return;

    const maxTemp = daily.temperature_2m_max?.[i];
    const minTemp = daily.temperature_2m_min?.[i];
    const gusts = daily.wind_gusts_10m_max?.[i];
    const rain = daily.precipitation_sum?.[i];
    const code = daily.weather_code?.[i];

    const formattedDate = new Date(date + "T12:00:00")
      .toLocaleDateString("en-AU", {
        weekday: "short",
        day: "numeric",
        month: "short"
      });

    // Extreme heat
    if (Number.isFinite(maxTemp) && maxTemp >= 40) {
      alerts.push({
        title: "🔥 Extreme Heat",
        message: `Temperature expected to reach ${maxTemp}°C.`,
        date: formattedDate,
        severity: "high"
      });
    }

    // Hot weather
    else if (Number.isFinite(maxTemp) && maxTemp >= 35) {
      alerts.push({
        title: "🌡️ Hot Weather",
        message: `Temperature expected to reach ${maxTemp}°C.`,
        date: formattedDate,
        severity: "moderate"
      });
    }

    // Strong wind
    if (Number.isFinite(gusts) && gusts >= 60) {
      alerts.push({
        title: "💨 Strong Wind Gusts",
        message: `Gusts forecast to reach ${gusts} km/h.`,
        date: formattedDate,
        severity: gusts >= 90 ? "high" : "moderate"
      });
    }

    // Thunderstorm
    if ([95, 96, 99].includes(code)) {
      alerts.push({
        title: "⛈️ Thunderstorm",
        message: "Thunderstorms are forecast.",
        date: formattedDate,
        severity: "high"
      });
    }

    // Heavy precipitation
    if (Number.isFinite(rain) && rain >= 30) {
      alerts.push({
        title: "🌧️ Heavy Precipitation",
        message: `${rain} mm of daily precipitation expected.`,
        date: formattedDate,
        severity: rain >= 50 ? "high" : "moderate"
      });
    }

    // Freezing weather
    if (Number.isFinite(minTemp) && minTemp <= 0) {
      alerts.push({
        title: "🥶 Freezing Conditions",
        message: `Temperature may drop to ${minTemp}°C.`,
        date: formattedDate,
        severity: "moderate"
      });
    }

    // Snow
    if ([71, 73, 75, 77, 85, 86].includes(code)) {
      alerts.push({
        title: "❄️ Snow",
        message: "Snow conditions are forecast.",
        date: formattedDate,
        severity: "moderate"
      });
    }

    // Fog
    if ([45, 48].includes(code)) {
      alerts.push({
        title: "🌫️ Reduced Visibility",
        message: "Fog may affect driving visibility.",
        date: formattedDate,
        severity: "moderate"
      });
    }

  });

  const highRisk = alerts.some(
    alert => alert.severity === "high"
  );

  if (!daily?.time?.length) {
    return <p>Weather alert data unavailable.</p>;
  }

  return (
    <div className="weather-alert-section">

      <button
        type="button"
        className={`weather-alert-toggle ${
          highRisk
            ? "alert-high"
            : alerts.length
              ? "alert-moderate"
              : "alert-clear"
        }`}
        onClick={() => setShowAlerts(prev => !prev)}
      >
        {alerts.length > 0
          ? `⚠️ ${alerts.length} Forecast Alerts`
          : "✓ No Forecast Alerts"}

        {showAlerts ? " ▲" : " ▼"}

      </button>

      {showAlerts && (

        <div className="weather-alert-list">

          {alerts.length === 0 && (
            <p>
              No conditions exceeded the app's
              alert thresholds.
            </p>
          )}

          {alerts.map((alert, index) => (

            <div
              key={index}
              className={`weather-alert-card ${alert.severity}`}
            >

              <strong>{alert.title}</strong>

              <small>📅 {alert.date}</small>

              <p>{alert.message}</p>

            </div>

          ))}

          <small className="alert-disclaimer">
            Forecast-generated alerts only.
            Not official emergency warnings.
          </small>

          {country === "Australia" && (
            <a
              href="https://www.bom.gov.au/weather-and-climate/warnings-and-alerts"
              target="_blank"
              rel="noopener noreferrer"
            >
              View official BOM warnings ↗
            </a>
          )}

        </div>

      )}

    </div>
  );
}

export default WeatherAlerts;