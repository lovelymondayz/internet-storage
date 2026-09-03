# Internet Storage — Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Cloudflare Edge                          │
│                 storage.arjism.com (HTTPS)                      │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Cloudflare Tunnel (cf-tunnel)                │
│              http://192.168.88.101:8084 (plain HTTP)            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Nginx Reverse Proxy                      │
│                    :8084 → :8084 (backend)                      │
│                    :3004 → :3004 (frontend)                     │
└────────────────────────────┬────────────────────────────────────┘
                             │
              ┌──────────────┴──────────────┐
              ▼                              ▼
┌──────────────────────┐        ┌──────────────────────┐
│   Node.js Backend    │        │  React + Vite + TS   │
│   :8084 (internal)   │        │  :3004 (internal)    │
│                      │        │                      │
│  - File Upload       │        │  - Tailwind CSS      │
│  - File Download     │        │  - react-router-dom  │
│  - File Management   │        │  - File Browser      │
│  - Local Storage     │        │  - Upload Component  │
└──────────┬───────────┘        └──────────────────────┘
           │
           ▼
┌──────────────────────┐
│   Local Storage      │
│   /app/database/     │
│   (S3-ready)         │
└──────────────────────┘
```

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Language | Node.js | 18+ |
| Frontend | React + Vite + TypeScript | Vite 5, React 18 |
| Styling | Tailwind CSS | v3 |
| Routing | react-router-dom | v6 |
| Storage | Local disk (S3-ready) | - |
| Deployment | Docker Compose | v3.8 |
| Reverse Proxy | Nginx | - |
| Tunnel | Cloudflare Tunnel | - |

## Key Design Decisions

### 1. File Storage Abstraction
- `database/` directory for file metadata
- Local disk storage for files
- S3 migration: implement storage interface with S3 backend

### 2. Upload Pipeline
- Upload → Validate (size, type) → Save to storage → Return metadata
- Chunked upload support for large files
- Progress tracking

### 3. Download Optimization
- Direct file serving from local storage
- Range request support for resumable downloads
- CDN-ready via Cloudflare

### 4. No Database Required
- File metadata stored in JSON files
- Simple and lightweight
- Easy to migrate to Postgres if needed

## API Endpoints

### Public
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/files` | List files |
| GET | `/api/files/:id` | Get file metadata |
| GET | `/api/files/:id/download` | Download file |

### Authenticated
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/upload` | Upload file |
| DELETE | `/api/files/:id` | Delete file |

## Ports

| Service | External | Internal |
|---------|----------|----------|
| Backend | `:8084` | `:8084` |
| Frontend | `:3004` | `:3004` |
