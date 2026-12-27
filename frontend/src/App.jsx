
import { useEffect, useState } from "react";
import "./App.css";
import PondForm from "./components/PondForm";
import PondManagement from "./components/PondManagement";
import WaterQualityChart from "./components/WaterQualityChart";
import WaterQualityForm from "./components/WaterQualityForm";
import WaterQualityHistory from "./components/WaterQualityHistory";
import API from "./services/api";

function App() {
  const [ponds, setPonds] = useState([]);
  const [selectedPond, setSelectedPond] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState("Dashboard");

  useEffect(() => {
    API.get("/ponds/")
      .then((response) => {
        setPonds(response.data);

        if (response.data.length > 0) {
          setSelectedPond(String(response.data[0].id));
        }
      })
      .catch(() => setError("Unable to load ponds. Check the backend."))
      .finally(() => setLoading(false));
  }, [refreshKey]);

useEffect(() => {
    if (!selectedPond) return;

    const loadDashboard = () => {
        API.get(`/ponds/${selectedPond}/dashboard`)
            .then((response) => {
                setDashboard(response.data);
                setError("");
            })
            .catch(() => {
                setDashboard(null);
                setError("Unable to load pond dashboard.");
            });
    };

    loadDashboard();

    const interval = setInterval(loadDashboard, 30000);

    return () => clearInterval(interval);
}, [selectedPond, refreshKey]);

  const reading = dashboard?.latest_reading;
  const analysis = dashboard?.analysis;

  const metrics = [
    { label: "Temperature", value: reading?.temperature, unit: "°C" },
    { label: "pH Level", value: reading?.ph, unit: "" },
    { label: "Dissolved Oxygen", value: reading?.dissolved_oxygen, unit: "mg/L" },
    { label: "Ammonia", value: reading?.ammonia, unit: "mg/L" },
    { label: "Turbidity", value: reading?.turbidity, unit: "NTU" },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>🌊 AquaGuard AI</h2>
        <p>Smart Aquaculture Monitoring</p>
        <nav>
          {["Dashboard", "Pond Management", "Water Quality", "Alerts & Analysis"].map((tab) => (
            <div
              key={tab}
              className={activeTab === tab ? "active" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </div>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <PondForm
  onSaved={() => setRefreshKey((prev) => prev + 1)}
/>
        {activeTab === "Pond Management" && (
            <PondManagement
                refreshKey={refreshKey}
                onUpdated={() => setRefreshKey((prev) => prev + 1)}
            />
        )}
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Monitor your pond water quality</p>
          </div>

          <select
            value={selectedPond}
            onChange={(e) => setSelectedPond(e.target.value)}
          >
            {ponds.map((pond) => (
              <option key={pond.id} value={pond.id}>
                {pond.pond_name}
              </option>
            ))}
          </select>
        </header>

        {loading && <p>Loading ponds...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && ponds.length === 0 && (
          <p>No ponds found. Create a pond using the backend API.</p>
        )}

        {activeTab === "Dashboard" && dashboard && (
        <>
            <section className="pond-info">
              <h2>{dashboard.pond.pond_name}</h2>
              <p>
                Location: {dashboard.pond.location || "Not specified"} |
                Species: {dashboard.pond.fish_species || "Not specified"}
              </p>
            </section>

            <h2 className="section-title">Water Quality Parameters</h2>

            <section className="metric-grid">
              {metrics.map((metric) => (
                <div className="metric-card" key={metric.label}>
                  <p>{metric.label}</p>
                  <h2>
                    {metric.value ?? "N/A"}
                    <small> {metric.unit}</small>
                  </h2>
                </div>
              ))}
            </section>

            
          </>
        )}
        {activeTab === "Alerts & Analysis" && (
        <section className="analysis-card">
              <h2>Water Quality Analysis</h2>

              <h3 className={
                analysis?.severity === "Critical"
                  ? "critical"
                  : analysis?.severity === "Warning"
                  ? "warning"
                  : "normal"
              }>
                {analysis?.severity || "No analysis available"}
              </h3>

              <p>
                Status: {analysis?.status || "Waiting for readings"}
              </p>

              {analysis?.alerts?.map((alert, index) => (
                <p key={index}>⚠️ {alert}</p>
              ))}

              {!analysis && <p>No water-quality readings available.</p>}
            </section>
            )}
        {activeTab === "Water Quality" && (
                <>
                    <WaterQualityForm
                        pondId={selectedPond}
                        onSaved={() => setRefreshKey((prev) => prev + 1)}
                    />

                    <WaterQualityChart
                        pondId={selectedPond}
                        refreshKey={refreshKey}
                    />

                    <WaterQualityHistory
                        pondId={selectedPond}
                        refreshKey={refreshKey}
                    />
                </>
            )}
      </main>
    </div>
  );
}

export default App;
