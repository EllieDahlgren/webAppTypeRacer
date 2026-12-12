MAX_WPM = 300  # anything above this is treated as cheating or a bug


def compute_progress(passage: str, typed: str, elapsed_s: float) -> dict:
    typed = typed[: len(passage)]

    correct = 0
    for expected, actual in zip(passage, typed):
        if expected != actual:
            break
        correct += 1

    minutes = max(elapsed_s, 1.0) / 60
    wpm = min((correct / 5) / minutes, MAX_WPM)  # 5 characters = 1 word
    accuracy = 100.0 if not typed else correct / len(typed) * 100

    return {
        "pos": correct,
        "pct": correct / len(passage) if passage else 0.0,
        "wpm": round(wpm, 1),
        "accuracy": round(accuracy, 1),
        "finished": bool(passage) and correct == len(passage),
    }
