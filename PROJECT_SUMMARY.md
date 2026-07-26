# 🩸 BloodLink v2.0 - Complete Project Summary

**Project Name:** BloodLink (Blood-link)  
**Version:** 2.0.0  
**Repository Location:** `c:\Users\ayush\OneDrive\Desktop\files07\Blood-link`  
**License:** PROPRIETARY  

---

## 📋 PROJECT OVERVIEW

BloodLink is a **real-time blood donation matchmaking system** designed to connect blood donors with hospitals and patients in urgent need of blood. It leverages GPS-based matching, smart ranking algorithms, and multi-channel notifications to enable rapid blood supply fulfillment across multiple Indian cities.

**Primary Use Cases:**
- Emergency blood request posting (hospitals/patients)
- Donor profile registration with blood group verification
- Smart geographic matching & ranking of nearby donors
- Real-time notifications via email & SMS
- Trust scoring & donor reputation management
- Admin dashboard for platform oversight
- Analytics on blood scarcity and demand

---

## 🏗️ ARCHITECTURE & TECH STACK

### **Tech Stack Summary**

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Backend** | Node.js + Express | 4.18.2 | REST API server |
| **Runtime** | Node.js | Latest | JavaScript execution |
| **Database** | JSON File (data.json) | N/A | Flat-file data persistence |
| **File Uploads** | Multer | 1.4.5-lts.1 | File handling (proofs, photos) |
| **Email Service** | Nodemailer | 8.0.2 | OTP & alert notifications |
| **Utilities** | UUID | 9.0.0 | Unique identifier generation |
| **CORS** | cors | 2.8.5 | Cross-origin request handling |
| **Frontend** | HTML5 + CSS3 + Vanilla JS | - | Client interface |
| **Mapping** | Leaflet.js | 1.9.4 | Geographic visualization |
| **Fonts** | Google Fonts (DM Serif Display, Plus Jakarta Sans) | - | Typography |

### **Project Dependencies (package.json)**

```json
{
  "name": "bloodlink",
  "version": "1.0.0",
  "description": "BloodLink — Real-Time Blood Donation Matchmaking System",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node server.js"
  },
  "keywords": ["blood", "donation", "matchmaking", "healthcare", "emergency", "GPS"],
  "license": "PROPRIETARY",
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "multer": "^1.4.5-lts.1",
    "nodemailer": "^8.0.2",
    "uuid": "^9.0.0"
  }
}
```

### **Directory Structure**

```
Blood-link/
├── server.js              # Main Express server (1200+ lines)
├── bl.html               # Main donor/user UI (React-like vanilla JS app)
├── admin.html            # Admin dashboard interface
├── data.json             # Persistent JSON database
├── package.json          # NPM dependencies
├── package-lock.json     # Dependency lock file
├── README.md             # Basic README
├── uploads/              # File storage for proofs & photos
├── node_modules/         # Dependencies
└── .git/                 # Git version control
```

---

## 🔌 BACKEND ARCHITECTURE

### **Core Server (server.js)**

**Key Details:**
- **Port:** 5000 (configurable via `PORT` env var)
- **Framework:** Express.js with middleware stack
- **Entry Point:** `node server.js`
- **Admin Route:** `/admin?secret=<ADMIN_SECRET>`
- **Admin Credentials:** `admin` / `bloodlink2025` (env-configurable)

### **Key Middleware**

1. **CORS Middleware**
   - Allows all origins: `origin: '*'`
   - Methods: GET, POST, PUT, PATCH, DELETE
   - Limit: 2MB for JSON/URL-encoded bodies

2. **Logging Middleware**
   - Logs all requests with timestamp and method
   - Format: `[HH:MM:SS] METHOD PATH`

3. **Request Rate Limiting**
   - Sliding window per IP address
   - Configurable limits per endpoint (5-30 req/min typical)
   - Returns 429 when exceeded

4. **File Upload Handling**
   - Multer disk storage
   - Destination: `./uploads/` directory
   - Max file size: 5MB
   - Allowed formats: `.jpg`, `.jpeg`, `.png`, `.pdf`
   - Filename: `${Date.now()}_${uuid().slice(0,8)}${ext}`

---

## 📊 DATABASE STRUCTURE

