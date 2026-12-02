import { useState, useEffect } from "react";

function Tides({ latitude, longitude }) {
  const [showTides, setShowTides] = useState(false);
  const [tides, setTides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!showTides || latitude == null || longitude == null) {
      return;
    }

    const controller = new AbortController();

    async function fetchTides() {
      setLoading(true);
      setError("");
      setTides([]);

      try {
        const response = await fetch(
          `https://marine-api.open-meteo.com/v1/marine?` +
            `latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&hourly=sea_level_height_msl` +
            `&timezone=auto` +
            `&forecast_days=7`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Tide data unavailable");
        }

        const data = await response.json();

        const heights = data.hourly?.sea_level_height_msl;
        const times = data.hourly?.time;

        if (!heights?.length || !times?.length) {
          throw new Error("No tide data available");
        }

        const results = [];

        for (let i = 1; i < heights.length - 1; i++) {
          if (
            !Number.isFinite(heights[i - 1]) ||
            !Number.isFinite(heights[i]) ||
            !Number.isFinite(heights[i + 1])
          ) {
            continue;
          }

          if (heights[i] > heights[i - 1] && heights[i] > heights[i + 1]) {
            results.push({
              type: "High Tide",
              height: heights[i],
              time: times[i],
            });
          }

          if (heights[i] < heights[i - 1] && heights[i] < heights[i + 1]) {
            results.push({
              type: "Low Tide",
              height: heights[i],
              time: times[i],
            });
          }
        }

        setTides(results);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError("Marine data unavailable for this location.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchTides();

    return () => controller.abort();
  }, [latitude, longitude, showTides]);

  return (
    <div className="tides-section">
      <button
        className="tide-toggle"
        onClick={() => setShowTides((prev) => !prev)}
      >
        {showTides ? "🌊 Hide Tides ▲" : "🌊 Show Tides ▼"}
      </button>

      {showTides && (
        <div className="tide-content">
          <h4>🌊 7-Day Tide Forecast</h4>

          {loading && <p>Loading tides...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && tides.length === 0 && (
            <p>No tide estimates available.</p>
          )}

          {tides.map((tide, index) => (
            <div className="tide-row" key={index}>
              <span>
                {tide.type === "High Tide" ? "⬆️" : "⬇️"} {tide.type}
              </span>

              <span>
                {new Date(tide.time).toLocaleDateString("en-AU", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>

              <strong>{tide.time.slice(11, 16)}</strong>

              <strong>{tide.height.toFixed(2)} m</strong>
            </div>
          ))}

          <small>
            Approximate sea-level predictions relative to mean sea level. Not
            for navigation.
          </small>
        </div>
      )}
    </div>
  );
}

export default Tides;
