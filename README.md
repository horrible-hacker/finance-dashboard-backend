# Finance Dashboard Backend

A REST API backend for a finance dashboard with role-based access control.

## Tech Stack
- Node.js + Express
- SQLite (better-sqlite3)
- JWT Authentication
- bcryptjs for password hashing

## Setup

1. Clone the repo and install dependencies:
```bash
npm install
```

2. Create a `.env` file:
PORT=3000
JWT_SECRET=SECRECT_KEY
```bash
npm run dev
```

Database is auto-created on first run.

---

## Roles & Permissions

| Action | Viewer | Analyst | Admin |
|---|---|---|---|
| View summary & recent | ✅ | ✅ | ✅ |
| View records | ✅ | ✅ | ✅ |
| View trends & category breakdown | ❌ | ✅ | ✅ |
| Create / Edit / Delete records | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

---

## API Endpoints

### Auth
| Method | URL | Access | Body |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `name, email, password` |
| POST | `/api/auth/login` | Public | `email, password` |
| GET | `/api/auth/me` | All | — |

### Users
| Method | URL | Access | Body |
|---|---|---|---|
| GET | `/api/users` | Admin | — |
| PATCH | `/api/users/:id/role` | Admin | `{ "role": "analyst" }` |
| PATCH | `/api/users/:id/status` | Admin | `{ "status": "inactive" }` |
| DELETE | `/api/users/:id` | Admin | — |

### Records
| Method | URL | Access | Body |
|---|---|---|---|
| GET | `/api/records` | All | — |
| GET | `/api/records?type=income&category=salary` | All | — |
| POST | `/api/records` | Admin | `amount, type, category, date, notes` |
| PATCH | `/api/records/:id` | Admin | any fields |
| DELETE | `/api/records/:id` | Admin | — |

### Dashboard
| Method | URL | Access |
|---|---|---|
| GET | `/api/dashboard/summary` | All |
| GET | `/api/dashboard/recent` | All |
| GET | `/api/dashboard/by-category` | Analyst + Admin |
| GET | `/api/dashboard/trends` | Analyst + Admin |

---

## Assumptions & Tradeoffs

- SQLite used for simplicity — easy to swap with PostgreSQL
- Soft delete on records — data is never truly lost
- JWT stored client side — stateless, no session management needed
- Roles are fixed — viewer, analyst, admin
