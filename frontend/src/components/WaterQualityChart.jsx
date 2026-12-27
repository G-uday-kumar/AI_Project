
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import API from "../services/api";

function WaterQualityChart({ pondId, refreshKey }) {
  const [readings, setReadings] = useState([]);

  useEffect(() => {
    if (!pondId) return;

    API.get("/water-quality/")
      .then((response) => {
        const pondReadings = response.data
          .filter((item) => item.pond_id === Number(pondId))
          .sort(
            (a, b) =>
              new Date(a.recorded_at) - new Date(b.recorded_at)
          );

        setReadings(pondReadings);
      })
      .catch((error) => {
        console.error("Unable to load water quality history:", error);
      });
  }, [pondId, refreshKey]);

  return (
    <div className="analysis-card chart-card">
      <h2>Water Quality Trends</h2>

      {readings.length === 0 ? (
        <p>No historical readings available.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={readings}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="recorded_at"
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString()
              }
            />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="temperature" stroke="#e67e22" name="Temperature" />
            <Line type="monotone" dataKey="ph" stroke="#3498db" name="pH" />
            <Line type="monotone" dataKey="dissolved_oxygen" stroke="#16a085" name="Dissolved Oxygen" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default WaterQualityChart;
