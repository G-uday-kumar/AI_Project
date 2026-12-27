
def analyze_water_quality(data):

    alerts = []
    severity = "Normal"
    score_deduction = 0

    # Track available measurements
    measurements = {
        "temperature": data.temperature,
        "ph": data.ph,
        "dissolved_oxygen": data.dissolved_oxygen,
        "ammonia": data.ammonia,
        "turbidity": data.turbidity
    }

    total_measurements = len(measurements)

    available_measurements = [
        name for name, value in measurements.items()
        if value is not None
    ]

    missing_measurements = [
        name for name, value in measurements.items()
        if value is None
    ]

    measured_count = len(available_measurements)

    coverage_percent = round(
        (measured_count / total_measurements) * 100, 2
    )

    # Dissolved Oxygen
    if data.dissolved_oxygen is not None:

        if data.dissolved_oxygen < 3:
            alerts.append("Critical: Dissolved oxygen is very low")
            severity = "Critical"
            score_deduction += 30

        elif data.dissolved_oxygen < 5:
            alerts.append("Warning: Dissolved oxygen is low")

            if severity != "Critical":
                severity = "Warning"

            score_deduction += 15

    # pH
    if data.ph is not None:

        if data.ph < 6.5 or data.ph > 9:
            alerts.append("Warning: pH is outside the preferred range")

            if severity == "Normal":
                severity = "Warning"

            score_deduction += 10

    # Temperature
    if data.temperature is not None:

        if data.temperature < 20 or data.temperature > 32:
            alerts.append(
                "Warning: Temperature is outside the configured range"
            )

            if severity == "Normal":
                severity = "Warning"

            score_deduction += 10

    # Ammonia
    if data.ammonia is not None:

        if data.ammonia > 0.02:
            alerts.append("Warning: Ammonia level is elevated")

            if severity == "Normal":
                severity = "Warning"

            score_deduction += 10

    # Turbidity
    if data.turbidity is not None:

        if data.turbidity > 50:
            alerts.append("Warning: Turbidity is high")

            if severity == "Normal":
                severity = "Warning"

            score_deduction += 10

    if not alerts:
        alerts.append(
            "Water quality readings are within configured limits"
        )

    # Calculate score only when all measurements are available
    water_quality_score = None
    score_label = "Insufficient Data"

    if measured_count == total_measurements:

        water_quality_score = max(0, 100 - score_deduction)

        if water_quality_score >= 90:
            score_label = "Excellent"

        elif water_quality_score >= 75:
            score_label = "Good"

        elif water_quality_score >= 50:
            score_label = "Fair"

        else:
            score_label = "Poor"

    status = (
        "Attention Required"
        if severity != "Normal"
        else "Normal"
    )

    if measured_count < total_measurements and severity == "Normal":
        status = "Insufficient Data"

    return {
        "status": status,
        "severity": severity,
        "alerts": alerts,
        "water_quality_score": water_quality_score,
        "score_label": score_label,
        "data_completeness": {
            "measured": measured_count,
            "total": total_measurements,
            "coverage_percent": coverage_percent,
            "missing_measurements": missing_measurements
        }
    }
