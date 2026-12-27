
import { useEffect, useState } from "react";
import API from "../services/api";

function PondManagement({ refreshKey, onUpdated }) {
    const [ponds, setPonds] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        pond_name: "",
        location: "",
        area: "",
        fish_species: "",
    });

    const loadPonds = async () => {
        try {
            const response = await API.get("/ponds/");
            setPonds(response.data);
        } catch (error) {
            console.error("Unable to load ponds:", error);
        }
    };

    useEffect(() => {
        loadPonds();
    }, [refreshKey]);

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
                area: formData.area === "" ? null : Number(formData.area),
            });

            alert("Pond updated successfully!");
            setEditingId(null);
            loadPonds();
            onUpdated?.();
        } catch (error) {
            alert(error.response?.data?.detail || "Unable to update pond.");
        }
    };

    const handleDelete = async (pondId) => {
        if (!window.confirm("Are you sure you want to delete this pond?")) {
            return;
        }

        try {
            await API.delete(`/ponds/${pondId}`);
            alert("Pond deleted successfully!");
            loadPonds();
            onUpdated?.();
        } catch (error) {
            alert(error.response?.data?.detail || "Unable to delete pond.");
        }
    };

    return (
        <div className="analysis-card">
            <h2>Pond Management</h2>

            {ponds.map((pond) => (
                <div key={pond.id} className="pond-management-item">
                    {editingId === pond.id ? (
                        <form onSubmit={handleUpdate}>
                            <input
                                name="pond_name"
                                value={formData.pond_name}
                                onChange={handleChange}
                                placeholder="Pond name"
                                required
                            />
                            <input
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="Location"
                            />
                            <input
                                name="area"
                                type="number"
                                step="any"
                                value={formData.area}
                                onChange={handleChange}
                                placeholder="Area"
                            />
                            <input
                                name="fish_species"
                                value={formData.fish_species}
                                onChange={handleChange}
                                placeholder="Fish species"
                            />

                            <button type="submit">Save Changes</button>
                            <button
                                type="button"
                                onClick={() => setEditingId(null)}
                            >
                                Cancel
                            </button>
                        </form>
                    ) : (
                        <div>
                            <h3>{pond.pond_name}</h3>
                            <p>Location: {pond.location || "Not provided"}</p>
                            <p>Fish: {pond.fish_species || "Not provided"}</p>

                            <button onClick={() => handleEdit(pond)}>
                                Edit
                            </button>

                            <button onClick={() => handleDelete(pond.id)}>
                                Delete
                            </button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

export default PondManagement;
