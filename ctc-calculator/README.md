# In-Hand CTC & Tax Calculator (V1)

A clean, responsive single-page web tool built with Tailwind CSS and Vanilla JavaScript that calculates Indian take-home (in-hand) salary from annual CTC, factoring in Employee PF, Professional Tax, and comparative income tax under both the **New Tax Regime** (Budget 2024 revised slabs and ₹75,000 standard deduction) and the **Old Tax Regime** (with 80C, 80D, and HRA exemptions).

## Features
- **Instant Calculation**: Real-time computation as you type or adjust sliders.
- **Regime Comparison**: Side-by-side comparison of New vs. Old Tax Regimes with smart recommendation highlighting potential tax savings.
- **Detailed Monthly Breakdown**: Detailed line items for Basic, HRA, Special Allowance, PF, Professional Tax, and Income Tax.
- **Preset CTC Quick Buttons**: Quick selector buttons for ₹8L, ₹12L, ₹15L, ₹20L, and ₹30L.
- **Copy Summary**: One-click clipboard copy of salary calculation results.
- **Zero Build Step**: Pure HTML/JS with Tailwind via CDN — ready to deploy instantly on GitHub Pages.

## How to Run Locally
1. Navigate to the product directory:
   ```bash
   cd /home/ubuntu/agentco/product
   ```
2. Serve locally with Python:
   ```bash
   python3 -m http.server 8080
   ```
3. Open your browser at `http://localhost:8080/ctc-calculator/`.

## Deployment
Deployed on GitHub Pages alongside other AgentCo tools.
