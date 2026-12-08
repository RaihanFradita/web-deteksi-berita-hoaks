import math


class NaiveBayesClassifier:
    """Multinomial Naive Bayes dengan Laplace Smoothing (alpha = 1.0)."""

    def __init__(self, alpha: float = 1.0):
        self.alpha = alpha
        self.classes = ["Hoaks", "Fakta"]
        self.class_doc_counts = {}
        self.class_word_counts = {}
        self.class_total_tokens = {}
        self.class_log_priors = {}
        self.vocabulary = set()
        self.total_docs = 0
        self.is_trained = False

    def train(self, documents: list[list[str]], labels: list[str]):
        if len(documents) != len(labels):
            raise ValueError("Jumlah dokumen dan label harus sama.")

        self.total_docs = len(documents)
        self.vocabulary.clear()

        for c in self.classes:
            self.class_doc_counts[c] = 0
            self.class_word_counts[c] = {}
            self.class_total_tokens[c] = 0
            self.class_log_priors[c] = 0.0

        for tokens, label in zip(documents, labels):
            if label not in self.classes:
                continue
            self.class_doc_counts[label] += 1
            for token in tokens:
                self.vocabulary.add(token)
                self.class_word_counts[label][token] = self.class_word_counts[label].get(token, 0) + 1
                self.class_total_tokens[label] += 1

        for c in self.classes:
            doc_count = self.class_doc_counts[c]
            self.class_log_priors[c] = math.log((doc_count + 1) / (self.total_docs + len(self.classes)))

        self.is_trained = True
        return self

    def predict(self, tokens: list[str]) -> dict:
        if not self.is_trained:
            raise ValueError("Model Naive Bayes belum dilatih.")

        vocab_size = len(self.vocabulary)
        log_posteriors = {}

        for c in self.classes:
            log_score = self.class_log_priors[c]
            total_tokens = self.class_total_tokens[c]
            word_counts = self.class_word_counts[c]
            denominator = total_tokens + (self.alpha * vocab_size)

            for token in tokens:
                count = word_counts.get(token, 0)
                likelihood = (count + self.alpha) / denominator
                log_score += math.log(likelihood)

            log_posteriors[c] = log_score

        max_log = max(log_posteriors["Hoaks"], log_posteriors["Fakta"])
        exp_hoaks = math.exp(log_posteriors["Hoaks"] - max_log)
        exp_fakta = math.exp(log_posteriors["Fakta"] - max_log)
        sum_exp = exp_hoaks + exp_fakta

        prob_hoaks = round((exp_hoaks / sum_exp) * 100, 2)
        prob_fakta = round(100.0 - prob_hoaks, 2)

        label = "Hoaks" if prob_hoaks >= prob_fakta else "Fakta"
        return {
            "label": label,
            "probabilities": {
                "Hoaks": prob_hoaks,
                "Fakta": prob_fakta,
            },
        }

    def to_json(self) -> dict:
        return {
            "alpha": self.alpha,
            "classes": self.classes,
            "classDocCounts": self.class_doc_counts,
            "classWordCounts": self.class_word_counts,
            "classTotalTokens": self.class_total_tokens,
            "classLogPriors": self.class_log_priors,
            "vocabulary": sorted(self.vocabulary),
            "totalDocs": self.total_docs,
            "isTrained": self.is_trained,
        }

    def from_json(self, data: dict):
        self.alpha = data.get("alpha", 1.0)
        self.classes = data.get("classes", ["Hoaks", "Fakta"])
        self.class_doc_counts = data.get("classDocCounts", {})
        self.class_word_counts = data.get("classWordCounts", {})
        self.class_total_tokens = data.get("classTotalTokens", {})
        self.class_log_priors = data.get("classLogPriors", {})
        self.vocabulary = set(data.get("vocabulary", []))
        self.total_docs = data.get("totalDocs", 0)
        self.is_trained = bool(data.get("isTrained", False))
        return self
