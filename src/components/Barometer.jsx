import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

function Barometer({ current, hourly }) {

  const pressure = current?.pressure_msl;

  if (!Number.isFinite(pressure)) {
    return <p>Barometer unavailable.</p>;
  }

  // Find current hourly reading
  const currentHour =
    current.time?.slice(0, 13) + ":00";

  const index =
    hourly?.time?.indexOf(currentHour) ?? -1;

  // Retrieve previous 24 hours
  const pressureData = index >= 0
    ? hourly.time
        .slice(Math.max(0, index - 24), index + 1)
        .map((time, i) => {

          const dataIndex =
            Math.max(0, index - 24) + i;

          return {
            time: time.slice(11, 16),
            pressure: hourly.pressure_msl?.[dataIndex]
          };
        })
    : [];

  // Calculate 3-hour pressure change
  const previousPressure =
    hourly?.pressure_msl?.[index - 3];

  const currentHourlyPressure =
    hourly?.pressure_msl?.[index];

  const change =
    Number.isFinite(previousPressure) &&
    Number.isFinite(currentHourlyPressure)
      ? currentHourlyPressure - previousPressure
      : null;

  const trend =
    change === null
      ? "Unavailable"
      : change > 0.5
      ? "↗ Rising"
      : change < -0.5
      ? "↘ Falling"
      : "→ Steady";

  return (
    <div className="barometer">

      <div className="barometer-header">
        <h4>🧭 Barometer</h4>

        <span className="barometer-trend">
          {trend}
        </span>
      </div>

      <div className="barometer-info">

        <strong>
          {pressure.toFixed(1)} hPa
        </strong>

        {change !== null && (
          <small>
            {change > 0 ? "+" : ""}
            {change.toFixed(1)} hPa / 3hrs
          </small>
        )}

      </div>

      <div className="barometer-chart">

        <ResponsiveContainer width="100%" height={110}>

          <AreaChart
            data={pressureData}
            margin={{
              top: 5,
              right: 10,
              left: -15,
              bottom: 0
            }}
          >

            <CartesianGrid
              stroke="#ffffff20"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="time"
              stroke="#bfdbfe"
              interval={5}
              tick={{ fontSize: 9 }}
              tickLine={false}
            />

            <YAxis
              stroke="#bfdbfe"
              domain={["auto", "auto"]}
              tick={{ fontSize: 9 }}
              tickLine={false}
              tickCount={4}
            />

            <Tooltip
              contentStyle={{
                background: "#1e3a8a",
                border: "1px solid #93c5fd",
                borderRadius: "6px",
                fontSize: "11px"
              }}
              labelStyle={{ color: "white" }}
              itemStyle={{ color: "white" }}
              formatter={value => [
                `${value} hPa`,
                "Pressure"
              ]}
            />

            <Area
              type="monotone"
              dataKey="pressure"
              stroke="#7dd3fc"
              strokeWidth={2}
              fill="#38bdf8"
              fillOpacity={0.2}
              connectNulls={false}
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>

      <small className="barometer-source">
        24-hour atmospheric pressure history
      </small>

    </div>
  );
}

export default Barometer;