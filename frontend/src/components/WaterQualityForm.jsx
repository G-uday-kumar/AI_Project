
import { useState } from "react";
import API from "../services/api";

function WaterQualityForm({ pondId, onSaved }) {
  const [form, setForm] = useState({
    temperature: "",
    ph: "",
    dissolved_oxygen: "",
    ammonia: "",
    turbidity: ""
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        pond_id: Number(pondId),
        temperature: form.temperature === "" ? null : Number(form.temperature),
        ph: form.ph === "" ? null : Number(form.ph),
        dissolved_oxygen: form.dissolved_oxygen === "" ? null : Number(form.dissolved_oxygen),
        ammonia: form.ammonia === "" ? null : Number(form.ammonia),
        turbidity: form.turbidity === "" ? null : Number(form.turbidity)
      };

      await API.post("/water-quality/", data);

      setMessage("Water quality reading saved successfully!");

      setForm({
        temperature: "",
        ph: "",
        dissolved_oxygen: "",
        ammonia: "",
        turbidity: ""
      });

      onSaved();
    } catch (error) {
      setMessage("Failed to save reading. Please try again.");
    }
  };

  return (
    <div className="analysis-card">
      <h2>Add Water Quality Reading</h2>

      <form onSubmit={handleSubmit}>
        {[
          ["temperature", "Temperature (°C)"],
          ["ph", "pH Level"],
          ["dissolved_oxygen", "Dissolved Oxygen (mg/L)"],
          ["ammonia", "Ammonia (mg/L)"],
          ["turbidity", "Turbidity (NTU)"]
        ].map(([name, label]) => (
          <div key={name} style={{ marginBottom: "15px" }}>
            <label>{label}</label>
            <input
              type="number"
              step="any"
              name={name}
              value={form[name]}
              onChange={handleChange}
              required
            />
          </div>
        ))}

        <button type="submit">Save Reading</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default WaterQualityForm;
