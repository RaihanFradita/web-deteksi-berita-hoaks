import json
import os
import random
from datetime import datetime, timezone

from ml.preprocessing import preprocess
from ml.tfidf import TFIDFVectorizer
from ml.naive_bayes import NaiveBayesClassifier
from ml.evaluator import evaluate

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.path.join(BASE_DIR, "data", "dataset.json")
MODEL_PATH = os.path.join(BASE_DIR, "models", "trained_model.json")


def train_and_save_model(seed: int = 42) -> dict:
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        dataset = json.load(f)

    shuffled = list(dataset)
    rng = random.Random(seed)
    rng.shuffle(shuffled)

    processed = []
    hoaks_count = 0
    fakta_count = 0

    for item in shuffled:
        result = preprocess(item.get("text", ""))
        if result["tokens"]:
            label = item["label"]
            if label == "Hoaks":
                hoaks_count += 1
            elif label == "Fakta":
                fakta_count += 1
            processed.append({
                "id": item.get("id"),
                "label": label,
                "tokens": result["tokens"],
            })

    split_idx = max(1, int(len(processed) * 0.8))
    train_data = processed[:split_idx]
    test_data = processed[split_idx:]

    train_docs = [d["tokens"] for d in train_data]
    train_labels = [d["label"] for d in train_data]
    test_docs = [d["tokens"] for d in test_data]
    test_labels = [d["label"] for d in test_data]

    vectorizer = TFIDFVectorizer()
    vectorizer.fit(train_docs)

    classifier = NaiveBayesClassifier(alpha=1.0)
    classifier.train(train_docs, train_labels)

    test_preds = [classifier.predict(tokens)["label"] for tokens in test_docs]
    evaluation_results = evaluate(test_labels, test_preds)

    payload = {
        "meta": {
            "trainedAt": datetime.now(timezone.utc).isoformat(),
            "algorithm": "Multinomial Naive Bayes with Laplace Smoothing (alpha=1.0)",
            "featureExtraction": "TF-IDF Vectorizer (Fit on Train Set)",
            "splitRatio": "80:20",
            "totalDatasetSize": len(processed),
            "hoaksCount": hoaks_count,
            "faktaCount": fakta_count,
            "trainSize": len(train_data),
            "testSize": len(test_data),
            "vocabularySize": len(vectorizer.vocabulary),
        },
        "evaluation": evaluation_results,
        "tfidf": vectorizer.to_json(),
        "naiveBayes": classifier.to_json(),
    }

    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    with open(MODEL_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    return payload


if __name__ == "__main__":
    result = train_and_save_model()
    metrics = result["evaluation"]["metrics"]
    cm = result["evaluation"]["confusionMatrix"]
    print(f"Dataset: {result['meta']['totalDatasetSize']} (Hoaks: {result['meta']['hoaksCount']}, Fakta: {result['meta']['faktaCount']})")
    print(f"Akurasi: {metrics['accuracyPercent']}% | Precision: {metrics['precisionPercent']}% | Recall: {metrics['recallPercent']}% | F1: {metrics['f1ScorePercent']}%")
    print(f"Confusion Matrix: TP={cm['TP']}, TN={cm['TN']}, FP={cm['FP']}, FN={cm['FN']}")
