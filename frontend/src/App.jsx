
import { useEffect, useState } from "react";
import "./App.css";

import MLPrediction from "./components/MLPrediction";
import PondForm from "./components/PondForm";
import PondManagement from "./components/PondManagement";
import WaterQualityChart from "./components/WaterQualityChart";
import WaterQualityForm from "./components/WaterQualityForm";
import WaterQualityGuide from "./components/WaterQualityGuide";
import WaterQualityHistory from "./components/WaterQualityHistory";
import API from "./services/api";

function App() {
  const [ponds, setPonds] = useState([]);
  const [selectedPond, setSelectedPond] = useState("");
  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [showPondForm, setShowPondForm] = useState(false);

  const [aiResults, setAiResults] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // Load ponds while preserving the current selection
  useEffect(() => {
    let cancelled = false;

    const loadPonds = async () => {
      try {
        const response = await API.get("/ponds/");

        if (cancelled) return;

        const pondList = response.data;
        setPonds(pondList);

        setSelectedPond((current) => {
          const stillExists = pondList.some(
            (pond) => String(pond.id) === String(current)
          );

          if (stillExists) return current;

          return pondList.length > 0
            ? String(pondList[0].id)
            : "";
        });

        setError("");
      } catch (err) {
        if (!cancelled) {
          setError("Unable to load ponds. Check the backend.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPonds();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  // Load selected pond dashboard
  useEffect(() => {
    if (!selectedPond) {
      setDashboard(null);
      setAiResults(null);
      return;
    }

    let cancelled = false;

    const loadDashboard = async () => {
      try {
        setDashboardLoading(true);

        const response = await API.get(
          `/ponds/${selectedPond}/dashboard`
        );

        if (cancelled) return;

        setDashboard(response.data);
        setError("");
      } catch (err) {
        if (!cancelled) {
          setDashboard(null);
          setAiResults(null);
          setError("Unable to load pond dashboard.");
        }
      } finally {
        if (!cancelled) setDashboardLoading(false);
      }
    };

    loadDashboard();

    const interval = setInterval(loadDashboard, 30000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [selectedPond, refreshKey]);

  // Latest water-quality reading
  const reading = dashboard?.latest_reading;
  const analysis = dashboard?.analysis;
  const aiPrediction = dashboard?.ai_prediction;

  // Automatically run all three ML models on latest reading
  useEffect(() => {
    if (
      !selectedPond ||
      !reading ||
      reading.dissolved_oxygen == null ||
      reading.ph == null ||
      reading.temperature == null
    ) {
      setAiResults(null);
      setAiError("");
      return;
    }

    let cancelled = false;

    const runAIAnalysis = async () => {
      try {
        setAiLoading(true);
        setAiError("");

        const response = await API.post("/ml/predict-advanced", {
          do: Number(reading.dissolved_oxygen),
          ph: Number(reading.ph),
          temperature: Number(reading.temperature),
        });

        if (!cancelled) {
          setAiResults(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setAiResults(null);
          setAiError(
            "Unable to generate automatic AI predictions."
          );
        }
      } finally {
        if (!cancelled) setAiLoading(false);
      }
    };

    runAIAnalysis();

    return () => {
      cancelled = true;
    };
  }, [
    selectedPond,
    reading?.dissolved_oxygen,
    reading?.ph,
    reading?.temperature,
    refreshKey,
  ]);

  // Water-quality metrics
  const metrics = [
    {
      label: "Temperature",
      value: reading?.temperature,
      unit: "°C",
    },
    {
      label: "pH Level",
      value: reading?.ph,
      unit: "",
    },
    {
      label: "Dissolved Oxygen",
      value: reading?.dissolved_oxygen,
      unit: "mg/L",
    },
    {
      label: "Ammonia",
      value: reading?.ammonia,
      unit: "mg/L",
    },
    {
      label: "Turbidity",
      value: reading?.turbidity,
      unit: "NTU",
    },
  ];

  const getScoreColor = (score) => {
    if (score >= 90) return "#16a34a";
    if (score >= 75) return "#65a30d";
    if (score >= 50) return "#d97706";
    return "#dc2626";
  };

  const getStatusClass = (status) =>
    status === "Anomaly" ? "warning" : "normal";

  const refreshData = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const renderAIResults = () => {
    if (aiLoading) {
      return <p>Analyzing latest pond readings with AI...</p>;
    }

    if (aiError) {
      return <p className="error">{aiError}</p>;
    }

    if (!aiResults) {
      return (
        <p>
          Enter complete DO, pH and temperature readings to
          generate AI predictions.
        </p>
      );
    }

    return (
      <>
        <div className="model-grid">
          <div className="model-card">
            <h4>Isolation Forest</h4>
            <h3 className={getStatusClass(
              aiResults.isolation_forest.prediction
            )}>
              {aiResults.isolation_forest.prediction}
            </h3>
            <p>
              Anomaly Score:{" "}
              {aiResults.isolation_forest.anomaly_score}
            </p>
          </div>

          <div className="model-card">
            <h4>Random Forest</h4>
            <h3 className={getStatusClass(
              aiResults.random_forest.prediction
            )}>
              {aiResults.random_forest.prediction}
            </h3>
            <p>
              Anomaly Probability:{" "}
              {(aiResults.random_forest.anomaly_probability * 100).toFixed(2)}%
            </p>
          </div>

          <div className="model-card">
            <h4>XGBoost</h4>
            <h3 className={getStatusClass(
              aiResults.xgboost.prediction
            )}>
              {aiResults.xgboost.prediction}
            </h3>
            <p>
              Anomaly Probability:{" "}
              {(aiResults.xgboost.anomaly_probability * 100).toFixed(2)}%
            </p>
          </div>
        </div>

        <div className={`combined-result ${
          getStatusClass(aiResults.combined_prediction)
        }`}>
          <h3>Combined AI Prediction</h3>

          <h2>{aiResults.combined_prediction}</h2>

          <p>
            {aiResults.anomaly_votes} of {aiResults.total_models}
            {" "}models voted Anomaly.
          </p>

          <p>
            Normal votes: {aiResults.normal_votes}
          </p>
        </div>

        <small>
          Experimental AI output. Random Forest and XGBoost
          learn from Isolation Forest-generated labels.
          Predictions are not independently validated
          measurements of pond safety.
        </small>
      </>
    );
  };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>🌊 AquaGuard AI</h2>
        <p>Smart Aquaculture Monitoring</p>

        <nav>
          {[
            "Dashboard",
            "Pond Management",
            "Water Quality",
            "Alerts & Analysis",
            "Water Quality Guide",
            "AI Anomaly Detection",
          ].map((tab) => (
            <div
              key={tab}
              className={activeTab === tab ? "active" : ""}
              onClick={() => {
                setActiveTab(tab);
                setShowPondForm(false);
              }}
            >
              {tab}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        <h1>Welcome to Your AquaGuard AI</h1>

        {/* Common Header */}
        <header className="topbar">
          <div>
            <h1>{activeTab}</h1>
            <p>
              {activeTab === "Dashboard"
                ? "Monitor your pond water quality"
                : "AquaGuard AI pond management system"}
            </p>
          </div>

          {ponds.length > 0 && (
            <select
              value={selectedPond}
              onChange={(e) =>
                setSelectedPond(e.target.value)
              }
            >
              {ponds.map((pond) => (
                <option
                  key={pond.id}
                  value={pond.id}
                >
                  {pond.pond_name}
                </option>
              ))}
            </select>
          )}
        </header>

        {/* Register Pond */}
        <button
          className="register-pond-btn"
          onClick={() => setShowPondForm((prev) => !prev)}
        >
          {showPondForm
            ? "Close Form ✕"
            : "+ Register New Pond"}
        </button>

        {showPondForm && (
          <PondForm
            onSaved={() => {
              setShowPondForm(false);
              refreshData();
            }}
          />
        )}

        <hr />

        {loading && <p>Loading ponds...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && ponds.length === 0 && (
          <p>
            No ponds found. Register your first pond to begin.
          </p>
        )}

        {/* Dashboard */}
        {activeTab === "Dashboard" && (
          <>
            {dashboardLoading && !dashboard && (
              <p>Loading dashboard...</p>
            )}

            {dashboard && (
              <>
                <section className="pond-info">
                  <h2>{dashboard.pond.pond_name}</h2>

                  <p>
                    Location:{" "}
                    {dashboard.pond.location || "Not specified"}
                    {" | "}
                    Species:{" "}
                    {dashboard.pond.fish_species || "Not specified"}
                  </p>
                </section>

                <h2 className="section-title">
                  Water Quality Parameters
                </h2>

                <div className="metrics-grid">
                  {metrics.map((metric) => (
                    <div
                      className="metric-card"
                      key={metric.label}
                    >
                      <h3>{metric.label}</h3>
                      <p>
                        {metric.value !== null &&
                        metric.value !== undefined
                          ? `${metric.value} ${metric.unit}`
                          : "Not available"}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Health Score */}
                <section className="analysis-card health-score-card">
                  <h2>Overall Pond Health Score</h2>

                  {analysis?.water_quality_score != null ? (
                    <>
                      <div className="health-score-value">
                        <span>{analysis.water_quality_score}</span>
                        <span>/100</span>
                      </div>

                      <h3 className="health-score-label">
                        {analysis.score_label}
                      </h3>

                      <div className="health-progress-track">
                        <div
                          className="health-progress-fill"
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min(
                                100,
                                analysis.water_quality_score
                              )
                            )}%`,
                            backgroundColor: getScoreColor(
                              analysis.water_quality_score
                            ),
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <p>
                      Insufficient measurements to calculate
                      the health score.
                    </p>
                  )}

                  {analysis?.data_completeness && (
                    <div className="data-completeness">
                      <h3>Measurement Completeness</h3>

                      <p>
                        {analysis.data_completeness.measured}/
                        {analysis.data_completeness.total}
                        {" "}measurements available
                      </p>

                      <p>
                        Coverage:{" "}
                        {analysis.data_completeness.coverage_percent}%
                      </p>

                      {analysis.data_completeness
                        .missing_measurements?.length > 0 && (
                        <p>
                          Missing:{" "}
                          {analysis.data_completeness
                            .missing_measurements.join(", ")}
                        </p>
                      )}
                    </div>
                  )}

                  <small>
                    Experimental rule-based score based on
                    configured thresholds. Not a scientifically
                    validated pond-health rating.
                  </small>
                </section>

                {/* Three-model AI analysis */}
                <section className="analysis-card ai-analysis-card">
                  <h2>AI Pond Intelligence</h2>
                  <p>
                    Automatic analysis of the latest pond readings.
                  </p>

                  {renderAIResults()}
                </section>
              </>
            )}

            {!dashboard && !loading && ponds.length > 0 && (
              <p>No dashboard data available for this pond.</p>
            )}
          </>
        )}

        {/* Pond Management */}
        {activeTab === "Pond Management" && (
          <PondManagement
            refreshKey={refreshKey}
            onUpdated={refreshData}
          />
        )}

        {/* Water Quality */}
        {activeTab === "Water Quality" && (
          <>
            {selectedPond ? (
              <>
                <WaterQualityForm
                  pondId={selectedPond}
                  onSaved={refreshData}
                />

                <WaterQualityChart
                  pondId={selectedPond}
                  refreshKey={refreshKey}
                />

                <br />

                <WaterQualityHistory
                  pondId={selectedPond}
                  refreshKey={refreshKey}
                />
              </>
            ) : (
              <p>Register or select a pond first.</p>
            )}
          </>
        )}

        {/* Alerts and Analysis */}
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
              Status:{" "}
              {analysis?.status || "Waiting for readings"}
            </p>

            {analysis?.alerts?.length > 0 ? (
              analysis.alerts.map((alert, index) => (
                <p key={index}>⚠️ {alert}</p>
              ))
            ) : (
              <p>No active alerts available.</p>
            )}
          </section>
        )}

        {/* Water Quality Guide */}
        {activeTab === "Water Quality Guide" && (
          <WaterQualityGuide />
        )}

        {/* Manual ML Testing */}
        {activeTab === "AI Anomaly Detection" && (
          <MLPrediction />
        )}

      </main>
    </div>
  );
}

export default App;
