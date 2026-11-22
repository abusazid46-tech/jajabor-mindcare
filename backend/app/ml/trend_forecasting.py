import numpy as np
from typing import List, Dict, Any

try:
    from sklearn.linear_model import LinearRegression
except ImportError:
    LinearRegression = None

class TrendForecaster:
    """
    Forecasting and seasonal trend detection for mental-health service requests.
    Enables proactive administrative staffing and outreach planning without guessing clinical outcomes.
    """

    @staticmethod
    def forecast_demand(
        history: List[int],
        periods_ahead: int = 3
    ) -> Dict[str, Any]:
        """
        Fits trend regression on historical monthly series and projects forward.
        """
        n = len(history)
        if n < 3:
            baseline = float(history[-1]) if n > 0 else 0.0
            return {
                "forecast": [baseline] * periods_ahead,
                "trend_slope": 0.0,
                "trend_direction": "Stable",
                "r2_score": 0.0
            }

        if LinearRegression is not None:
            X = np.arange(n).reshape(-1, 1)
            y = np.array(history, dtype=float)
            model = LinearRegression()
            model.fit(X, y)
            r2 = float(round(model.score(X, y), 2))
            slope = float(model.coef_[0])
            future_X = np.arange(n, n + periods_ahead).reshape(-1, 1)
            predictions = model.predict(future_X)
            predictions = [max(0.0, float(round(p, 1))) for p in predictions]
        else:
            # Analytical OLS regression fallback
            X_flat = np.arange(n, dtype=float)
            y = np.array(history, dtype=float)
            x_bar = float(np.mean(X_flat))
            y_bar = float(np.mean(y))
            var_x = float(np.sum((X_flat - x_bar) ** 2))
            cov_xy = float(np.sum((X_flat - x_bar) * (y - y_bar)))
            slope = (cov_xy / var_x) if var_x > 0 else 0.0
            intercept = y_bar - slope * x_bar
            future_X = np.arange(n, n + periods_ahead, dtype=float)
            predictions = [max(0.0, float(round(slope * x_val + intercept, 1))) for x_val in future_X]
            y_pred_past = slope * X_flat + intercept
            ss_res = float(np.sum((y - y_pred_past) ** 2))
            ss_tot = float(np.sum((y - y_bar) ** 2))
            r2 = float(round(1.0 - (ss_res / ss_tot), 2)) if ss_tot > 0 else 0.0

        pct_change = (slope / max(1.0, np.mean(y))) * 100.0

        if pct_change > 5.0:
            direction = "Upward"
        elif pct_change < -5.0:
            direction = "Downward"
        else:
            direction = "Stable"

        return {
            "forecast": predictions,
            "trend_slope": round(slope, 2),
            "trend_direction": direction,
            "r2_score": r2
        }

    @staticmethod
    def detect_seasonality(
        monthly_series: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Examines recurring monthly patterns (e.g. March exam peak, October post-festival stress).
        """
        month_buckets: Dict[int, List[int]] = {i: [] for i in range(1, 13)}
        for item in monthly_series:
            m = item.get("month", 1)
            val = item.get("service_requests_count", 0)
            month_buckets[m].append(val)

        seasonal_patterns = []
        overall_mean = (
            np.mean([item.get("service_requests_count", 0) for item in monthly_series])
            if monthly_series else 1.0
        )

        month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

        for m, vals in month_buckets.items():
            if vals:
                avg_m = np.mean(vals)
                deviation_pct = ((avg_m - overall_mean) / max(1.0, overall_mean)) * 100.0
                if abs(deviation_pct) >= 15.0:
                    seasonal_patterns.append({
                        "month_index": m,
                        "month_name": month_names[m - 1],
                        "average_volume": round(float(avg_m), 1),
                        "overall_baseline": round(float(overall_mean), 1),
                        "percentage_deviation": round(float(deviation_pct), 1),
                        "pattern_type": "Peak Demand Period" if deviation_pct > 0 else "Low Volume Period",
                        "context": (
                            "Corresponds to secondary and higher secondary state board examination calendar."
                            if m in [2, 3, 4] else
                            "Corresponds to post-monsoon agricultural/festive community cycle."
                            if m in [10, 11] else "Seasonal volume fluctuation."
                        )
                    })

        return seasonal_patterns

