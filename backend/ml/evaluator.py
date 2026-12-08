def build_confusion_matrix(actuals: list[str], predictions: list[str]) -> dict:
    if len(actuals) != len(predictions):
        raise ValueError("Panjang label aktual dan prediksi harus sama.")

    tp = tn = fp = fn = 0
    for actual, pred in zip(actuals, predictions):
        if actual == "Hoaks" and pred == "Hoaks":
            tp += 1
        elif actual == "Fakta" and pred == "Fakta":
            tn += 1
        elif actual == "Fakta" and pred == "Hoaks":
            fp += 1
        elif actual == "Hoaks" and pred == "Fakta":
            fn += 1

    return {"TP": tp, "TN": tn, "FP": fp, "FN": fn, "total": len(actuals)}


def evaluate(actuals: list[str], predictions: list[str]) -> dict:
    cm = build_confusion_matrix(actuals, predictions)
    tp, tn, fp, fn = cm["TP"], cm["TN"], cm["FP"], cm["FN"]
    total = cm["total"]

    accuracy = (tp + tn) / total if total else 0.0
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = (2 * precision * recall) / (precision + recall) if (precision + recall) else 0.0

    return {
        "confusionMatrix": cm,
        "metrics": {
            "accuracy": round(accuracy, 4),
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1Score": round(f1, 4),
            "accuracyPercent": round(accuracy * 100, 2),
            "precisionPercent": round(precision * 100, 2),
            "recallPercent": round(recall * 100, 2),
            "f1ScorePercent": round(f1 * 100, 2),
        },
    }
