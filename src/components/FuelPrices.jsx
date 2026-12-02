import { useState, useEffect } from "react";

function FuelPrices({ trip }) {
  const destinations = (trip.destinations || [trip.destination || ""]).filter(
    (destination) => destination.trim(),
  );

  const destinationKey = JSON.stringify(destinations);

  const [fuelType, setFuelType] = useState("4");
  const [fuelResults, setFuelResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFuelPrices() {
      const places = JSON.parse(destinationKey);

      if (places.length === 0) {
        setFuelResults([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setFuelResults([]);

      const results = await Promise.all(
        places.map(async (destination) => {
          try {
            const suburb = destination.split(",")[0].trim();

            const url =
              `https://fuelwatch.oss.bhodges.me/v1?` +
              `product=${fuelType}` +
              `&suburb=${encodeURIComponent(suburb)}` +
              `&surrounding=yes`;

            const response = await fetch(url, {
              signal: controller.signal,
            });

            if (!response.ok) {
              throw new Error("Unable to retrieve prices");
            }

            const data = await response.json();

            const stations = data.data
              .map((station) => ({
                id: station.id,
                name: station.attributes.name,
                price: station.attributes.price?.products?.[fuelType],
                address: station.attributes.address?.street,
                suburb: station.attributes.address?.suburb,
              }))
              .filter((station) => Number.isFinite(station.price))
              .sort((a, b) => a.price - b.price)
              .slice(0, 3);

            return {
              destination,
              stations,
            };
          } catch (error) {
            return {
              destination,
              stations: [],
              error: "Unable to retrieve fuel prices.",
            };
          }
        }),
      );

      if (!controller.signal.aborted) {
        setFuelResults(results);
        setLoading(false);
      }
    }

    fetchFuelPrices();

    return () => controller.abort();
  }, [destinationKey, fuelType, refresh]);

  return (
    <section className="fuel-section">
      <h2>⛽ Cheapest Fuel</h2>

      <p>Automatically linked to your trip destinations.</p>

      <label>Fuel Type</label>

      <select value={fuelType} onChange={(e) => setFuelType(e.target.value)}>
        <option value="4">Diesel</option>
        <option value="11">Premium / Brand Diesel</option>
        <option value="1">Unleaded 91</option>
        <option value="2">Premium 95</option>
        <option value="6">Premium 98</option>
        <option value="5">LPG</option>
      </select>

      <button
        onClick={() => setRefresh((prev) => prev + 1)}
        disabled={loading || !destinations.length}
      >
        🔄 Refresh Prices
      </button>

      {destinations.length === 0 && (
        <p>Add destinations in your Trip Details.</p>
      )}

      {loading && <p>Searching your destinations...</p>}

      {fuelResults.map((result, index) => (
        <div className="fuel-destination" key={index}>
          <h3>📍 {result.destination}</h3>

          {result.error && <p>{result.error}</p>}

          {!result.error && result.stations.length === 0 && (
            <p>No fuel prices found for this destination.</p>
          )}

          <div className="fuel-grid">
            {result.stations.map((station, i) => (
              <div className="fuel-card" key={station.id}>
                {i === 0 && <span className="cheapest-label">🏆 Cheapest</span>}

                <h3>{station.name}</h3>

                <div className="fuel-price">
                  ${(station.price / 100).toFixed(3)}
                  <small> / L</small>
                </div>

                <p>{station.address}</p>
                <p>{station.suburb}</p>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${station.name} ${station.address || ""} ${station.suburb || ""} WA`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  🗺️ Directions
                </a>
              </div>
            ))}
          </div>
        </div>
      ))}

      <small>Fuel price data supplied by WA FuelWatch.</small>
    </section>
  );
}

export default FuelPrices;
