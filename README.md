# Internet Storage — File Storage Platform

A modern file storage and sharing platform with upload, download, and management capabilities.

## Quick Start

```bash
# Clone
git clone https://github.com/lovelymondayz/internet-storage.git
cd internet-storage

# Start all services
docker compose up -d --build

# Frontend: http://localhost:3004
# Backend API: http://localhost:8084
```

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        NGINX (80/443)                        │
│                   storage.arjism.com → :3004                │
├─────────────────────────────────────────────────────────────┤
│  React + Vite + TS + Tailwind  │  Node.js + Express         │
│        (Frontend :3004)        │       (Backend :8084)      │
├─────────────────────────────────────────────────────────────┤
│              Local Storage (/app/database/)                  │
└─────────────────────────────────────────────────────────────┘
```

## Features

- **File Upload**: Drag-and-drop file upload with progress tracking
- **File Download**: Direct download with range request support
- **File Management**: List, view, and delete files
- **Responsive UI**: Mobile-first design with Tailwind CSS
- **Local Storage**: Simple file-based storage (S3-ready)

## API Endpoints

### Public
- `GET /api/files` — List files
- `GET /api/files/:id` — Get file metadata
- `GET /api/files/:id/download` — Download file

### Authenticated
- `POST /api/upload` — Upload file
- `DELETE /api/files/:id` — Delete file

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| NODE_ENV | production | Environment mode |
| PORT | 8084 | Backend port |

## Development

```bash
# Backend only
cd backend
npm install
npm run dev

# Frontend only
cd frontend
npm install
npm run dev
```

## Deployment

1. Push to `main` → GitHub Action auto-deploys
2. Or manually: `ssh vps && cd /root/internet-storage && ./update.sh`

## License

MIT
