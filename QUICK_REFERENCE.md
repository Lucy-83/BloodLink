# 🩸 BloodLink — Quick Reference Card

## PROJECT AT A GLANCE

**Name:** BloodLink v2.0 | **Type:** Real-time Blood Donation Matchmaking | **Status:** Production-Ready

### Core Stats
- **Backend:** Node.js + Express (1200+ LOC in server.js)
- **Frontend:** Vanilla JS + Leaflet.js (responsive HTML5 based UI)
- **Database:** JSON file (data.json) | Auto-persisted
- **Port:** 5000 | **Run:** `npm start`
- **Dependencies:** 5 core packages (express, multer, nodemailer, uuid, cors)

---

## TECH STACK MATRIX

| Layer | Tech | Version | Notes |
|-------|------|---------|-------|
| **Runtime** | Node.js | Latest | Single-threaded event loop |
| **API Server** | Express | 4.18.2 | RESTful, CORS enabled |
| **File Upload** | Multer | 1.4.5-lts.1 | 5MB max, storage in ./uploads/ |
| **Email** | Nodemailer | 8.0.2 | Gmail SMTP, demo mode fallback |
| **Utilities** | UUID | 9.0.0 | Unique request/session IDs |
| **Frontend** | HTML5+CSS3+JS | - | Leaflet.js for maps, Google Fonts |
| **Theme** | Adaptive Dark/Light | - | CSS variables, minimal framework |

---

## KEY ENTITIES & RELATIONSHIPS

```
Donor (registered blood donor)
├── BloodGroup (blood type)
├── Location (lat/lng + city)
├── State (for ID generation)
├── ProofFile (blood group verification)
├── CooldownUntil (90-day post-donation)
└── TrustScore (genuine/suspicious votes)

BloodRequest (urgent need posting)
├── PatientName
├── BloodGroup
├── Hospital + ContactPhone
├── Urgency (critical/urgent/moderate)
├── Location (lat/lng + city)
├── Responses[] (pledged donors)
├── DonorConfirmations[] (trust votes)
└── AutoExpiry (6 hours if unfulfilled)

User (hospital/requester account)
├── Phone (primary identifier)
├── Email (notifications)
├── Name + City
└── TrustScore (for requests they post)
```

---

## CRITICAL ALGORITHMS

### Smart Donor Ranking
```
Score = (distance/100 × 60) + (1-responseRate × 20) + (cooldownActive × 50)
// Low = good match. Returns top results sorted by score.
```

### Haversine Distance (GPS)
```
Calculates km between (lat1,lng1) and (lat2,lng2)
Used for: Geographic search, nearby donor finding (30km radius)
```

### State-Based Donor ID
```
Format: BL-{STATE_CODE}-{SEQ}
Example: BL-KA-001 (Karnataka donor #1)
Used for: Tracking donors by state, sequential numbering
```

### Auto-Expiry (Cron)
```
Runs every 15 minutes
If(request age > 6 hours AND not fulfilled)
  → Mark fulfilled, send expiry email, remove from active list
```

### Trust Scoring
```
For each blood request:
  - Donors confirm: "Did you donate? Yes/No"
  - Genuine votes increment requester.trustScore.genuine
  - Suspicious votes increment requester.trustScore.suspicious
  - Auto-flag if 3+ suspicious reports
Score % = (genuine / (genuine + suspicious)) × 100
```

---

## AUTHENTICATION FLOW

```
1. POST /api/otp/send {phone, purpose}
   → Generate 6-digit OTP, store 5-min expiry
   → Send via email or console

2. POST /api/otp/verify {phone, otp}
   → Validate within 5 minutes
   → Delete OTP record

3. POST /api/auth/login/request {phone}
   → Check if donor/user exists
   → Generate login OTP

4. POST /api/auth/login/verify {phone, otp}
   → Return 30-day session token
   → Token = 32-byte crypto.randomBytes().toString('hex')

5. All subsequent calls: Authorization: Bearer {token}
```

**Session Expiry:**
- Donor/User: 30 days
- Admin: 8 hours
- OTP: 5 minutes
- Auto-deleted on access attempt after expiry

