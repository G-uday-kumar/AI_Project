import {
    Fish,
    MapPin,
    Pencil,
    Ruler,
    Save,
    Trash2,
    Waves,
    X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import API from "../services/api";
import "./PondManagement.css";

function PondManagement({ refreshKey, onUpdated }) {
    const [ponds, setPonds] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        pond_name: "",
        location: "",
        area: "",
        fish_species: "",
    });

    const loadPonds = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/ponds/");
            setPonds(response.data);
        } catch (error) {
            console.error("Unable to load ponds:", error);
            setError("Unable to load ponds. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPonds();
    }, [refreshKey, loadPonds]);

    const handleEdit = (pond) => {
        setEditingId(pond.id);

        setFormData({
            pond_name: pond.pond_name || "",
            location: pond.location || "",
            area: pond.area ?? "",
            fish_species: pond.fish_species || "",
        });
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            await API.patch(`/ponds/${editingId}`, {
                ...formData,
                area:
                    formData.area === ""
                        ? null
                        : Number(formData.area),
            });

            alert("Pond updated successfully!");

            setEditingId(null);
            await loadPonds();
            onUpdated?.();
        } catch (error) {
            alert(
                error.response?.data?.detail ||
                "Unable to update pond."
            );
        }
    };

    const handleDelete = async (pondId) => {
        if (!window.confirm("Are you sure you want to delete this pond?")) {
            return;
        }

        try {
            await API.delete(`/ponds/${pondId}`);

            alert("Pond deleted successfully!");

            await loadPonds();
            onUpdated?.();
        } catch (error) {
            alert(
                error.response?.data?.detail ||
                "Unable to delete pond."
            );
        }
    };

    const displayValue = (value) => {
        if (
            value === null ||
            value === undefined ||
            String(value).trim() === "" ||
            String(value).trim().toLowerCase() === "string"
        ) {
            return "Not provided";
        }

        return value;
    };

    const totalSpecies = new Set(
        ponds
            .map((pond) => pond.fish_species?.trim().toLowerCase())
            .filter(
                (species) =>
                    species &&
                    species !== "string"
            )
    ).size;

    return (
        <div className="pond-page">

            {/* Header */}
            <div className="pond-header">
                <div>
                    <span className="pond-subtitle">
                        AQUAGUARD AI / MANAGEMENT
                    </span>

                    <h2>Pond Management</h2>

                    <p>
                        Manage your aquaculture ponds and
                        monitor pond information.
                    </p>
                </div>

                <div className="pond-header-icon">
                    <Waves size={32} />
                </div>
            </div>

            {/* Statistics */}
            <div className="pond-stats">

                <div className="pond-stat-card">
                    <div className="pond-stat-icon">
                        <Waves size={23} />
                    </div>

                    <div>
                        <h3>{ponds.length}</h3>
                        <p>Total Ponds</p>
                    </div>
                </div>

                <div className="pond-stat-card">
                    <div className="pond-stat-icon">
                        <Fish size={23} />
                    </div>

                    <div>
                        <h3>{totalSpecies}</h3>
                        <p>Fish Species</p>
                    </div>
                </div>

            </div>

            {/* Pond List */}
            <div className="pond-list-section">

                <div className="pond-list-header">
                    <div>
                        <h3>Your Ponds</h3>
                        <p>Registered pond information</p>
                    </div>

                    <span className="pond-count">
                        {ponds.length} Ponds
                    </span>
                </div>

                {loading ? (
                    <div className="pond-message">
                        Loading pond information...
                    </div>
                ) : error ? (
                    <div className="pond-message pond-error">
                        {error}
                        <button onClick={loadPonds}>
                            Retry
                        </button>
                    </div>
                ) : ponds.length === 0 ? (
                    <div className="pond-empty">
                        <Waves size={42} />
                        <h3>No ponds registered</h3>
                        <p>
                            Register your first pond to get started.
                        </p>
                    </div>
                ) : (

                    <div className="pond-grid">

                        {ponds.map((pond) => (
                            <div
                                key={pond.id}
                                className="pond-card"
                            >

                                {editingId === pond.id ? (

                                    /* Edit Form */
                                    <form
                                        className="pond-edit-form"
                                        onSubmit={handleUpdate}
                                    >
                                        <h3>Edit Pond</h3>

                                        <label>Pond Name</label>
                                        <input
                                            name="pond_name"
                                            value={formData.pond_name}
                                            onChange={handleChange}
                                            placeholder="Pond name"
                                            required
                                        />

                                        <label>Location</label>
                                        <input
                                            name="location"
                                            value={formData.location}
                                            onChange={handleChange}
                                            placeholder="Location"
                                        />

                                        <label>Area</label>
                                        <input
                                            name="area"
                                            type="number"
                                            step="any"
                                            value={formData.area}
                                            onChange={handleChange}
                                            placeholder="Area"
                                        />

                                        <label>Fish Species</label>
                                        <input
                                            name="fish_species"
                                            value={formData.fish_species}
                                            onChange={handleChange}
                                            placeholder="Fish species"
                                        />

                                        <div className="pond-actions">
                                            <button
                                                type="submit"
                                                className="pond-save-btn"
                                            >
                                                <Save size={16} />
                                                Save
                                            </button>

                                            <button
                                                type="button"
                                                className="pond-cancel-btn"
                                                onClick={() =>
                                                    setEditingId(null)
                                                }
                                            >
                                                <X size={16} />
                                                Cancel
                                            </button>
                                        </div>
                                    </form>

                                ) : (

                                    /* Pond Information */
                                    <>
                                        <div className="pond-card-top">
                                            <div className="pond-card-icon">
                                                <Waves size={24} />
                                            </div>

                                            <span className="pond-id">
                                                POND #{pond.id}
                                            </span>
                                        </div>

                                        <h3 className="pond-name">
                                            {displayValue(pond.pond_name)}
                                        </h3>

                                        <div className="pond-details">

                                            <div>
                                                <MapPin size={17} />
                                                <span>
                                                    {displayValue(pond.location)}
                                                </span>
                                            </div>

                                            <div>
                                                <Fish size={17} />
                                                <span>
                                                    {displayValue(pond.fish_species)}
                                                </span>
                                            </div>

                                            <div>
                                                <Ruler size={17} />
                                                <span>
                                                    Area: {displayValue(pond.area)}
                                                </span>
                                            </div>

                                        </div>

                                        <div className="pond-actions">

                                            <button
                                                className="pond-edit-btn"
                                                onClick={() => handleEdit(pond)}
                                            >
                                                <Pencil size={16} />
                                                Edit
                                            </button>

                                            <button
                                                className="pond-delete-btn"
                                                onClick={() =>
                                                    handleDelete(pond.id)
                                                }
                                            >
                                                <Trash2 size={16} />
                                                Delete
                                            </button>

                                        </div>
                                    </>
                                )}

                            </div>
                        ))}

                    </div>
                )}

            </div>
        </div>
    );
}

export default PondManagement;