### **Storage Format**
- **Type:** JSON file (`data.json`)
- **Location:** Root directory
- **Format:** Readable JSON with 2-space indentation
- **Load Strategy:** Loaded on server start, merged with defaults
- **Persistence:** File write after each modification

### **Core Data Collections**

#### **1. Donors Collection**
```javascript
{
  id: "BL-KA-001",              // State+sequential ID
  name: "Ayush Raj",
  bloodGroup: "O+",
  gender: "Male",
  age: 20,
  phone: "7543020696",           // Indian format: 10 digits
  email: "email@example.com",
  lat: 12.907921,                // GPS latitude
  lng: 77.559588,                // GPS longitude
  address: "Full address",
  city: "Bengaluru",
  state: "Karnataka",
  available: true,               // Current availability status
  phoneVerified: true,
  lastDonated: "2026-03-21",    // Date string (ISO format partial)
  cooldownUntil: "2026-06-20",   // 90-day cooldown after donation
  responseRate: 100,             // Percentage (0-100)
  totalResponses: 0,
  totalDonations: 0,
  emergencyContact: {
    name: "Contact Name",
    phone: "9572698870",
    relation: "Parent"
  },
  reportCount: 0,
  flagged: false,                // Flagged by admin or auto-flagged
  registeredAt: "2026-03-17T18:19:12.154Z",
  updatedAt: "2026-03-21T10:20:16.676Z",
  proofFile: {                   // Blood group proof document
    filename: "1773771552150_fa9054f3.png",
    originalname: "Screenshot 2026-02-22 161450.png",
    size: 349637,
    mimetype: "image/png"
  },
  photoFile: null                // Optional donor photo
}
```

#### **2. Blood Requests Collection**
```javascript
{
  id: "uuid",
  patientName: "Patient Name",
  bloodGroup: "O+",
  hospital: "Hospital Name",
  contactPhone: "9876543210",
  unitsNeeded: 2,
  urgency: "critical",           // "critical", "urgent", "moderate"
  message: "Additional details",
  lat: 25.5941,                  // Request location
  lng: 85.1376,
  city: "Patna",
  postedAt: "2026-03-21T...",
  expiresAt: "2026-03-21T...",   // Auto-expires after 6 hours
  fulfilled: false,
  fulfilledAt: null,
  fulfilledBy: null,
  responses: [                   // Array of donor pledges
    {
      donorId: "BL-KA-001",
      donorName: "Donor Name",
      donorPhone: "9876543210",
      donorBloodGroup: "O+",
      respondedAt: "..."
    }
  ],
  postedById: "uuid",            // User/donor who posted
  postedByName: "Name",
  postedByPhone: "...",
  postedByDonorId: "uuid",
  reportCount: 0,
  flagged: false,
  requestReports: [],            // Reports flagging as suspicious
  donorConfirmations: [          // Trust confirmation responses
    {
      donorId: "...",
      donorName: "...",
      genuine: true,             // Did donor actually donate?
      confirmedAt: "..."
    }
  ]
}
```

#### **3. Users Collection (Non-donors)**
```javascript
{
  id: "uuid",
  phone: "9876543210",
  name: "User Name",
  age: 30,
  city: "Bengaluru",
  email: "user@example.com",
  idProofFile: "filename.ext",   // Optional ID proof
  registeredAt: "...",
  type: "user"                   // Not a blood donor
}
```

#### **4. Sessions Collection**
```javascript
{
  token: "hex-string-64-chars",  // Bearer token
  donorId: "BL-KA-001",          // OR userId
  userId: "uuid",                // Mutually exclusive
  createdAt: "..."               // Expires after 30 days
}
```

#### **5. Admin Sessions**
```javascript
{
  token: "hex-string",
  createdAt: "...",              // Expires after 8 hours
}
```

#### **6. OTP Records (Temporary)**
```javascript
{
  phone: "9876543210",
  otp: "123456",                 // 6-digit code
  createdAt: "...",              // Expires after 5 minutes
  purpose: "verify|login|register"
}
```

#### **7. Hospitals (Master Data)**
```javascript
{
  id: "h1",
  name: "Hospital Name",
  address: "Full address",
  phone: "Phone number",
  lat: 25.6186,
  lng: 85.1527,
  type: "hospital|bloodbank",
  city: "City Name",
  state: "State Name"
}
```

