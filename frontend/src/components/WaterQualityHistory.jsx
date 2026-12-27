import { CalendarDays, History } from "lucide-react";
import { useEffect, useState } from "react";
import API from "../services/api";
import "./WaterQuality.css";

function WaterQualityHistory({ pondId, refreshKey }) {
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!pondId) {
            setReadings([]);
            setLoading(false);
            return;
        }

        const loadHistory = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get("/water-quality/");

                const pondReadings = response.data
                    .filter(
                        (item) => item.pond_id === Number(pondId)
                    )
                    .sort(
                        (a, b) =>
                            new Date(b.recorded_at) -
                            new Date(a.recorded_at)
                    );

                setReadings(pondReadings);
            } catch (error) {
                console.error("Unable to load history:", error);
                setError("Unable to load water-quality history.");
            } finally {
                setLoading(false);
            }
        };

        loadHistory();
    }, [pondId, refreshKey]);

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    const formatValue = (value) => {
        return value === null || value === undefined
            ? "N/A"
            : value;
    };

    return (
        <section className="wq-panel wq-history-panel">
            <div className="wq-panel-heading">
                <div>
                    <span className="wq-eyebrow">RECORDS</span>
                    <h2>Water Quality History</h2>
                    <p>Review previously recorded pond measurements.</p>
                </div>

                <div className="wq-heading-icon">
                    <History size={25} />
                </div>
            </div>

            {loading ? (
                <div className="wq-state-message">
                    Loading water-quality records...
                </div>
            ) : error ? (
                <div className="wq-state-message wq-error">
                    {error}
                </div>
            ) : readings.length === 0 ? (
                <div className="wq-empty-state">
                    <CalendarDays size={35} />
                    <h3>No readings available</h3>
                    <p>Save a water-quality reading to see its history here.</p>
                </div>
            ) : (
                <div className="wq-table-container">
                    <table className="wq-history-table">
                        <thead>
                            <tr>
                                <th>Date & Time</th>
                                <th>Temperature (°C)</th>
                                <th>pH</th>
                                <th>DO (mg/L)</th>
                                <th>Ammonia (mg/L)</th>
                                <th>Turbidity (NTU)</th>
                            </tr>
                        </thead>

                        <tbody>
                            {readings.map((item) => (
                                <tr key={item.id}>
                                    <td className="wq-date-cell">
                                        {formatDate(item.recorded_at)}
                                    </td>
                                    <td>{formatValue(item.temperature)}</td>
                                    <td>{formatValue(item.ph)}</td>
                                    <td>{formatValue(item.dissolved_oxygen)}</td>
                                    <td>{formatValue(item.ammonia)}</td>
                                    <td>{formatValue(item.turbidity)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {!loading && readings.length > 0 && (
                <div className="wq-table-footer">
                    Showing {readings.length} recorded readings
                </div>
            )}
        </section>
    );
}

export default WaterQualityHistory;