---

## VALIDATION RULES

| Field | Rule | Example |
|-------|------|---------|
| Phone | `/^[6-9]\d{9}$/` | 7543020696 ✓ |
| Email | `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` | user@example.com ✓ |
| Age (Donor) | 18–65 | Any int in range |
| Age (User) | 16–80 | Any int in range |
| Blood Group | One of 8 types | O+, A-, AB+, etc. |
| Urgency | critical/urgent/moderate | critical ✓ |
| Gender | Male/Female/Other | Female ✓ |

---

## API ENDPOINTS CHEAT SHEET

### Public Endpoints
```
GET /api/health              → Server status
GET /api/stats               → Platform stats
GET /api/cities              → List cities
GET /api/donors              → All donors
GET /api/requests            → Active requests
GET /api/hospitals?lat&lng   → Nearby hospitals
GET /api/analytics/scarcity  → Blood demand by type
```

### Authentication
```
POST /api/otp/send           → Send OTP
POST /api/otp/verify         → Verify OTP
POST /api/auth/login/request → Request login OTP
POST /api/auth/login/verify  → Verify & get token
POST /api/auth/logout        → Invalidate token
GET  /api/auth/me            → Current user (Auth needed)
```

### Donor
```
POST /api/donors/register          → New donor with proof file
GET  /api/donors/search?blood&city → Search with filters
PATCH /api/donors/availability     → Toggle available
GET  /api/donors/profile/:phone    → Profile view
POST /api/donors/photo             → Upload photo (base64)
```

### Blood Requests
```
POST /api/requests          → Create new request (Auth needed)
POST /api/requests/:id/respond    → Pledge to donate
PATCH /api/requests/:id/fulfill   → Mark fulfilled
GET  /api/requests/:id/confirm    → Trust confirmation (email link)
```

### Admin
```
POST /api/admin/login       → Get admin session
GET  /api/admin/dashboard   → Overview + stats
GET  /api/admin/donors      → All donors + reports
PATCH /api/admin/donors/:id/flag  → Flag donor
DELETE /api/admin/donors/:id      → Delete donor
PATCH /api/admin/requests/:id     → Update request
GET  /api/export/donors     → CSV export
```

---

## DATABASE COLLECTIONS

| Collection | Purpose | Key Fields |
|-----------|---------|-----------|
| `donors[]` | Registered blood donors | id, phone, bloodGroup, lat/lng, cooldownUntil |
| `bloodRequests[]` | Active requests | id, bloodGroup, hospital, responses[], fulfilled |
| `users[]` | Non-donor accounts | id, phone, type:'user' |
| `sessions[]` | Active auth tokens | token, donorId/userId, createdAt |
| `otps[]` | Temp OTP records | phone, otp, purpose, createdAt |
| `hospitals[]` | Master hospital data | id, name, phone, lat/lng, type |
| `cities[]` | Supported cities | id, name, state, lat/lng |
| `reports[]` | Flagged accounts | donorId, reason, reportedBy |
| `searchHistory[]` | Recent searches | bloodGroup, city, resultsCount |
| `stats{}` | Platform metrics | totalRegistrations, livesImpacted, etc. |

---

## RATE LIMITING

| Endpoint | Limit | Window |
|----------|-------|--------|
| OTP Send | 10 | 60 sec |
| OTP Verify | 20 | 60 sec |
| Login Request | 10 | 60 sec |
| User Register | 5 | 60 sec |
| Create Request | 20 | 60 sec |
| Respond | 10 | 60 sec |
| Admin Login | 5 | 900 sec |

Returns `429 Too Many Requests` when exceeded.

---

## FILE STORAGE

```
uploads/
├── [timestamp]_[uuid].jpg       (donor/blood proof)
├── [timestamp]_[uuid].png       (ID proof)
├── photo_BL-KA-001.jpg          (donor photo)
└── ...

Constraints:
- Max size: 5MB per file
- Allowed: .jpg, .jpeg, .png, .pdf
- Auto-renamed on upload
- Served as static assets: GET /uploads/filename
```

---

