
import "./WaterQualityGuide.css";

function WaterQualityGuide() {
    const parameters = [
        {
            name: "Temperature",
            unit: "°C",
            good: "25 – 30",
            warning: "20 – 24 or 31 – 32",
            bad: "Below 20 or above 32",
            note: "Temperature affects fish growth, metabolism and oxygen availability."
        },
        {
            name: "pH Level",
            unit: "",
            good: "6.5 – 8.5",
            warning: "6.0 – 6.4 or 8.6 – 9.0",
            bad: "Below 6.0 or above 9.0",
            note: "Sudden pH changes can stress fish."
        },
        {
            name: "Dissolved Oxygen",
            unit: "mg/L",
            good: "5 or above",
            warning: "3 – 4.9",
            bad: "Below 3",
            note: "Low dissolved oxygen can cause fish stress and mortality."
        },
        {
            name: "Ammonia (NH₃)",
            unit: "mg/L",
            good: "Below 0.02",
            warning: "0.02 – 0.05",
            bad: "Above 0.05",
            note: "Unionized ammonia is toxic to fish. Toxicity depends on pH and temperature."
        },
        {
            name: "Turbidity",
            unit: "NTU",
            good: "Depends on pond conditions",
            warning: "Increasing or unusually high turbidity",
            bad: "Above 50 (project screening threshold)",
            note: "Very high turbidity may reduce light penetration and affect pond productivity."
        }
    ];

    return (
        <div className="water-guide">
            <div className="guide-heading">
                <h2>💧 Water Quality Guide</h2>
                <p>Reference ranges for monitoring freshwater fish ponds.</p>
            </div>

            <div className="guide-legend">
                <span className="good-dot">● Good</span>
                <span className="warning-dot">● Warning</span>
                <span className="bad-dot">● Bad</span>
            </div>

            <div className="guide-grid">
                {parameters.map((item, index) => (
                    <div className="guide-card" key={index}>
                        <h3>{item.name}</h3>
                        <div className="guide-range good">
                            <strong>Good</strong>
                            <span>{item.good} {item.unit}</span>
                        </div>
                        <div className="guide-range warning">
                            <strong>Warning</strong>
                            <span>{item.warning}</span>
                        </div>
                        <div className="guide-range bad">
                            <strong>Bad</strong>
                            <span>{item.bad}</span>
                        </div>
                        <p>{item.note}</p>
                    </div>
                ))}
            </div>

            <div className="guide-note">
                <strong>Important:</strong> These are preliminary screening
                references, not universal safety limits. Actual suitable ranges
                depend on fish species, life stage and pond conditions.
                Ammonia values refer to unionized NH₃, not total ammonia (TAN).
            </div>
        </div>
    );
}

export default WaterQualityGuide;
