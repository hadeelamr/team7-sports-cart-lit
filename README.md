# PULSE7 - Cart & Checkout Microfrontend

This repository contains the **Cart & Checkout** microfrontend for the PULSE7 sporting goods and fitness e-commerce project.

## Role

**Cart & Checkout**

This component is responsible for:

- Shopping cart
- Quantity updates
- Remove item
- Order summary
- Shipping and address step
- Delivery method selection
- Mocked payment
- Order confirmation

## Framework

- **Lit**
- **Material Web**
- **Vite**

## Main Features

### Cart
- Displays selected products
- Increase/decrease quantity
- Remove products
- Dynamic subtotal and total
- Checkout flow
- Discount code UI

### Shipping
- Full name
- Email
- Phone number
- Country
- City
- Postal code
- Street address
- Standard delivery
- Express delivery
- Dynamic shipping cost
- Order summary

### Payment
- Credit Card
- PayPal
- Cash on Delivery
- Mocked payment flow
- Dynamic order summary

> No real payment transaction is processed.

### Confirmation
- Order confirmation message
- Order number
- Estimated delivery
- Selected payment method
- Selected delivery method
- Order items and total
- View Order details

## Checkout Flow

Cart → Shipping → Payment → Confirmation

## Components

The project uses reusable Lit Web Components, including:

- `cart-item`
- `cart-page`
- `shipping-page`
- `payment-page`
- `confirmation-page`
- `checkout-steps`
- `app-header`
- `app-footer`

## Exposed Events

The microfrontend uses custom events for communication between components.

- `quantity-change`
- `remove-item`
- `go-to-shipping`
- `back-to-cart`
- `go-to-payment`
- `back-to-shipping`
- `place-order`
- `continue-shopping`

## Live URL

https://poetic-hamster-c57a1c.netlify.app

## Repository

https://github.com/hadeelamr/team7-sports-cart-lit

## Run Locally

Install dependencies:

```bash
npm install
