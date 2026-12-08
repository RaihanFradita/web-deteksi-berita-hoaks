import math


class TFIDFVectorizer:
    """Pembobotan TF-IDF (fit khusus pada data latih untuk mencegah data leakage)."""

    def __init__(self):
        self.vocabulary = []
        self.idf_map = {}
        self.doc_count = 0
        self.fitted = False

    def fit(self, documents: list[list[str]]):
        if not documents:
            raise ValueError("Dokumen untuk fit TF-IDF tidak boleh kosong.")
        self.doc_count = len(documents)
        df_map = {}

        for tokens in documents:
            for term in set(tokens):
                df_map[term] = df_map.get(term, 0) + 1

        self.vocabulary = sorted(df_map.keys())
        self.idf_map = {
            term: math.log((self.doc_count + 1) / (df_map[term] + 1)) + 1.0
            for term in self.vocabulary
        }
        self.fitted = True
        return self

    def transform(self, tokens: list[str]) -> dict[str, float]:
        if not self.fitted:
            raise ValueError("TFIDFVectorizer belum di-fit.")
        if not tokens:
            return {}

        total = len(tokens)
        tf_counts = {}
        for t in tokens:
            tf_counts[t] = tf_counts.get(t, 0) + 1

        weights = {}
        for term, count in tf_counts.items():
            if term in self.idf_map:
                weights[term] = round((count / total) * self.idf_map[term], 6)
        return weights

    def get_top_n(self, tokens: list[str], n: int = 10) -> list[dict]:
        weights = self.transform(tokens)
        sorted_items = sorted(weights.items(), key=lambda kv: kv[1], reverse=True)[:n]
        return [{"word": w, "score": s} for w, s in sorted_items]

    def to_json(self) -> dict:
        return {
            "vocabulary": self.vocabulary,
            "idfMap": self.idf_map,
            "docCount": self.doc_count,
            "fitted": self.fitted,
        }

    def from_json(self, data: dict):
        self.vocabulary = data.get("vocabulary", [])
        self.idf_map = data.get("idfMap", {})
        self.doc_count = data.get("docCount", 0)
        self.fitted = bool(data.get("fitted", False))
        return self