**Pre-loaded Hospitals:**
- Patna (Bihar): 5 facilities
- Bengaluru (Karnataka): 12 facilities
- Delhi: 2 facilities
- Mumbai (Maharashtra): 2 facilities

#### **8. Cities (Master Data)**
```javascript
{
  id: "c1",
  name: "Patna",
  state: "Bihar",
  lat: 25.5941,
  lng: 85.1376
}
```

#### **9. Additional Collections**
- **searchHistory:** Recent searches with results
- **donorHistory:** Historical donor actions
- **reports:** Donor/request reports for trust system
- **savedAlerts:** User-saved search alerts
- **drafts:** Temporary unsaved request drafts
- **stats:** Platform statistics (totalRegistrations, totalSearches, etc.)
- **stateCounters:** Donor ID sequence counters per state

---

## 🔐 AUTHENTICATION & AUTHORIZATION

### **Session Management System**

1. **Donor Sessions (Bearer Token)**
   - Generated via `mkSession(donorId)`
   - 32-byte random hex string
   - Validity: 30 days from creation
   - Auto-purged when accessed after expiry
   - Retrieved via `getSessionDonor(authHeader)`

2. **User Sessions (Bearer Token)**
   - Same mechanism as donor sessions
   - Can reference either `userId` or `donorId`
   - Retrieved via `getSessionUser(authHeader)`

3. **Admin Sessions**
   - Generated via `mkAdminSession()`
   - Validity: 8 hours from creation
   - Hard-coded credentials checked against `ADMIN_USER` & `ADMIN_PASSWORD`
   - Environment variable: `ADMIN_SECRET` for route protection

### **Authentication Flow**

```
1. User/Donor Registration → No auth required
2. OTP Request (phone) → No auth required
3. OTP Verification → No auth required
4. Login Request (phone) → No auth required
5. Login Verification (OTP) → Returns session token
6. Subsequent API calls → Include token as Bearer in Authorization header
7. Middleware (requireDonor, requireUser) → Validates token & sets req.donor/req.currentUser
```

### **Authorization Levels**

- **Public:** `/api/health`, `/api/stats`, `/api/donors`, `/api/hospitals`, `/api/cities`, etc.
- **Authenticated Donor:** `/api/donors/profile`, `/api/donors/availability`, `/api/donors/photo`
- **Authenticated User:** `/api/requests` (POST), `/api/requests/mine`
- **Admin Only:** `/api/admin/*`, CSV exports, donor flagging

---

## 📡 API ENDPOINTS

### **Health & Info**

| Method | Endpoint | Auth | Returns |
|--------|----------|------|---------|
| GET | `/api/health` | None | Server status, version, counts |
| GET | `/api/stats` | None | Platform statistics |
| GET | `/api/cities` | None | List of supported cities |
| GET | `/api/compatibility` | None | Blood type compatibility matrix |

### **Donor Management**

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/donors/register` | None | Register new donor with proof file |
| GET | `/api/donors` | None | List all non-flagged donors |
| GET | `/api/donors/search` | None | Search with filters (blood type, location, compatibility) |
| GET | `/api/donors/profile/:phone` | None | Get specific donor profile |
| PATCH | `/api/donors/availability` | None | Toggle availability (enforces cooldown) |
| POST | `/api/donors/photo` | Donor | Upload donor photo (base64) |
| DELETE | `/api/donors/photo` | Donor | Delete donor photo |

### **Blood Requests**

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/requests` | User | Post new blood request |
| GET | `/api/requests` | None | List active blood requests |
| GET | `/api/requests/mine` | User | Get user's own requests |
| POST | `/api/requests/:id/respond` | User | Pledge to donate for request |
| PATCH | `/api/requests/:id/fulfill` | None | Mark request fulfilled |
| GET | `/api/requests/:id/confirm` | None | Confirm donation genuineness (email link) |

### **Hospitals & Analytics**

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/hospitals` | None | List hospitals (sorted by distance) |
| GET | `/api/analytics/scarcity` | None | Blood scarcity by blood type |
| GET | `/api/analytics/cities` | None | City-wise donor & request stats |

### **User Authentication**

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/users/register` | None | Register basic user profile |
| POST | `/api/otp/send` | None | Generate & send OTP |
| POST | `/api/otp/verify` | None | Verify OTP |
| POST | `/api/auth/login/request` | None | Request login OTP |
| POST | `/api/auth/login/verify` | None | Verify login & return token |
| POST | `/api/auth/logout` | Auth | Invalidate session |
| GET | `/api/auth/me` | Auth | Get current authenticated user |
| PATCH | `/api/auth/profile` | Donor | Update donor email/address |

