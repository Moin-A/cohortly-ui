// Amounts come from the API in paise (₹1 = 100 paise).
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 })

// What a cohort costs to join: "Free" or "₹1,500".
export function priceLabel(pricePaise: number): string {
  return pricePaise === 0 ? 'Free' : rupees.format(pricePaise / 100)
}
