"""
Word suggestions for the word currently being typed.
Uses wordfreq with a safe fallback word list to ensure zero runtime crashes.
"""

try:
    from wordfreq import top_n_list
    COMMON_WORDS = top_n_list("en", 50000)
except Exception:
    COMMON_WORDS = [
        # A
        "about", "above", "after", "again", "against", "all", "almost", "along", "already", "also", "always", "am", "among", "an", "and", "another", "answer", "any", "anyone", "anything", "are", "around", "as", "ask", "at", "away",
        # B
        "back", "bad", "ball", "be", "beautiful", "because", "become", "bed", "been", "before", "began", "begin", "behind", "believe", "best", "better", "between", "big", "black", "blue", "boat", "body", "book", "both", "box", "boy", "bring", "brought", "brother", "build", "built", "busy", "but", "by",
        # C
        "call", "came", "can", "car", "care", "carry", "cat", "catch", "cause", "center", "certain", "change", "chief", "child", "children", "choose", "city", "class", "clean", "clear", "close", "cold", "come", "common", "complete", "could", "country", "course", "cover", "cross", "cry", "cut",
        # D
        "dad", "dark", "day", "dead", "dear", "death", "decide", "deep", "develop", "did", "differ", "difference", "different", "direct", "do", "does", "dog", "door", "down", "draw", "drink", "drive", "dry", "during",
        # E
        "each", "ear", "early", "earth", "ease", "east", "easy", "eat", "edge", "effect", "egg", "eight", "either", "else", "end", "enemy", "energy", "engine", "enough", "enter", "equal", "equate", "especially", "even", "evening", "ever", "every", "everyone", "everything", "exact", "example", "except", "eye",
        # F
        "face", "fact", "fall", "family", "far", "farm", "fast", "father", "favor", "fear", "feed", "feel", "feet", "fell", "few", "field", "fight", "figure", "fill", "final", "find", "fine", "finger", "finish", "fire", "first", "fish", "five", "flat", "flow", "flower", "fly", "follow", "food", "foot", "for", "force", "forest", "forget", "form", "forward", "found", "four", "fraction", "free", "fresh", "friend", "from", "front", "fruit", "full", "fun",
        # G
        "game", "garden", "gas", "gave", "general", "gentle", "get", "girl", "give", "glad", "glass", "go", "goal", "god", "gold", "gone", "good", "got", "govern", "grand", "grass", "gray", "great", "green", "grew", "ground", "group", "grow", "guess", "guide", "gun",
        # H
        "had", "hair", "half", "hand", "happen", "happy", "hard", "has", "hat", "have", "he", "head", "hear", "heard", "heart", "heat", "heavy", "held", "hello", "help", "her", "here", "hero", "herself", "high", "him", "himself", "his", "history", "hit", "hold", "hole", "home", "hope", "horse", "hot", "hour", "house", "how", "huge", "human", "hundred", "hurry",
        # I
        "ice", "idea", "if", "ill", "imagine", "immediate", "in", "inch", "include", "increase", "indeed", "indicate", "industry", "insect", "inside", "instead", "instrument", "interest", "into", "iron", "is", "island", "it", "its", "itself",
        # J
        "job", "join", "joy", "jump", "just",
        # K
        "keep", "kept", "key", "kill", "kind", "king", "knew", "know", "knowledge",
        # L
        "lady", "lake", "land", "large", "last", "late", "laugh", "law", "lay", "lead", "learn", "least", "leave", "led", "left", "leg", "length", "less", "let", "letter", "level", "lie", "life", "lift", "light", "like", "line", "liquid", "list", "listen", "little", "live", "locate", "log", "lone", "long", "look", "lost", "lot", "loud", "love", "low",
        # M
        "machine", "made", "magnet", "main", "major", "make", "man", "many", "map", "mark", "market", "mass", "master", "match", "material", "matter", "may", "maybe", "me", "mean", "meant", "measure", "meat", "meet", "melody", "member", "men", "metal", "method", "middle", "might", "mile", "milk", "million", "mind", "mine", "minute", "miss", "mix", "modern", "molecule", "moment", "money", "month", "moon", "more", "morning", "most", "mother", "motion", "mountain", "mouth", "move", "much", "multiply", "music", "must", "my",
        # N
        "name", "nation", "natural", "nature", "near", "necessary", "neck", "need", "neighbor", "never", "new", "next", "nice", "night", "nine", "no", "noise", "noon", "nor", "north", "nose", "not", "note", "nothing", "notice", "noun", "now", "number", "numeral",
        # O
        "object", "observe", "ocean", "of", "off", "offer", "office", "often", "oh", "oil", "old", "on", "once", "one", "only", "open", "operate", "opposite", "or", "order", "organ", "original", "other", "our", "out", "over", "own", "oxygen",
        # P
        "pack", "page", "paid", "pain", "paint", "pair", "paper", "paragraph", "parent", "part", "particular", "party", "pass", "past", "path", "pattern", "pay", "peace", "people", "perform", "perhaps", "period", "person", "phrase", "piano", "pick", "picture", "piece", "pig", "pile", "pilot", "pine", "pink", "pipe", "pitch", "place", "plain", "plan", "plane", "planet", "planned", "plant", "plate", "play", "please", "plural", "pocket", "poem", "poet", "point", "pole", "police", "pond", "pony", "poor", "popular", "populate", "port", "pose", "position", "positive", "possible", "post", "pot", "potato", "pound", "pour", "powder", "power", "practice", "prepare", "present", "press", "pretty", "prevent", "price", "pride", "primary", "prince", "print", "prior", "private", "prize", "probably", "problem", "process", "produce", "product", "program", "project", "proof", "proper", "property", "propose", "protect", "proud", "prove", "provide", "public", "pull", "pump", "pupil", "pure", "purple", "purpose", "push", "put",
        # Q
        "queen", "question", "quick", "quiet", "quite", "quotient",
        # R
        "race", "radio", "rail", "rain", "raise", "ran", "range", "rather", "reach", "read", "ready", "real", "reason", "receive", "record", "red", "refer", "refuse", "region", "regular", "relation", "remember", "remove", "repeat", "reply", "report", "represent", "require", "research", "respect", "rest", "result", "return", "rhythm", "rich", "ride", "right", "ring", "rise", "river", "road", "rock", "roll", "roof", "room", "root", "rope", "rose", "rough", "round", "route", "row", "rub", "rule", "run",
        # S
        "sad", "safe", "said", "sail", "same", "sand", "sat", "save", "saw", "say", "scale", "school", "science", "score", "sea", "search", "season", "seat", "second", "secret", "section", "see", "seed", "seem", "seen", "segment", "select", "self", "sell", "send", "sent", "sentence", "separate", "serve", "service", "set", "settle", "seven", "several", "shall", "shape", "share", "sharp", "she", "sheep", "sheet", "shell", "shine", "ship", "shirt", "shoe", "shop", "shore", "short", "should", "shoulder", "shout", "show", "shown", "shut", "sick", "side", "sight", "sign", "signal", "silent", "silver", "similar", "simple", "since", "sing", "single", "sister", "sit", "site", "six", "size", "skill", "skin", "sky", "slave", "sleep", "slip", "slow", "small", "smell", "smile", "smoke", "snow", "so", "soap", "social", "soft", "soil", "sold", "soldier", "sole", "solutions", "solve", "some", "somebody", "someone", "something", "sometimes", "son", "song", "soon", "sound", "south", "space", "speak", "special", "speech", "speed", "spell", "spend", "spent", "spin", "spirit", "split", "spoken", "spot", "spread", "spring", "square", "stage", "stand", "star", "start", "state", "station", "stay", "stead", "steam", "steel", "steep", "steer", "stem", "step", "stick", "still", "stock", "stone", "stood", "stop", "store", "storm", "story", "straight", "strange", "stream", "street", "stretch", "string", "strip", "strong", "structure", "student", "study", "subject", "substance", "subtraction", "success", "such", "sudden", "suffix", "sugar", "suggest", "suit", "summer", "sun", "supply", "support", "sure", "surface", "surprise", "surround", "swam", "sweet", "swim", "syllable", "system",
        # T
        "table", "tail", "take", "talk", "tall", "tap", "taste", "tax", "tea", "teach", "team", "teeth", "tell", "temp", "temperature", "ten", "tent", "term", "test", "than", "thank", "thanks", "that", "the", "their", "them", "themselves", "then", "there", "these", "they", "thick", "thin", "thing", "think", "third", "this", "those", "though", "thought", "thousand", "three", "threw", "throat", "through", "throw", "thus", "tie", "tight", "till", "time", "tin", "tiny", "tip", "tire", "tired", "to", "today", "together", "told", "tomorrow", "tone", "tongue", "too", "took", "tool", "top", "topic", "total", "touch", "toward", "town", "toy", "trace", "track", "trade", "traffic", "train", "travel", "tray", "treasure", "treat", "tree", "triangle", "trick", "tried", "trip", "trouble", "truck", "true", "truth", "try", "tube", "tune", "turn", "twenty", "twice", "two", "type",
        # U
        "uncle", "under", "understand", "unit", "until", "up", "upon", "us", "use", "usual",
        # V
        "valley", "value", "vary", "verb", "very", "vessel", "victory", "view", "village", "visit", "voice", "volume", "vote",
        # W
        "wagon", "wait", "walk", "wall", "want", "war", "warm", "was", "wash", "watch", "water", "wave", "way", "we", "weak", "wear", "weather", "web", "week", "weight", "welcome", "well", "went", "were", "west", "wet", "what", "wheel", "when", "where", "whether", "which", "while", "whisper", "white", "who", "whole", "whom", "whose", "why", "wide", "wife", "wild", "will", "win", "wind", "window", "wing", "winter", "wire", "wise", "wish", "with", "within", "without", "woman", "women", "wonder", "wood", "word", "work", "world", "worry", "worse", "worth", "would", "write", "written", "wrong", "wrote",
        # X
        "xylophone", "x-ray",
        # Y
        "yard", "year", "yellow", "yes", "yesterday", "yet", "yield", "you", "young", "your", "yours", "yourself", "yourselves",
        # Z
        "zero", "zone", "zoo"
    ]


def get_suggestions(word, limit=4):
    """
    Returns up to 'limit' words that start with the current prefix.
    Example:
        HE -> HELLO, HELP, HERO, HERE
    """
    if not word:
        return []

    prefix = word.strip().lower()
    if not prefix:
        return []

    try:
        matches = []
        for w in COMMON_WORDS:
            w_lower = w.lower()
            if w_lower.startswith(prefix) and len(w_lower) >= len(prefix):
                upper_w = w.upper()
                if upper_w not in matches:
                    matches.append(upper_w)
                if len(matches) >= limit:
                    break
        return matches
    except Exception:
        return []