## ENV VARIABLES

```bash
PORT=5000                                  # Server port
ADMIN_USER=admin                          # Admin username
ADMIN_PASSWORD=bloodlink2025              # Admin password
ADMIN_SECRET=bl-secret-2025               # Route secret
GMAIL_USER=your_email@gmail.com           # For OTP emails
GMAIL_PASS=your_app_password              # Gmail app password

# If not set: Demo mode (OTPs log to console)
```

---

## SPECIAL FEATURES

| Feature | Details |
|---------|---------|
| **Multi-City** | 28 Indian states + union territories mapped |
| **Smart Match** | Geographic + trust-based ranking |
| **OTP Security** | 6-digit, 5-min expiry, rate-limited |
| **Cooldown** | 90-day mandatory post-donation wait |
| **Trust Scores** | Donors confirm genuineness → impact requester score |
| **Auto-Flagging** | 3+ reports → auto-flagged, excluded from search |
| **Auto-Expiry** | 6-hour auto-fulfill if no responses |
| **Email Alerts** | Urgent notifications for nearby donors |
| **CSV Export** | Admin can export donor/request lists |

---

## PERFORMANCE LIMITS

| Metric | Soft Cap | Hard Cap |
|--------|----------|----------|
| Donors in memory | ~5,000 | Tested to 10,000 |
| Active requests | ~500 | Trimmed to 200 |
| Concurrent connections | ~100 | Single-threaded |
| Distance search radius | 30km | Configurable |
| Session validity | 30 days | Before auto-delete |

---

## SAMPLE CURL COMMANDS

```bash
# Health check
curl http://localhost:5000/api/health

# Send OTP
curl -X POST http://localhost:5000/api/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone":"7543020696","purpose":"login"}'

# Verify OTP
curl -X POST http://localhost:5000/api/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phone":"7543020696","otp":"123456","purpose":"login"}'

# Search donors
curl "http://localhost:5000/api/donors/search?bloodGroup=O+&city=Bengaluru&lat=12.9&lng=77.5"

# Create request (requires auth)
curl -X POST http://localhost:5000/api/requests \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"patientName":"John","bloodGroup":"O+","hospital":"Max","contactPhone":"9876543210","urgency":"urgent"}'

# Admin login
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"bloodlink2025"}'
```

---

## TROUBLESHOOTING

| Issue | Solution |
|-------|----------|
| Port 5000 in use | `export PORT=3000; npm start` |
| OTPs not emailing | Check GMAIL_USER/GMAIL_PASS env vars (demo mode OK) |
| 404 on /admin | Verify secret: `/admin?secret=bl-secret-2025` |
| Donor not found | Check phone format (10 digits, starts 6-9) |
| Rate limit hit | Wait 60 seconds or use different IP |
| data.json missing | Server creates default DB on first run |
| File upload fails | Check ./uploads/ permissions, <5MB file |

---

## IMPORTANT CONSTRAINTS

❌ **Limitations:**
- Single-threaded (not for >1000 concurrent)
- JSON file DB (no complex queries)
- No real-time WebSocket (HTTP polling only)
- 30MB data = noticeable load time
- No caching layer (every request re-deserializes)

✅ **Strengths:**
- Zero dependencies on external DB
- Easy to deploy (npm install + node server.js)
- Full source transparency
- Demo mode works offline
- Geographic matching with GPS

---

## DEPLOYMENT CHECKLIST

- [ ] `npm install` successful
- [ ] `data.json` exists (auto-created)
- [ ] `./uploads/` writable
- [ ] Port 5000 available
- [ ] Email vars set (if using email)
- [ ] Server starts: `npm start`
- [ ] Health check returns 200: `GET /api/health`
- [ ] Admin login works: POST `/api/admin/login`
- [ ] Session tokens expire correctly
- [ ] File uploads save to disk

---

**Quick Start:**
```bash
cd Blood-link && npm install && npm start
# Visit: http://localhost:5000/bl.html
# Admin: http://localhost:5000/admin?secret=bl-secret-2025
```

---

*This reference card is auto-generated from the complete project analysis.*
