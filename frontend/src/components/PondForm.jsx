
import { useState } from "react";
import API from "../services/api";

function PondForm({ onSaved }) {
  const [form, setForm] = useState({
    pond_name: "",
    location: "",
    area: "",
    fish_species: ""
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
        pond_name: form.pond_name,
        location: form.location || null,
        area: form.area === "" ? null : Number(form.area),
        fish_species: form.fish_species || null
      };

      await API.post("/ponds/", data);

      setMessage("Pond registered successfully!");

      setForm({
        pond_name: "",
        location: "",
        area: "",
        fish_species: ""
      });

      onSaved();
    } catch (error) {
      setMessage("Unable to register pond. Please try again.");
    }
  };

  return (
    <div className="analysis-card">
      <h2>Register New Pond</h2>

      <form onSubmit={handleSubmit}>
        {[
          ["pond_name", "Pond Name"],
          ["location", "Location"],
          ["area", "Pond Area"],
          ["fish_species", "Fish Species"]
        ].map(([name, label]) => (
          <div key={name} style={{ marginBottom: "15px" }}>
            <label>{label}</label>
            <input
              type={name === "area" ? "number" : "text"}
              step={name === "area" ? "any" : undefined}
              name={name}
              value={form[name]}
              onChange={handleChange}
              required={name === "pond_name"}
            />
          </div>
        ))}

        <button type="submit">Register Pond</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default PondForm;
