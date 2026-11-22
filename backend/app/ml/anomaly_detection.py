import numpy as np
import pandas as pd
from typing import List, Dict, Any, Optional
from datetime import date, timedelta

try:
    from sklearn.ensemble import IsolationForest
except ImportError:
    IsolationForest = None

class AnomalyDetector:
    """
    Statistical and Machine Learning anomaly detection engine for public-health
    mental health programme service demand.
    
    SAFETY PRINCIPLE:
    This engine operates strictly on aggregated administrative indicators.
    It does NOT make clinical diagnoses or categorize individuals as mentally ill.
    """
    
    @staticmethod
    def detect_zscore_anomalies(
        series: List[float],
        threshold: float = 2.2,
        min_periods: int = 3
    ) -> List[Dict[str, Any]]:
        """
        Calculates moving Z-scores across a time series to identify statistically
        significant deviations (> threshold standard deviations from baseline).
        Uses Bessel's sample variance correction (ddof=1) to prevent false positive inflation.
        """
        if len(series) < min_periods:
            return []
        
        arr = np.array(series, dtype=float)
        mean = np.mean(arr[:-1]) if len(arr) > 1 else arr[0]
        # Bessel's sample standard deviation
        std = np.std(arr[:-1], ddof=1) if len(arr) > 2 else (np.std(arr[:-1]) if len(arr) > 1 else 0.0)
        
        if std == 0 or np.isnan(std):
            std = 1.0  # avoid division by zero
            
        current = arr[-1]
        z_score = (current - mean) / std
        pct_change = ((current - mean) / mean * 100.0) if mean > 0 else 0.0
        
        is_anomaly = abs(z_score) >= threshold
        
        return [{
            "is_anomaly": bool(is_anomaly),
            "z_score": float(round(z_score, 2)),
            "baseline": float(round(mean, 1)),
            "observed": float(round(current, 1)),
            "pct_change": float(round(pct_change, 1))
        }]

    @staticmethod
    def detect_multivariate_isolation_forest(
        features_df: pd.DataFrame,
        contamination: float = 0.10
    ) -> pd.DataFrame:
        """
        Runs Scikit-learn Isolation Forest on multi-dimensional block-level metrics
        (service_requests, active_counsellors, utilization_rate, followup_rate).
        """
        if len(features_df) < 5:
            # Not enough sample points for robust tree fitting
            features_df["is_anomaly"] = False
            features_df["anomaly_score"] = 0.0
            return features_df
        
        features_to_fit = ["service_requests_count", "referrals_initiated", "followup_rate", "counsellor_load"]
        existing_cols = [c for c in features_to_fit if c in features_df.columns]
        
        if not existing_cols:
            features_df["is_anomaly"] = False
            features_df["anomaly_score"] = 0.0
            return features_df
            
        X = features_df[existing_cols].fillna(0).values
        
        if IsolationForest is not None:
            clf = IsolationForest(
                contamination=contamination,
                random_state=42,
                n_estimators=100
            )
            preds = clf.fit_predict(X)
            scores = clf.decision_function(X)
            features_df["is_anomaly"] = preds == -1
            features_df["anomaly_score"] = -scores  # Higher positive means more anomalous
        else:
            # Normalized Euclidean centroid distance fallback
            means = np.mean(X, axis=0)
            stds = np.std(X, axis=0)
            stds[stds == 0] = 1.0
            z_mat = (X - means) / stds
            dist = np.linalg.norm(z_mat, axis=1)
            threshold = float(np.percentile(dist, (1.0 - contamination) * 100)) if len(dist) > 0 else 2.0
            features_df["is_anomaly"] = dist >= threshold
            features_df["anomaly_score"] = dist
        return features_df

    @staticmethod
    def generate_explainable_alert(
        district: str,
        block: str,
        metric_name: str,
        observed: float,
        baseline: float,
        pct_change: float,
        score: float,
        model_name: str
    ) -> Dict[str, Any]:
        """
        Generates a structured, human-readable, explainable alert for health administrators.
        """
        direction = "increase" if pct_change > 0 else "decline"
        abs_pct = abs(pct_change)
        
        # Severity calculation
        if abs_pct > 50 or abs(score) >= 3.0:
            severity = "Critical"
        elif abs_pct > 30 or abs(score) >= 2.0:
            severity = "High"
        elif abs_pct > 15:
            severity = "Medium"
        else:
            severity = "Low"

        # Explainable narrative and suggested administrative action
        if "Request" in metric_name or "Demand" in metric_name:
            explanation = (
                f"Statistically significant {direction} of {abs_pct:.1f}% in {metric_name.lower()} "
                f"observed in {block} block ({district}) compared to recent 6-month historical baseline "
                f"({baseline:.1f} vs observed {observed:.1f})."
            )
            suggested_action = (
                f"Review counsellor duty schedules at designated mental health facilities in {block}. "
                f"Evaluate whether an additional mobile counselling outreach camp should be authorized "
                f"to support early community screening and prevent facility congestion."
            )
        elif "Follow-up" in metric_name or "Completion" in metric_name:
            explanation = (
                f"Noteworthy decline of {abs_pct:.1f}% in follow-up completion rate in {block} ({district}) "
                f"(baseline {baseline:.1f}% dropping to {observed:.1f}%). Indicates potential loss to follow-up."
            )
            suggested_action = (
                f"Coordinate with ASHA supervisory staff and District Mental Health Programme (DMHP) team "
                f"in {block} to review telephonic follow-up protocols and address community re-contact barriers."
            )
        else:
            explanation = (
                f"Deviating trend detected in {metric_name} in {block} ({district}): "
                f"observed value {observed:.1f} against baseline {baseline:.1f} ({pct_change:+.1f}%)."
            )
            suggested_action = (
                f"Conduct administrative review of service logs and resource distribution in {district} - {block}."
            )

        return {
            "district": district,
            "block": block,
            "metric_name": metric_name,
            "observed_value": observed,
            "baseline_value": baseline,
            "magnitude_of_change": pct_change,
            "anomaly_score": score,
            "severity": severity,
            "model_used": model_name,
            "explanation": explanation,
            "suggested_action": suggested_action,
            "review_status": "Pending Review"
        }