### **Trust & Reporting**

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/users/:id/trust` | None | Get trust score |
| POST | `/api/reports` | None | Report suspicious donor |
| POST | `/api/requests/:id/report` | None | Report suspicious request |

### **Alerts & Drafts**

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/alerts/save` | None | Save search alert |
| DELETE | `/api/alerts/save` | None | Remove saved alert |
| POST | `/api/draft` | None | Save draft request |
| GET | `/api/draft/:phone` | None | Retrieve draft |
| DELETE | `/api/draft/:phone` | None | Delete draft |

### **History & Export**

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/history/donors` | None | Donor registration history |
| GET | `/api/history/searches` | None | Search history |
| DELETE | `/api/history/clear` | None | Clear history (by type) |
| GET | `/api/export/donors` | Admin | CSV export of all donors |
| GET | `/api/export/requests` | Admin | CSV export of all requests |

### **Admin Management**

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/admin/login` | None | Admin login with credentials |
| GET | `/api/admin/dashboard` | Admin | Dashboard with all stats |
| GET | `/api/admin/donors` | Admin | All donors + reports |
| GET | `/api/admin/users` | Admin | All user profiles |
| GET | `/api/admin/requests-all` | Admin | All requests (including expired) |
| PATCH | `/api/admin/donors/:id/flag` | Admin | Flag/unflag donor |
| DELETE | `/api/admin/donors/:id` | Admin | Delete donor |
| PATCH | `/api/admin/requests/:id` | Admin | Update request status/flags |

---

## 🔑 KEY FEATURES

### **1. Smart Donor Ranking Algorithm**

```javascript
Score = (distance/100 × 60) + (1 - responseRate/100 × 20) + (cooldownActive × 50)
// Lower score = better match
// Factors:
// - Geographic proximity (60 points)
// - Donor reliability (20 points)
// - Cooldown status (50 point penalty if active)
```

### **2. Blood Compatibility Matrix (COMPAT)**

```
O- (Universal Donor)  → Receives from O-
O+ (Best Donor)       → Receives from O-, O+
A- / A+               → Compatible with O variants & A
B- / B+               → Compatible with O variants & B
AB- (Universal Receiver) → Receives from O-, A-, B-, AB-
AB+ (Universal Receiver) → All types
```

### **3. Multi-City Support**

- Patna (Bihar): 5 cities covered
- Bengaluru (Karnataka): Primary testing hub
- Delhi, Mumbai, Gaya, Muzaffarpur, Ranchi

### **4. State-Based Donor ID Generation**

