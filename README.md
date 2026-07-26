<div align="center">
  <h1>🩸 Blood Link </h1>
  <p><strong>Real-Time Blood Donation Matchmaking System</strong></p>
  <p>Connecting blood donors with hospitals and patients in urgent need through smart geographic matching.</p>
</div>

![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-Backend-000000?logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-Frontend-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Styling-1572B6?logo=css3&logoColor=white)
![License](https://img.shields.io/badge/License-Proprietary-red)
---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Getting Started](#-getting-started)
- [Screenshots](#-screenshots)
- [Architecture](#-architecture)
- [Folder Structure](#-folder-structure)
- [Future Improvements](#-future-improvements)
- [License](#-license)

## 📋 Overview

**Blood Seek** is a modern, real-time blood donation platform designed to bridge the gap between emergency blood requirements and available donors. By leveraging a smart geographic ranking algorithm, strict health compliance features (like a 90-day cooldown), and a robust trust-scoring system, Blood Seek ensures rapid, reliable, and safe blood supply fulfillment.

## ✨ Key Features

- 📍 **Smart Geographic Matching**: Uses the Haversine formula to find compatible donors within a 30km radius, ranked by distance and reliability.
- 🛡️ **Health & Trust Systems**: Enforces a mandatory 90-day donation cooldown and tracks a trust score based on verified donations to ensure community safety.
- 🚀 **Real-Time Notifications**: Multi-channel alerts (Email & SMS placeholders) to notify nearby compatible donors the moment an emergency request is posted.
- 📱 **Beautiful, Responsive UI**: A mobile-first design with an adaptive light/dark theme, smooth GSAP animations, and an interactive Leaflet.js map.
- 🔒 **Secure Authentication**: OTP-based login and registration system with automated session management.
- 📊 **Admin Dashboard**: Comprehensive platform oversight with real-time stats, user management, and CSV export capabilities.

## 🛠️ Technology Stack

**Frontend**
- HTML5, CSS3, Vanilla JavaScript
- **Mapping:** Leaflet.js
- **Typography:** Google Fonts (DM Serif Display, Plus Jakarta Sans)

**Backend**
- **Server:** Node.js, Express.js
- **Database:** Flat-file JSON (`data.json`) for persistence
- **File Uploads:** Multer (for donor proofs and photos)
- **Emails:** Nodemailer (for OTPs and alerts)

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (Node Package Manager)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/bloodseek.git
   cd bloodseek
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Environment Variables (Optional)**
   You can run the app as-is in demo mode, but for full functionality (like email OTPs), configure your environment:
   ```bash
   export PORT=5000
   export ADMIN_USER=admin
   export ADMIN_PASSWORD=bloodseek2025
   export ADMIN_SECRET=bl-secret-2025
   export GMAIL_USER=your_email@gmail.com
   export GMAIL_PASS=your_app_password
   ```

4. **Start the server**
   ```bash
   npm start
   ```

5. **Access the application**
   - Main User Interface: `http://localhost:5000/bl.html`
   - Admin Dashboard: `http://localhost:5000/admin?secret=bl-secret-2025`

*(Note: If email credentials are not provided, the application runs in Demo Mode and prints OTPs to the server console.)*

## 📸 Screenshots

### Landing Page

![Home](assets/LandingPage.png)

### Map View

![Request](assets/MapView.png)

### Home Page

![Admin](assets/HomePage.png)

## 📂 Folder Structure

```text
BloodLink
│
├── assets/               # README screenshots
├── backend/
│   ├── server.js
│   ├── data.json
│   ├── uploads/
│   └── package.json
│
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── app.js
│   └── style.css
│
├── README.md
└── .gitignore
```

## 🧠 Smart Donor Ranking

The platform uses a proprietary algorithm to rank potential donors for any given request:
```javascript
Score = (distance/100 × 60) + (1 - responseRate/100 × 20) + (cooldownActive × 50)
```
*A lower score indicates a better match. The system prioritizes geographic proximity and historical donor reliability while heavily penalizing donors who are currently in their 90-day health cooldown period.*

## 📄 License

This project is licensed under a **PROPRIETARY** license. All rights reserved.