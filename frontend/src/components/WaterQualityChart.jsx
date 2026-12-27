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
import "./WaterQuality.css";

function WaterQualityChart({ pondId, refreshKey }) {
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!pondId) {
            setReadings([]);
            setLoading(false);
            return;
        }

        const loadReadings = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get("/water-quality/");

                const pondReadings = response.data
                    .filter(
                        (item) => item.pond_id === Number(pondId)
                    )
                    .filter((item) => item.recorded_at)
                    .sort(
                        (a, b) =>
                            new Date(a.recorded_at) -
                            new Date(b.recorded_at)
                    );

                setReadings(pondReadings);
            } catch (error) {
                console.error(
                    "Unable to load water quality history:",
                    error
                );

                setError("Unable to load water-quality trends.");
            } finally {
                setLoading(false);
            }
        };

        loadReadings();
    }, [pondId, refreshKey]);

    const formatDate = (value) => {
        if (!value) return "";

        return new Date(value).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short"
        });
    };

    const formatTooltipDate = (value) => {
        if (!value) return "";

        return new Date(value).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    const formatValue = (value, unit) => {
        if (value === null || value === undefined) {
            return "N/A";
        }

        return `${value} ${unit}`;
    };

    return (
        <section className="wq-panel wq-chart-panel">

            <div className="wq-panel-heading">
                <div>
                    <span className="wq-eyebrow">
                        ANALYTICS
                    </span>

                    <h2>Water Quality Trends</h2>

                    <p>
                        Historical changes in important water-quality parameters.
                    </p>
                </div>

                <div className="wq-heading-icon">
                    <svg
                        width="25"
                        height="25"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <path d="M3 3v18h18" />
                        <path d="m7 14 4-4 4 4 6-7" />
                    </svg>
                </div>
            </div>

            {loading ? (
                <div className="wq-state-message">
                    Loading chart data...
                </div>
            ) : error ? (
                <div className="wq-state-message wq-error">
                    {error}
                </div>
            ) : readings.length === 0 ? (
                <div className="wq-empty-state">
                    <h3>No trend data available</h3>
                    <p>
                        Add water-quality readings to visualize historical trends.
                    </p>
                </div>
            ) : (
                <>
                    <div className="wq-chart-legend">
                        <span>
                            <i className="wq-dot temperature-dot" />
                            Temperature (°C)
                        </span>

                        <span>
                            <i className="wq-dot ph-dot" />
                            pH
                        </span>

                        <span>
                            <i className="wq-dot oxygen-dot" />
                            Dissolved Oxygen (mg/L)
                        </span>
                    </div>

                    <div className="wq-chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={readings}
                                margin={{
                                    top: 15,
                                    right: 35,
                                    left: 0,
                                    bottom: 10
                                }}
                            >
                                <CartesianGrid
                                    stroke="#e9f0eb"
                                    strokeDasharray="4 4"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="recorded_at"
                                    tickFormatter={formatDate}
                                    tick={{
                                        fill: "#82948a",
                                        fontSize: 11
                                    }}
                                    axisLine={{ stroke: "#dce8df" }}
                                    tickLine={false}
                                    minTickGap={30}
                                />

                                <YAxis
                                    yAxisId="temperature"
                                    orientation="left"
                                    tick={{
                                        fill: "#e67e22",
                                        fontSize: 11
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={38}
                                    label={{
                                        value: "°C",
                                        angle: -90,
                                        position: "insideLeft",
                                        fill: "#e67e22"
                                    }}
                                />

                                <YAxis
                                    yAxisId="ph"
                                    orientation="right"
                                    tick={{
                                        fill: "#3498db",
                                        fontSize: 11
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={35}
                                />

                                <YAxis
                                    yAxisId="oxygen"
                                    orientation="right"
                                    hide={true}
                                    domain={["auto", "auto"]}
                                />

                                <Tooltip
                                    labelFormatter={formatTooltipDate}
                                    formatter={(value, name) => {
                                        if (name === "Temperature") {
                                            return formatValue(value, "°C");
                                        }

                                        if (name === "pH") {
                                            return formatValue(value, "pH");
                                        }

                                        return formatValue(value, "mg/L");
                                    }}
                                    contentStyle={{
                                        borderRadius: "10px",
                                        border: "1px solid #e3ece5",
                                        boxShadow: "0 5px 18px rgba(0,0,0,0.08)",
                                        fontSize: "12px"
                                    }}
                                />

                                <Legend
                                    verticalAlign="bottom"
                                    wrapperStyle={{
                                        display: "none"
                                    }}
                                />

                                <Line
                                    yAxisId="temperature"
                                    type="monotone"
                                    dataKey="temperature"
                                    name="Temperature"
                                    stroke="#e67e22"
                                    strokeWidth={2.5}
                                    dot={{ r: 3 }}
                                    activeDot={{ r: 6 }}
                                    connectNulls
                                />

                                <Line
                                    yAxisId="ph"
                                    type="monotone"
                                    dataKey="ph"
                                    name="pH"
                                    stroke="#3498db"
                                    strokeWidth={2.5}
                                    dot={{ r: 3 }}
                                    activeDot={{ r: 6 }}
                                    connectNulls
                                />

                                <Line
                                    yAxisId="oxygen"
                                    type="monotone"
                                    dataKey="dissolved_oxygen"
                                    name="Dissolved Oxygen"
                                    stroke="#16a085"
                                    strokeWidth={2.5}
                                    dot={{ r: 3 }}
                                    activeDot={{ r: 6 }}
                                    connectNulls
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="wq-chart-footer">
                        Showing {readings.length} historical readings
                    </div>
                </>
            )}
        </section>
    );
}

export default WaterQualityChart;
