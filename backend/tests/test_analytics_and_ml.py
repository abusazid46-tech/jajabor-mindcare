from app.ml.anomaly_detection import AnomalyDetector
from app.ml.trend_forecasting import TrendForecaster

def test_zscore_anomaly_detection():
    # Regular baseline with an anomalous surge at the end
    baseline_series = [50.0, 52.0, 48.0, 51.0, 49.0, 53.0, 110.0]
    res = AnomalyDetector.detect_zscore_anomalies(baseline_series, threshold=2.0)
    assert len(res) == 1
    assert res[0]["is_anomaly"] is True
    assert res[0]["z_score"] > 2.0
    assert res[0]["pct_change"] > 80.0

def test_explainable_alert_generation():
    alert = AnomalyDetector.generate_explainable_alert(
        district="Kamrup Metro",
        block="Dispur",
        metric_name="Programme Service Request Volume",
        observed=142.0,
        baseline=95.0,
        pct_change=49.5,
        score=2.65,
        model_name="Z-Score Detector"
    )
    assert alert["severity"] in ["High", "Critical"]
    assert "Dispur" in alert["explanation"]
    assert "counsellor" in alert["suggested_action"].lower() or "camp" in alert["suggested_action"].lower()

def test_trend_forecasting():
    history = [40, 45, 52, 58, 65, 73]
    fc = TrendForecaster.forecast_demand(history, periods_ahead=3)
    assert len(fc["forecast"]) == 3
    assert fc["trend_direction"] == "Upward"
    assert fc["trend_slope"] > 0

