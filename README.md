# Cybersecurity risk quantification · Annual budget planner

Which controls should a business fund with ₹5 lakh? This project estimates annual losses across six fictional scenarios, compares all 64 combinations of controls and selects the highest expected net benefit within budget.

**Try it** — extract the repository and open `index.html` in a browser. Change the budget, halve incident frequency and compare the funded controls. Export the scenario decisions as CSV. The demo works offline.

## Example decision

At baseline frequency the model funds dual approvals, failover testing and restore drills.

| Annual measure | INR |
|---|---:|
| Initial expected loss | ₹43,25,000 |
| Control spend | ₹4,35,000 |
| Remaining budget | ₹65,000 |
| Residual expected loss | ₹28,29,500 |
| Expected loss avoided | ₹14,95,500 |
| Net benefit after spending | ₹10,60,500 |

Data disclosure has the highest initial expected loss at ₹10,50,000. Its control costs ₹3,20,000. Funding several smaller controls together produces a higher net benefit under the ₹5 lakh limit. The cheapest remaining option costs ₹85,000, which exceeds the leftover budget.

## Reproduce with Python 3.12

No third-party Python packages are required. Run from the project directory.

```powershell
py -3.12 analyze.py
py -3.12 -m unittest -v
```

On macOS or Linux use `python3.12` instead of `py -3.12`. Run `node test-dashboard.js` with Node 22 for an optional dashboard smoke test. Tests use the supplied sample assumptions.

## How the model works

- Annual loss expectancy (ALE) = expected incidents per year × average loss per incident.
- Adjusted ALE = ALE × frequency multiplier. A frequency of 0.25 means one event every four years on average.
- Expected avoided loss = adjusted ALE × reduction fraction for a funded control.
- Net benefit = total avoided loss − annual control spend.
- Enumerate every subset including buying nothing. Discard overspending options and maximise net benefit. Break ties by lower spend.

For payment diversion, 0.8 × ₹12,00,000 gives ₹9,60,000 annual exposure. Dual approvals reduce this by an assumed 65%, worth ₹6,24,000 before the ₹1,80,000 annual cost.

## Custom scenarios

Edit `scenarios.csv`, run `analyze.py` and refresh the page. Use 1–15 rows with distinct scenarios. Give each scenario a control, nonnegative events_per_year, loss_inr per event, annual cost_inr and reduction between 0 and 1. Use plain numbers without currency symbols or grouping commas. Keep the sample file for regression tests and update expected results if you change it.

Python creates `data.js` containing all feasible and over-budget combinations. The first row corresponds to bit 0 of the selection mask, the second to bit 1 and so on. The browser filters combinations as inputs change. Mask 19 selects rows 1, 2 and 5.

## Limits

These are illustrative estimates. Each control applies to one scenario and benefits add without overlap. Expected values hide rare extreme losses. The model excludes mandatory controls, shared dependencies and uncertainty in effectiveness. Validate assumptions with asset owners before considering any real allocation. Never commit confidential risk registers.
