// Currency formatting utilities

export function formatLKR(amount: number): string {
  return `Rs. ${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
}

export function formatSGD(amount: number): string {
  return `S$${amount.toFixed(2)}`
}

export function convertLKRtoSGD(amountLKR: number, exchangeRate: number): number {
  return parseFloat((amountLKR * exchangeRate).toFixed(2))
}

export function convertSGDtoLKR(amountSGD: number, exchangeRate: number): number {
  return parseFloat((amountSGD / exchangeRate).toFixed(2))
}
