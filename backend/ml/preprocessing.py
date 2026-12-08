import re

NORMALIZATION_MAP = {
    "yg": "yang", "dgn": "dengan", "dg": "dengan", "utk": "untuk", "dr": "dari",
    "kpd": "kepada", "krn": "karena", "krna": "karena", "sdh": "sudah", "udh": "sudah",
    "blm": "belum", "blom": "belum", "tdk": "tidak", "tak": "tidak", "ga": "tidak",
    "gak": "tidak", "ngga": "tidak", "nggak": "tidak", "ndak": "tidak", "tp": "tapi",
    "tpi": "tapi", "jd": "jadi", "jdi": "jadi", "bgt": "banget", "sm": "sama",
    "klo": "kalau", "kl": "kalau", "kalo": "kalau", "gmn": "bagaimana",
    "gimana": "bagaimana", "skrg": "sekarang", "bkn": "bukan", "hrs": "harus",
    "ttg": "tentang", "sy": "saya", "aku": "saya", "gue": "saya", "gw": "saya",
    "km": "kamu", "mrk": "mereka", "kt": "kita", "org": "orang", "dpt": "dapat",
    "bs": "bisa", "stlh": "setelah", "sblm": "sebelum", "lg": "lagi", "jgn": "jangan",
    "dlm": "dalam", "pd": "pada", "thd": "terhadap", "sbg": "sebagai", "tsb": "tersebut",
    "spy": "supaya", "agr": "agar", "bbrp": "beberapa", "spt": "seperti",
    "kmrn": "kemarin", "bsk": "besok", "emang": "memang", "bener": "benar",
    "hoax": "hoaks", "hoaks": "hoaks",
}

STOPWORDS = {
    "ada", "adalah", "adanya", "adapun", "agak", "agar", "akan", "akankah", "akhir",
    "akhirnya", "aku", "amat", "anda", "antar", "antara", "antaranya", "apa", "apabila",
    "apakah", "apalagi", "asal", "asalkan", "atas", "atau", "ataupun", "awal", "awalnya",
    "bagai", "bagaikan", "bagaimana", "bagi", "bagian", "bahkan", "bahwa", "baik",
    "bakal", "balik", "banyak", "bapak", "baru", "bawah", "beberapa", "begini", "begitu",
    "belakang", "belum", "benar", "berada", "berapa", "berarti", "berawal", "berbagai",
    "beri", "berikan", "berikut", "berikutnya", "berkata", "bersama", "besar", "beserta",
    "betul", "biasa", "biasanya", "bila", "bisa", "boleh", "buat", "bukan", "cukup",
    "cuma", "dahulu", "dalam", "dan", "dapat", "dari", "daripada", "dekat", "demi",
    "demikian", "dengan", "depan", "di", "dia", "diantara", "diberi", "diberikan",
    "dibuat", "didapat", "digunakan", "dikatakan", "diketahui", "dilakukan", "dilihat",
    "dimaksud", "diminta", "dimulai", "dini", "dipastikan", "diperlukan", "diri",
    "dirinya", "disebut", "disebutkan", "disini", "diterima", "ditunjukkan", "diucapkan",
    "diungkapkan", "dong", "dulu", "empat", "enggak", "entah", "hal", "hampir", "hanya",
    "hari", "harus", "hendak", "hingga", "ia", "ialah", "ibarat", "ibu", "ikut", "ingat",
    "ingin", "ini", "inilah", "itu", "itulah", "jadi", "jadinya", "jangan", "jauh",
    "jawab", "jelas", "jika", "jikalau", "juga", "jumlah", "justru", "kala", "kalau",
    "kalian", "kami", "kamu", "kan", "kapan", "karena", "karenanya", "kasus", "kata",
    "katanya", "ke", "keadaan", "kecil", "kedua", "keluar", "kembali", "kemudian",
    "kemungkinan", "kenapa", "kepada", "ketika", "khususnya", "kini", "kira", "kiranya",
    "kita", "kurang", "lagi", "lah", "lain", "lainnya", "lalu", "lama", "lanjut", "lebih",
    "lewat", "lima", "luar", "macam", "maka", "makin", "malah", "mampu", "mana", "masih",
    "masing", "mau", "maupun", "melainkan", "melalui", "melihat", "memang", "memastikan",
    "memberi", "memberikan", "membuat", "memerlukan", "meminta", "mempunyai", "memulai",
    "menanti", "mendapat", "mendapatkan", "menegaskan", "mengatakan", "mengenai",
    "mengetahui", "menggunakan", "mengungkapkan", "menjadi", "menjawab", "menjelaskan",
    "menuju", "menunjukkan", "menurut", "menyampaikan", "menyatakan", "menyebutkan",
    "merasa", "mereka", "merupakan", "meski", "meskipun", "minta", "mirip", "misalnya",
    "mula", "mulai", "mungkin", "nah", "naik", "namun", "nanti", "oleh", "pada", "padahal",
    "paling", "panjang", "pantas", "para", "pasti", "penting", "per", "perlu", "pernah",
    "pertama", "pihak", "pukul", "pula", "pun", "punya", "rasa", "rata", "rupanya",
    "saat", "saja", "saling", "sama", "sambil", "sampai", "sampaikan", "sana", "sangat",
    "satu", "saya", "se", "sebab", "sebagai", "sebagaimana", "sebagian", "sebaiknya",
    "sebaliknya", "sebanyak", "sebelum", "sebelumnya", "sebenarnya", "sebesar", "sebuah",
    "sebut", "secara", "sedang", "sedangkan", "sedikit", "segala", "segera", "seharusnya",
    "sehingga", "sejak", "sejauh", "sejumlah", "sekadar", "sekali", "sekarang", "seketika",
    "sekitar", "selain", "selaku", "selalu", "selama", "selanjutnya", "seluruh", "semakin",
    "sementara", "sempat", "semua", "semuanya", "semula", "sendiri", "seolah", "seorang",
    "sepanjang", "seperti", "sering", "serta", "sesuai", "sesudah", "setelah", "setempat",
    "setengah", "setiap", "siap", "siapa", "sini", "suatu", "sudah", "supaya", "tadi",
    "tahu", "tahun", "tak", "tambah", "tampak", "tanpa", "tanya", "tapi", "tegas",
    "telah", "tempat", "tengah", "tentang", "tentu", "tepat", "terakhir", "terdapat",
    "terdiri", "terhadap", "terjadi", "terlalu", "terlebih", "terlihat", "termasuk",
    "ternyata", "tersebut", "tertentu", "terus", "terutama", "tetap", "tetapi", "tiap",
    "tiba", "tidak", "toh", "turut", "ucap", "ujar", "umum", "umumnya", "ungkap",
    "untuk", "usai", "waktu", "walau", "walaupun", "yaitu", "yakin", "yakni", "yang",
}


