<div align="center">

# 🏠 Rentaro

### Modern Property Rental Platform

A Full-Stack Rental Property Management Platform where **Hosts** list rental properties, **Guests** book accommodations, and **Admins** manage the entire platform through a secure dashboard.

---

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-blue?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-purple?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-38B2AC?logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-Backend-green?logo=supabase)
![GitHub](https://img.shields.io/badge/GitHub-Repository-black?logo=github)

</div>

---

# 📌 Overview

Rentaro is a production-style rental platform inspired by modern booking websites.

It supports three user roles:

- 👤 Guest
- 🏡 Host
- 🛡️ Admin

The platform provides a complete booking workflow including authentication, property listing, booking management, approval workflow and admin controls.

---

# ✨ Features

## 👤 Guest

- Browse Rental Properties
- Search Properties
- View Property Details
- Book Property
- Booking Confirmation
- Booking History

---

## 🏡 Host

- Host Registration
- Secure Login
- Add New Property
- Upload Property Images
- Edit Property
- Delete Property
- Booking Management
- Approval Status

---

## 🛡️ Admin

- Secure Admin Login
- Manage Hosts
- Manage Guests
- Manage Properties
- Approve / Reject Listings
- Delete Hosts
- Delete Guests
- Platform Dashboard

---

# 🏗️ Project Architecture

```
                 Guest
                    │
                    │
            Browse Properties
                    │
                    ▼
              Booking Form
                    │
                    ▼
              Supabase Database
                    ▲
                    │
        ┌───────────┴───────────┐
        │                       │
      Host                  Admin
        │                       │
 Add Property          Manage Platform
        │                       │
        └───────────► Database ◄───────────┘
```

---

# 🚀 Tech Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS

## Backend

- Supabase
- PostgreSQL
- Authentication
- Row Level Security (RLS)

## Deployment

- GitHub
- Vercel

---

# 📂 Folder Structure

```
src/
│
├── components/
├── pages/
├── hooks/
├── store/
├── lib/
│
public/
supabase/
```

---

# 🔐 User Roles

| Role | Permissions |
|------|-------------|
| Guest | Browse & Book |
| Host | Add & Manage Properties |
| Admin | Full Platform Control |

---

# ⚙️ Installation

Clone Repository

```bash
git clone https://github.com/sarthakkumar2615-tech/rentaro.git
```

Go to Project

```bash
cd rentaro
```

Install Dependencies

```bash
npm install
```

Run Development Server

```bash
npm run dev
```

---

# 🌍 Future Enhancements

- 💳 Razorpay Integration
- 🗺 Google Maps
- ⭐ Reviews & Ratings
- ❤️ Wishlist
- 🔔 Email Notifications
- 💬 Host-Guest Chat
- 📈 Analytics Dashboard
- 🤖 AI Property Recommendation
- 📱 Progressive Web App (PWA)

---

# 📖 Learning Highlights

This project demonstrates:

- Full Stack Development
- Authentication
- Authorization
- CRUD Operations
- Role Based Access Control
- Database Design
- Business Workflow
- Git & GitHub
- Deployment
- Production Folder Structure

---

# 👨‍💻 Developer

## Sarthak Kumar

GitHub

https://github.com/sarthakkumar2615-tech

---

# ⭐ Support

If you found this project useful,

please consider ⭐ starring the repository.

It motivates future development.

---

<div align="center">

## Thank You 

Made with React • TypeScript • Supabase • Vercel

</div>