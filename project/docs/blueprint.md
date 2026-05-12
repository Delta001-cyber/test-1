# **App Name**: OrderFlow

## Core Features:

- Dashboard UI with Bento Grid: Modern dark mode dashboard displaying key statistics and order summaries in a visually appealing Bento Grid layout.
- Order Management & Status: View and manage an orders table with capabilities to update order statuses (Pending, Shipped, Delivered), utilizing Firebase Firestore for data.
- New Order Creation: A form for creating new orders, including a dropdown selector for all 58 Algerian Wilayas and automated shipping cost calculation.
- Google & Facebook Auth with Free Trial: Secure user authentication via Google and Facebook, implementing a 7-day free trial that locks dashboard access upon expiry, with user data stored in Firebase Firestore.
- Subscription & Pricing Page: A pricing page displaying three subscription tiers (Monthly, 6 Months, 12 Months) with a 'Best Value' badge for the yearly plan. Manages user subscription data within Firebase Firestore.
- BaridiMob Payment Workflow: Integrated payment option for BaridiMob, displaying a configurable RIP and allowing users to upload transaction receipts to Firebase Storage for verification.
- Automated Edahabia/CIB Payments: Integration with an automated payment gateway (similar to Chargily Pay) for Edahabia and CIB card payments.

## Style Guidelines:

- Primary interactive color: A modern blue (#467EFF), chosen for its clear visibility and professional appeal against dark backgrounds.
- Background color: A deep blue-grey (#191D24), providing a sophisticated dark mode foundation.
- Accent color: A soft, vibrant lavender (#BE99FF), used for secondary highlights, notifications, or less prominent interactive elements to add visual interest.
- Primary font: 'Inter', a grotesque-style sans-serif, offering excellent readability and a modern, objective look for all text, including headlines and body content.
- Modern, line-based icons for a clean and minimalist aesthetic, ensuring clear visual communication without clutter.
- Responsive Bento Grid layout for the main dashboard, ensuring key data and widgets are organized and easily digestible across various screen sizes.
- Subtle and fluid animations for transitions, component state changes, and feedback on user interactions to enhance the modern feel without distracting.