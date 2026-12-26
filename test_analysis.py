import unittest
from analyze import ROOT, best, portfolios, read_register


class Tests(unittest.TestCase):
    def setUp(self):
        self.options = portfolios(read_register(ROOT / 'scenarios.csv'))

    def test_empty_budget(self):
        self.assertEqual(best(self.options, 0), [0, 0, 0])

    def test_optimal(self):
        self.assertEqual(len(self.options), 64)
        self.assertEqual(best(self.options, 500000), [19, 435000, 1495500])

    def test_avoid_waste(self):
        self.assertEqual(best(self.options, 500000, 0), [0, 0, 0])

    def test_budget(self):
        for limit in range(0, 1200000, 10000):
            self.assertLessEqual(best(self.options, limit)[1], limit)