def case_folding(text: str) -> str:
    return text.lower() if isinstance(text, str) else ""


def clean_text(text: str) -> str:
    if not isinstance(text, str):
        return ""
    cleaned = re.sub(r"https?://\S+|www\.\S+", " ", text, flags=re.IGNORECASE)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    cleaned = re.sub(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", " ", cleaned)
    cleaned = re.sub(r"[@#]\w+", " ", cleaned)
    cleaned = re.sub(r"[^a-z\s]", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def tokenize(text: str) -> list[str]:
    if not text or not isinstance(text, str):
        return []
    return [w for w in text.split() if w]


def normalize_words(tokens: list[str]) -> list[str]:
    return [NORMALIZATION_MAP.get(t, t) for t in tokens]


def remove_stopwords(tokens: list[str]) -> list[str]:
    return [t for t in tokens if t not in STOPWORDS and len(t) > 1]


def stem(word: str) -> str:
    if not word or len(word) <= 3:
        return word
    current = word

    for suffix in ("lah", "kah", "tah", "pun"):
        if current.endswith(suffix) and len(current) - len(suffix) >= 3:
            current = current[:-len(suffix)]
            break

    for poss in ("ku", "mu", "nya"):
        if current.endswith(poss) and len(current) - len(poss) >= 3:
            current = current[:-len(poss)]
            break

    for suffix in ("kan", "an", "i"):
        if current.endswith(suffix) and len(current) - len(suffix) >= 3:
            current = current[:-len(suffix)]
            break

    if current.startswith("meng") and len(current) > 6:
        current = current[4:]
    elif current.startswith("meny") and len(current) > 6:
        current = "s" + current[4:]
    elif current.startswith(("mem", "men")) and len(current) > 5:
        current = current[3:]
    elif current.startswith("me") and len(current) > 4:
        current = current[2:]
    elif current.startswith("peng") and len(current) > 6:
        current = current[4:]
    elif current.startswith("peny") and len(current) > 6:
        current = "s" + current[4:]
    elif current.startswith(("pem", "pen", "per")) and len(current) > 5:
        current = current[3:]
    elif current.startswith("pe") and len(current) > 4:
        current = current[2:]
    elif current.startswith(("ber", "ter")) and len(current) > 5:
        current = current[3:]
    elif current.startswith(("be", "di", "ke", "se")) and len(current) > 4:
        current = current[2:]

    return current if len(current) >= 2 else word


def preprocess(raw_text: str) -> dict:
    original = str(raw_text or "")
    s1 = case_folding(original)
    s2 = clean_text(s1)
    s3 = tokenize(s2)
    s4 = normalize_words(s3)
    s5 = remove_stopwords(s4)
    s6 = [stem(t) for t in s5]
    s6 = [t for t in s6 if len(t) >= 2]

    return {
        "tokens": s6,
        "steps": {
            "original": original,
            "afterCaseFolding": s1,
            "afterCleaning": s2,
            "afterTokenize": s3,
            "afterNormalize": s4,
            "afterStopword": s5,
            "afterStem": s6,
        },
    }
