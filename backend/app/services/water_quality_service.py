
def analyze_water_quality(data):

    alerts = []
    severity = "Normal"

    # Dissolved Oxygen
    if data.dissolved_oxygen is not None:
        if data.dissolved_oxygen < 3:
            alerts.append("Critical: Dissolved oxygen is very low")
            severity = "Critical"
        elif data.dissolved_oxygen < 5:
            alerts.append("Warning: Dissolved oxygen is low")
            if severity != "Critical":
                severity = "Warning"

    # pH
    if data.ph is not None:
        if data.ph < 6.5 or data.ph > 9:
            alerts.append("Warning: pH is outside the preferred range")
            if severity == "Normal":
                severity = "Warning"

    # Temperature
    if data.temperature is not None:
        if data.temperature < 20 or data.temperature > 32:
            alerts.append("Warning: Temperature is outside the configured range")
            if severity == "Normal":
                severity = "Warning"

    # Ammonia
    if data.ammonia is not None:
        if data.ammonia > 0.02:
            alerts.append("Warning: Ammonia level is elevated")
            if severity == "Normal":
                severity = "Warning"

    # Turbidity
    if data.turbidity is not None:
        if data.turbidity > 50:
            alerts.append("Warning: Turbidity is high")
            if severity == "Normal":
                severity = "Warning"

    if not alerts:
        alerts.append("Water quality readings are within configured limits")

    return {
        "status": "Attention Required" if severity != "Normal" else "Normal",
        "severity": severity,
        "alerts": alerts
    }
