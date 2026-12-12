from django.test import SimpleTestCase

from .engine import MAX_WPM, compute_progress


class ComputeProgressTests(SimpleTestCase):
    def test_empty_input(self):
        result = compute_progress("hello world", "", 10)
        self.assertEqual(result["pos"], 0)
        self.assertEqual(result["accuracy"], 100.0)
        self.assertFalse(result["finished"])

    def test_perfect_typing_finishes(self):
        result = compute_progress("hello", "hello", 60)
        self.assertEqual(result["pos"], 5)
        self.assertEqual(result["pct"], 1.0)
        self.assertEqual(result["wpm"], 1.0)  # 5 chars in 1 minute
        self.assertTrue(result["finished"])

    def test_mistake_stops_progress(self):
        result = compute_progress("hello", "hexlo", 10)
        self.assertEqual(result["pos"], 2)
        self.assertFalse(result["finished"])
        self.assertEqual(result["accuracy"], 40.0)

    def test_overshooting_is_trimmed(self):
        result = compute_progress("hi", "hi there", 10)
        self.assertEqual(result["pos"], 2)

    def test_wpm_is_capped(self):
        result = compute_progress("a" * 1000, "a" * 1000, 1)
        self.assertEqual(result["wpm"], MAX_WPM)
