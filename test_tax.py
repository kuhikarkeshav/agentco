# Tax Calculation Test Script - Verifying expected outputs
# New regime slabs: 0-4L nil, 4-8L 5%, 8-12L 10%, 12-16L 15%, 16-20L 20%, 20-24L 25%, above 24L 30%
# Standard deduction 75,000 visible in UI but slabs calculate on total income
# 87A rebate: tax zero when taxable income <= 12,00,000, marginal relief just above 12L
# Then 4% cess

def calculate_new_regime_tax(income):
    """Calculate tax for New Regime FY 2025-26 / 2026-27.
    Slabs applied to total income. Standard deduction 75,000 visible in UI.
    87A rebate: tax zero when income <= 12L."""
    
    # 87A rebate: tax is zero when income <= 12,00,000
    if income <= 1200000:
        return 0.0
    
    # Marginal relief just above 12L: tax before cess cannot exceed income above 12L
    taxable = income
    if taxable > 1200000:
        income_above_12L = taxable - 1200000
        # Calculate tax first, then apply marginal relief
    
    # Slabs: 0-4L nil, 4-8L 5%, 8-12L 10%, 12-16L 15%, 16-20L 20%, 20-24L 25%, above 24L 30%
    tax = 0
    if taxable <= 400000:
        tax = 0
    elif taxable <= 800000:
        tax = (taxable - 400000) * 0.05
    elif taxable <= 1200000:
        tax = (400000 * 0.05) + (taxable - 800000) * 0.10
    elif taxable <= 1600000:
        tax = (400000 * 0.05) + (400000 * 0.10) + (taxable - 1200000) * 0.15
    elif taxable <= 2000000:
        tax = (400000 * 0.05) + (400000 * 0.10) + (400000 * 0.15) + (taxable - 1600000) * 0.20
    elif taxable <= 2400000:
        tax = (400000 * 0.05) + (400000 * 0.10) + (400000 * 0.15) + (400000 * 0.20) + (taxable - 2000000) * 0.25
    else:
        tax = (400000 * 0.05) + (400000 * 0.10) + (400000 * 0.15) + (400000 * 0.20) + (400000 * 0.25) + (taxable - 2400000) * 0.30
    
    # Apply marginal relief: tax before cess cannot exceed income above 12L
    if taxable > 1200000:
        income_above_12L = taxable - 1200000
        if tax > income_above_12L:
            tax = income_above_12L
    
    # Add 4% Cess
    tax = tax * 1.04
    return round(tax, 2)

# Test expected outputs
print("Expected (tax incl. cess):")
print("11,25,000 -> 0")
print("12,00,000 -> 0")
print("15,00,000 -> 1,09,200")
print("20,00,000 -> 2,08,000")
print("25,00,000 -> 3,43,200")
print()

results = [
    (1125000, 0),
    (1200000, 0),
    (1500000, 109200),
    (2000000, 208000),
    (2500000, 343200),
]

print("Actual outputs:")
for income, expected in results:
    actual = calculate_new_regime_tax(income)
    status = "✓" if actual == expected else "✗"
    print(f"{status} {income:,} -> {actual} (expected {expected})")
