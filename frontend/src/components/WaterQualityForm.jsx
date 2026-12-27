
import {
    Activity,
    Droplets,
    FlaskConical,
    Save,
    Thermometer,
    Waves
} from "lucide-react";

import { useState } from "react";
import API from "../services/api";
import "./WaterQuality.css";

function WaterQualityForm({ pondId, onSaved }) {
    const [form, setForm] = useState({
        temperature: "",
        ph: "",
        dissolved_oxygen: "",
        ammonia: "",
        turbidity: ""
    });

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    const fields = [
        {
            name: "temperature",
            label: "Temperature",
            unit: "°C",
            icon: Thermometer,
            placeholder: "e.g. 28.5",
            min: -5,
            max: 60
        },
        {
            name: "ph",
            label: "pH Level",
            unit: "pH",
            icon: Activity,
            placeholder: "e.g. 7.5",
            min: 0,
            max: 14
        },
        {
            name: "dissolved_oxygen",
            label: "Dissolved Oxygen",
            unit: "mg/L",
            icon: Droplets,
            placeholder: "e.g. 6.5",
            min: 0,
            max: 30
        },
        {
            name: "ammonia",
            label: "Ammonia",
            unit: "mg/L",
            icon: FlaskConical,
            placeholder: "e.g. 0.02",
            min: 0
        },
        {
            name: "turbidity",
            label: "Turbidity",
            unit: "NTU",
            icon: Waves,
            placeholder: "e.g. 15",
            min: 0
        }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: ""
        }));

        setMessage("");
    };

    const validateForm = () => {
        const newErrors = {};

        fields.forEach((field) => {
            const value = form[field.name];

            if (value.trim() === "") {
                newErrors[field.name] = "This field is required.";
                return;
            }

            const number = Number(value);

            if (!Number.isFinite(number)) {
                newErrors[field.name] = "Enter a valid number.";
                return;
            }

            if (number < field.min) {
                newErrors[field.name] =
                    `Minimum allowed value is ${field.min}.`;
            }

            if (
                field.max !== undefined &&
                number > field.max
            ) {
                newErrors[field.name] =
                    `Maximum allowed value is ${field.max}.`;
            }
        });

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!pondId) {
            setMessage("Please select a pond first.");
            return;
        }

        if (!validateForm()) {
            setMessage("Please correct the highlighted fields.");
            return;
        }

        try {
            setSaving(true);
            setMessage("");

            const data = {
                pond_id: Number(pondId),
                temperature: Number(form.temperature),
                ph: Number(form.ph),
                dissolved_oxygen: Number(form.dissolved_oxygen),
                ammonia: Number(form.ammonia),
                turbidity: Number(form.turbidity)
            };

            await API.post("/water-quality/", data);

            setMessage("Reading saved successfully!");

            setForm({
                temperature: "",
                ph: "",
                dissolved_oxygen: "",
                ammonia: "",
                turbidity: ""
            });

            setErrors({});

            onSaved?.();

        } catch (error) {
            const detail = error.response?.data?.detail;

            setMessage(
                Array.isArray(detail)
                    ? detail.map((item) => item.msg).join(", ")
                    : detail || "Failed to save reading. Please try again."
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="wq-panel wq-form-panel">
            <div className="wq-panel-heading">
                <div>
                    <span className="wq-eyebrow">DATA COLLECTION</span>
                    <h2>Add Water Quality Reading</h2>
                    <p>Record the latest pond water measurements.</p>
                </div>

                <div className="wq-heading-icon">
                    <Droplets size={25} />
                </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                <div className="wq-form-grid">
                    {fields.map((field) => {
                        const Icon = field.icon;

                        return (
                            <div className="wq-field" key={field.name}>
                                <label htmlFor={field.name}>
                                    <Icon size={17} />
                                    {field.label}
                                </label>

                                <div className="wq-input-wrapper">
                                    <input
                                        id={field.name}
                                        type="number"
                                        step="any"
                                        min={field.min}
                                        max={field.max}
                                        name={field.name}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                        placeholder={field.placeholder}
                                        required
                                        aria-invalid={Boolean(errors[field.name])}
                                    />

                                    <span>{field.unit}</span>
                                </div>

                                {errors[field.name] && (
                                    <small className="wq-field-error">
                                        {errors[field.name]}
                                    </small>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="wq-form-footer">
                    <button
                        type="submit"
                        className="wq-save-button"
                        disabled={saving}
                    >
                        <Save size={17} />
                        {saving ? "Saving..." : "Save Reading"}
                    </button>

                    {message && (
                        <p className={`wq-form-message ${
                            message.includes("successfully")
                                ? "success"
                                : "error"
                        }`}>
                            {message}
                        </p>
                    )}
                </div>
            </form>
        </section>
    );
}

export default WaterQualityForm;