- Format: `BL-{STATE_CODE}-{SEQ}`
- Example: `BL-KA-001` (Karnataka donor #1)
- 28 Indian states + union territories mapped to 2-letter codes

### **5. OTP-Based Authentication**

- 6-digit OTP, valid for 5 minutes
- Purposes: `verify`, `login`, `register`
- Delivery: Email via Gmail (Nodemailer) or console in demo mode
- Prevents brute force: Rate-limited (5-10 per minute per phone)

### **6. 90-Day Cooldown System**

- After marking unavailable (donation), 90-day mandatory cooldown
- Enforced at availability toggle: Can't enable if cooldown active
- Days remaining calculated on API response
- Prevents multiple donations within health guidelines

### **7. Trust Scoring System**

For each blood request:
- Donors confirm if they actually donated
- Requester gets `genuine++` or `suspicious++` vote
- Total trust score: `genuine_count / (genuine_count + suspicious_count) × 100`
- Auto-flag requesters with multiple suspicious reports

### **8. Auto-Flagging System**

- **Donors:** Flagged after 3 reports, excluded from search results
- **Requests:** Flagged & fulfilled after 3 reports, requester flagged
- Flagged records show indicator but aren't deleted

### **9. Auto-Expiry System**

- Blood requests auto-expire after 6 hours if not fulfilled
- Runs every 15 minutes
- Requester notified via email
- Request marked `fulfilled: true` with expiry reason

### **10. Geographic Matching**

- Haversine formula for distance calculation
- Search filters: Blood type, city, location radius
- Returns donors sorted by distance + ranking score
- Notifications sent to nearby donors within 30km

### **11. Multi-Channel Notifications**

- **Email:** Primary channel (OTP, urgent alerts, confirmations)
- **Console Logging:** Demo mode alternative
- **HTML Templates:** Branded, styled email templates
- **Fallback:** OTP printed to server console if email disabled

### **12. Search History & Analytics**

- Every search saved with device location, filters, results
- Search history capped at 200 most recent
- Analytics endpoints show demand by blood type & city
- Admin can download donor/request history as CSV

---

## 📱 FRONTEND ARCHITECTURE

### **Main UI (bl.html)**

**Technology Stack:**
- Vanilla JavaScript (no framework)
- Leaflet.js for map rendering
- Google Fonts (responsive typography)
- Adaptive light/dark theme system
- Fully responsive (mobile-first design)

**Key Sections:**
1. **Header:** Sticky navigation with theme toggle
2. **Authentication:** Login/Register with OTP flow
3. **Donor Dashboard:** Profile, availability, donations history
4. **Search Interface:** Filter by blood type, city, map view
5. **Request Posting:** Form to create blood requests
6. **Request Feed:** Browse active requests, pledge donations
7. **Analytics:** Blood scarcity, city stats
8. **Settings:** Profile editing, saved alerts

**Key Animations:**
- Fade-up entrance: 0.42s cubic-bezier
- Heartbeat animation for urgent items
- Pulse-ring for active requests
- AURA-style letter fly-in effects
- Shimmer loading animations

**Theme System:**
```css
Light theme (default):
- Background: #FAF7F2 (warm cream)
- Text: #1A1207 (dark brown)
- Accent: #BE123C (crimson)

Dark theme:
- Background: #121212 (standard dark)
- Text: #F2F2F7 (light gray)
- Accent: #FB3F5C (vibrant crimson)
```

### **Admin Dashboard (admin.html)**

**Sections:**
1. **Login:** Username/password authentication
2. **Sidebar:** Navigation with quick stats
3. **Dashboard:** KPIs, blood distribution, recent activity
4. **Donor Management:** View, flag, delete donors
5. **Request Management:** View, fulfill, flag requests
6. **Reports:** Trust scores, reported donors/requests
7. **Export:** CSV downloads of donors/requests

**Features:**
- Real-time stats (donors, requests, fulfillment rate)
- Blood group distribution chart
- Recent activity feed
- Flagged accounts management
- Modal detail views
- Toast notifications

---

## 🔄 DATA FLOW & REQUEST LIFECYCLE

### **Blood Request Lifecycle**

```
1. User/Donor posts request
   ├─ Validates all fields
   ├─ Generates unique UUID
   ├─ Stores in db.bloodRequests
   ├─ Finds compatible donors within 30km
   └─ Sends urgent emails to nearby donors

2. Donors respond to request
   ├─ Pledge recorded in request.responses[]
   ├─ Requester notified via email with donor details
   └─ Donor's responseRate tracked

3. Request marked fulfilled
   ├─ Requester or admin marks done
   ├─ Pledged donors emailed for confirmation
   ├─ Track: genuine vs. suspicious confirmations
   └─ livesImpacted stat incremented

4. Trust confirmation
   ├─ Donors click email link: "Did you donate?"
   ├─ Genuine votes → Boost requester's trust
   ├─ Suspicious votes → Flag requester
   └─ Data stored in donorConfirmations[]

5. Auto-expiry (if not fulfilled within 6 hours)
   ├─ Marked fulfilled automatically
   ├─ Requester notified
   └─ Request removed from active list
```

### **Donor Registration Lifecycle**

```
1. OTP request → Generate & send 6-digit code
2. OTP verify → Validate code within 5 minutes
3. Donor registration
   ├─ Upload blood group proof file
   ├─ Provide emergency contact
   ├─ Set location (GPS coordinates)
   └─ Generate state-based donor ID
4. Profile active → Available in search
5. Can toggle availability ↔ (enforces cooldown)
```

---

## ⚙️ VALIDATION & CONSTRAINTS

### **Phone Number Validation**
```javascript
Rule: /^[6-9]\d{9}$/
- Must be 10 digits (Indian standard)
- First digit: 6-9 (mobile prefix)
- Example: 7543020696 ✓
```

### **Blood Group Validation**
```javascript
Valid: ['A+','A-','B+','B-','AB+','AB-','O+','O-']
```

### **Age Constraints**
```javascript
Donors: 18–65 years
Users: 16–80 years
```

### **Email Validation**
```javascript
Rule: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
```

### **Gender Options**
```javascript
['Male','Female','Other']
```

### **Urgency Levels**
```javascript
['critical','urgent','moderate']
```

---

## 🚀 INSTALLATION & DEPLOYMENT

### **Installation Steps**

```bash
# 1. Navigate to project directory
cd Blood-link

# 2. Install dependencies
npm install

# 3. Set environment variables (optional)
export PORT=5000
export ADMIN_USER=admin
export ADMIN_PASSWORD=bloodlink2025
export ADMIN_SECRET=bl-secret-2025
export GMAIL_USER=your_email@gmail.com
export GMAIL_PASS=your_app_password

# 4. Start server
npm start
# or
node server.js

# 5. Access application
# Main UI: http://localhost:5000/bl.html
# Admin: http://localhost:5000/admin?secret=bl-secret-2025
# API: http://localhost:5000/api/*
```

### **Environment Variables**

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | 5000 | Server port |
| `ADMIN_USER` | admin | Admin username |
| `ADMIN_PASSWORD` | bloodlink2025 | Admin password |
| `ADMIN_SECRET` | bl-secret-2025 | Route protection token |
| `GMAIL_USER` | (none) | Gmail account for sending OTPs |
| `GMAIL_PASS` | (none) | Gmail app password |

### **Demo Mode**

When email credentials not set:
- OTPs printed to console instead
- All functionality works
- `emailOn()` returns false
- API includes `demo: true` in responses

---

## 📊 DATABASE PERSISTENCE

### **File Location**
- Path: `./data.json` (relative to server directory)
- Format: Human-readable JSON (2-space indent)
- Created automatically on first run with defaults

### **Data Merging Strategy**
```javascript
1. Load existing data.json
2. For each collection in DEFAULT_DB:
   - If not in loaded data, add defaults
   - Special case: hospitals always overridden from defaults
3. Save merged data
```

### **Collection Limits (Auto-Trim)**
- `sessions[]`: Max 1000 (oldest removed)
- `otps[]`: Max 500 (oldest removed)
- `searchHistory[]`: Max 200 (oldest removed)
- `donorHistory[]`: Max 500 (oldest removed)
- `savedAlerts[]`: Max 500 (oldest removed)
- `bloodRequests[]`: Max 200 (oldest removed)

---

## 🛡️ SECURITY FEATURES

### **Rate Limiting**
- Per-endpoint configuration (5-30 requests per minute typical)
- Per-IP address windowing
- Returns 429 Too Many Requests when exceeded
- OTP endpoints: 10 per minute
- Login endpoints: 5-20 per minute

### **File Upload Protection**
- Sandbox directory: `./uploads/`
- File size cap: 5MB
- Type whitelist: `.jpg`, `.jpeg`, `.png`, `.pdf`
- Renamed on upload: `${timestamp}_${uuid}.ext`

### **Session Management**
- 64-character hex tokens (32 bytes random)
- Donor/User tokens: 30-day expiry
- Admin tokens: 8-hour expiry
- Auto-deleted on expiry check
- Bearer token format: `Authorization: Bearer <token>`

### **OTP Security**
- 6-digit numeric code
- 5-minute expiry
- Stored temporarily in memory
- Can't verify wrong OTP
- Auto-deleted after verification

### **Admin Protection**
- Secret token required to access `/admin` route
- Hard-coded credentials validation
- 8-hour session timeout
- Separate admin session management

---

## 📈 PERFORMANCE CHARACTERISTICS

### **Haversine Distance Calculation**
```javascript
// O(1) - Constant time per distance check
Function: hav(lat1,lng1,lat2,lng2)
Returns: Distance in kilometers (2 decimal places)
```

### **Search Algorithm**
```javascript
1. Filter by blood type (O) & compatibility (O)
2. Sort by distance (Haversine)
3. Rank by: distance + response rate + cooldown
4. Return top results (no pagination)
```

### **Memory Usage**
- Entire DB loaded into memory
- Capped collection sizes prevent unbounded growth
- No indexing / query optimization needed
- Suitable for: ~5000 donors, ~1000 active requests

### **Concurrency Model**
- Single-threaded Node.js event loop
- All operations async-safe
- File I/O happens synchronously (saveDB)
- Not suitable for >1000 concurrent connections

---

## 🔍 TESTING & SAMPLE DATA

### **Pre-Loaded Master Data**

**Sample Donor (data.json):**
```javascript
{
  "id": "BL-KA-001",
  "name": "Ayush Raj",
  "bloodGroup": "O+",
  "age": 20,
  "phone": "7543020696",
  "city": "Bengaluru",
  "available": true,
  "registeredAt": "2026-03-17T18:19:12.154Z"
}
```

**Hospitals Pre-Loaded:**
- 21 hospitals across 4 major cities
- GPS coordinates for map rendering
- Phone numbers for contact

**Cities Pre-Loaded:**
- Patna, Gaya, Muzaffarpur, Bhagalpur (Bihar)
- Ranchi (Jharkhand)
- Bengaluru (Karnataka)
- Delhi, Mumbai, etc.

### **Admin Credentials**
- **Username:** `admin`
- **Password:** `bloodlink2025`
- **Admin Secret:** `bl-secret-2025` (for `/admin` route)

---

## 📝 LOGGING & DEBUGGING

### **Server Console Logs**

```
✅ New Donor: [name] ([blood group]) — [phone]
🔑 OTP [purpose] → [phone]: [code]
🆘 [blood group] for [patient] @ [hospital] — [count] notified
📧 Sent → [email]
🚩 [donor_name] auto-flagged
⏰ Auto-expired: [patient] ([blood group])
```

### **Request Logging**
```
[HH:MM:SS] METHOD /api/path
Example: [14:32:45] POST /api/requests
```

### **Demo Mode Indicators**
- Email logs as: `📧 [DEMO] → email: subject`
- OTPs logged when gmail not configured
- API includes `test: true` in health endpoint

---

## 🎯 FUTURE ENHANCEMENT OPPORTUNITIES

1. **Database:** Migrate to MongoDB/PostgreSQL for scalability
2. **Real-time Updates:** WebSocket for live notifications
3. **SMS Integration:** Twilio for SMS OTP delivery
4. **Payment Integration:** Razorpay for donor incentives
5. **ML Matching:** Predictive donor-request matching
6. **Mobile App:** React Native or Flutter
7. **Microservices:** Separate auth, notification, search services
8. **Caching:** Redis for hot data (popular donors, active requests)
9. **CDN:** CloudFront for static assets
10. **Analytics:** Elasticsearch + Kibana for deep insights

---

## 📞 CONTACT & SUPPORT

- **Project Owner:** BloodLink Team
- **License:** PROPRIETARY
- **Email Configuration:** Requires Gmail app password (optional)
- **Support:** Admin credentials required for management

---

## 🎓 DOCUMENTATION STANDARDS

- **API Responses:** JSON with `{success: boolean, ...data}`
- **Error Format:** `{success: false, message: "reason"}`
- **Timestamps:** ISO 8601 format (`2026-03-21T18:19:12.154Z`)
- **Phone Format:** 10-digit Indian mobile (no dashes/spaces)
- **Coordinates:** Decimal latitude/longitude (6 decimals)

---

## ✅ VALIDATION CHECKLIST FOR AI AGENTS

Before working on this project, verify:

- [ ] Server starts without errors: `npm start`
- [ ] Health endpoint accessible: `GET /api/health`
- [ ] Admin login works: POST `/api/admin/login`
- [ ] File uploads to `./uploads/`
- [ ] `data.json` exists and is valid JSON
- [ ] Port 5000 available (or configured via `PORT` env var)
- [ ] All dependencies installed: `npm install`
- [ ] Rate limiting active on endpoints
- [ ] Session tokens expire correctly
- [ ] OTP validation enforces 5-minute window

---

**Generated:** April 2, 2026  
**Project Path:** `c:\Users\ayush\OneDrive\Desktop\files07\Blood-link`  
**Last Updated:** Server.js v2.0 (1200+ lines), Frontend responsive HTML5, Admin Dashboard
