
import { useEffect, useState } from "react";
import API from "../services/api";

function WaterQualityHistory({ pondId, refreshKey }) {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pondId) return;

    setLoading(true);

    API.get("/water-quality/")
      .then((response) => {
        const pondReadings = response.data
          .filter((item) => item.pond_id === Number(pondId))
          .sort(
            (a, b) =>
              new Date(b.recorded_at) - new Date(a.recorded_at)
          );

        setReadings(pondReadings);
      })
      .catch((error) => {
        console.error("Unable to load history:", error);
      })
      .finally(() => setLoading(false));
  }, [pondId, refreshKey]);

  return (
    <div className="analysis-card">
      <h2>Water Quality History</h2>

      {loading ? (
        <p>Loading history...</p>
      ) : readings.length === 0 ? (
        <p>No historical readings available.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Temperature</th>
                <th>pH</th>
                <th>Dissolved Oxygen</th>
                <th>Ammonia</th>
                <th>Turbidity</th>
              </tr>
            </thead>

            <tbody>
              {readings.map((item) => (
                <tr key={item.id}>
                  <td>
                    {new Date(item.recorded_at).toLocaleString()}
                  </td>
                  <td>{item.temperature ?? "N/A"}</td>
                  <td>{item.ph ?? "N/A"}</td>
                  <td>{item.dissolved_oxygen ?? "N/A"}</td>
                  <td>{item.ammonia ?? "N/A"}</td>
                  <td>{item.turbidity ?? "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default WaterQualityHistory;
