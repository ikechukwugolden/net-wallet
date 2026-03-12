

# Crypto Wallet — UI Prototype

A modern, dark-themed crypto wallet prototype with glassmorphism design, showcasing multi-chain support for global users.

## Pages & Features

### 1. Onboarding Flow
- Welcome screen with app branding and "Get Started" button
- Email + OTP signup screen (simulated, no real auth)
- Seed phrase generation screen — display 12 mock words with "Copy" and "I've saved it" confirmation
- Success screen leading to dashboard

### 2. Wallet Dashboard (Home)
- Dark glassmorphism design with gradient accents
- Total portfolio balance prominently displayed (mock data)
- Portfolio change % indicator (24h)
- Quick action buttons: Send, Receive, Buy, Swap
- Token list showing holdings across chains (ETH, BNB, MATIC, USDT, BTC) with logos, balances, and USD values
- Network selector dropdown (Ethereum, BSC, Polygon, etc.)

### 3. Buy Crypto Screen
- Amount input with Naira/USD toggle
- Payment method selector: Card, Apple Pay, Bank Transfer (UI only)
- Crypto selector with search
- Price preview with fees breakdown (showing app transaction fee)
- "Buy" confirmation button

### 4. Send / Receive
- **Send**: Token selector, recipient address input, amount, network fee estimate, confirm screen
- **Receive**: QR code display with wallet address and copy button

### 5. Swap / Cross-Chain Transfer
- From/To token selectors with chain indicators
- Amount input with balance display
- Route preview showing cross-chain path (e.g., ETH on Ethereum → USDT on BSC)
- Estimated fees and time

### 6. Transaction History
- Filterable list of mock transactions (sent, received, swapped, bought)
- Each entry shows: type icon, token, amount, date, status badge, chain

### 7. Settings
- Profile (email display)
- Security: View seed phrase, export private key (mock)
- Networks: List of supported chains with "Add Custom Network" button and form
- Currency display preference (USD, NGN, EUR)

### 8. Crypto Virtual Card (Preview)
- Card visualization with masked number
- "Coming Soon" overlay — teaser for future feature

## Design System
- Dark background with subtle gradients (deep navy/purple)
- Glassmorphism cards with blur and border opacity
- Accent colors: electric blue and green for positive, red for negative
- Smooth animations and transitions
- Mobile-first responsive layout

## Navigation
- Bottom tab bar: Home, Swap, Buy, History, Settings
- All data is mock/simulated with realistic values

