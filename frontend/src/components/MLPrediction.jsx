
import { useState } from "react";
import API from "../services/api";
import "./MLPrediction.css";

function MLPrediction() {
    const [doValue, setDoValue] = useState("");
    const [ph, setPh] = useState("");
    const [temperature, setTemperature] = useState("");

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handlePredict = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setResults(null);

        try {
            const response = await API.post("/ml/predict-advanced", {
                do: Number(doValue),
                ph: Number(ph),
                temperature: Number(temperature),
            });

            setResults(response.data);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.detail ||
                "Unable to generate prediction. Check the backend."
            );
        } finally {
            setLoading(false);
        }
    };

    const getStatusClass = (status) =>
        status === "Anomaly" ? "anomaly" : "normal";

    const ModelCard = ({ name, prediction, probability, score }) => (
        <div className="model-card">
            <h4>{name}</h4>

            <span className={`model-status ${getStatusClass(prediction)}`}>
                {prediction}
            </span>

            {probability !== undefined && (
                <p>
                    Anomaly probability:
                    <strong> {(probability * 100).toFixed(2)}%</strong>
                </p>
            )}

            {score !== undefined && (
                <p>
                    Anomaly score:
                    <strong> {score}</strong>
                </p>
            )}
        </div>
    );

    return (
        <div className="ml-prediction">
            <h2>AI Water Quality Analysis</h2>

            <p>
                Analyze pond water-quality readings using three
                machine learning algorithms.
            </p>

            <form onSubmit={handlePredict}>
                <label>Dissolved Oxygen (mg/L)</label>
                <input
                    type="number"
                    step="any"
                    value={doValue}
                    onChange={(e) => setDoValue(e.target.value)}
                    required
                />

                <label>pH</label>
                <input
                    type="number"
                    step="any"
                    value={ph}
                    onChange={(e) => setPh(e.target.value)}
                    required
                />

                <label>Temperature (°C)</label>
                <input
                    type="number"
                    step="any"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Analyzing..." : "Analyze Water Quality"}
                </button>
            </form>

            {error && <p className="error">{error}</p>}

            {results && (
                <div className="prediction-result">
                    <h3>Machine Learning Results</h3>

                    <div className="model-grid">
                        <ModelCard
                            name="Isolation Forest"
                            prediction={results.isolation_forest.prediction}
                            score={results.isolation_forest.anomaly_score}
                        />

                        <ModelCard
                            name="Random Forest"
                            prediction={results.random_forest.prediction}
                            probability={results.random_forest.anomaly_probability}
                        />

                        <ModelCard
                            name="XGBoost"
                            prediction={results.xgboost.prediction}
                            probability={results.xgboost.anomaly_probability}
                        />
                    </div>

                    <div className="voting-breakdown">
                        <h3>Model Voting Breakdown</h3>

                        <div className="vote-counts">
                            <div>
                                <strong>{results.anomaly_votes}</strong>
                                <span>Anomaly votes</span>
                            </div>

                            <div>
                                <strong>{results.normal_votes}</strong>
                                <span>Normal votes</span>
                            </div>
                        </div>

                        <p>
                            {results.anomaly_votes} out of {results.total_models}
                            {" "}models voted Anomaly.
                        </p>
                    </div>

                    <div className={`combined-result ${getStatusClass(results.combined_prediction)}`}>
                        <h3>Final Combined Prediction</h3>
                        <strong>{results.combined_prediction}</strong>
                    </div>

                    <small>
                        Experimental decision-support output. Random Forest
                        and XGBoost learn from Isolation Forest-generated
                        labels. Majority voting is not independently
                        validated pond-safety assessment.
                    </small>
                </div>
            )}
        </div>
    );
}

export default MLPrediction;
