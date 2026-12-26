# Salary Range Negotiator (V1)

A clean, mobile-friendly single-page web tool built with Tailwind CSS and Vanilla JavaScript that helps professionals calculate optimal salary anchor numbers and generate tailored negotiation scripts (Initial Ask & Counter-Offer) for both Indian (CTC, Fixed/Variable) and Global (Base Salary) markets.

## Features
- **Flexible Region Switcher**: Supports India (INR, CTC breakdowns) and Global/US (USD, Base Salary).
- **Smart Anchor Calculation**: Computes an optimal anchor number (typically 75-85% of posted band) based on user's current pay and match/experience level.
- **Copy-Paste Scripts**: Instantly generated email/chat scripts for initial salary expectations and counter-offers.
- **Zero Build Step**: Pure HTML/JS with Tailwind via CDN — ready to host directly on GitHub Pages.

## How to Run Locally
1. Clone the repository or navigate to the product folder.
2. Open `index.html` directly in any modern web browser:
   ```bash
   open /home/ubuntu/agentco/product/salary-negotiator/index.html
   # or serve locally with Python:
   python3 -m http.server 8080
   ```
3. Access at `http://localhost:8080/salary-negotiator/`

## Deployment
Ready for deployment on GitHub Pages by pointing to the `product/` directory or root static hosting.
