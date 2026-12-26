"""Validate the scenario register and enumerate annual control portfolios."""
import csv
import json
from math import isfinite
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read_register(path):
    with path.open(encoding='utf-8-sig') as f:
        rows = list(csv.DictReader(f))
    if not 1 <= len(rows) <= 15:
        raise ValueError('Expected 1 to 15 scenarios')
    for row in rows:
        for key in ('scenario', 'control'):
            if not row[key].strip() or row[key].strip()[0] in '=+-@':
                raise ValueError('Invalid label')
        for key in ('events_per_year', 'loss_inr', 'cost_inr', 'reduction'):
            value = float(row[key])
            if not isfinite(value) or not 0 <= value <= 1e10:
                raise ValueError(key)
            row[key] = value
        if row['reduction'] > 1:
            raise ValueError('Reduction must be between 0 and 1')
        row['ale'] = row['events_per_year'] * row['loss_inr']
    return rows


def portfolios(rows):
    # Each bit represents one independently purchasable annual control.
    options = [[0, 0, 0]]
    for i, row in enumerate(rows):
        options += [[mask | (1 << i), cost + row['cost_inr'],
                     saved + row['ale'] * row['reduction']]
                    for mask, cost, saved in options]
    return options


def best(options, budget, scale=1):
    return max((p for p in options if p[1] <= budget),
               key=lambda p: (scale * p[2] - p[1], -p[1]))


if __name__ == '__main__':
    rows = read_register(ROOT / 'scenarios.csv')
    options = portfolios(rows)
    print('Mask, spend, avoided loss at INR 500000:', best(options, 500000))
    (ROOT / 'data.js').write_text('const data = ' + json.dumps(
        dict(rows=rows, options=options)) + ';')
