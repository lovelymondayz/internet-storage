.PHONY: dev build up down logs clean deploy

# Start development environment
dev:
	cd backend && npm run dev &
	cd frontend && npm run dev
	@echo "Backend: http://localhost:8084 | Frontend: http://localhost:3004"

# Production build
build:
	cd frontend && npm ci && npm run build
	@echo "Build complete"

# Docker operations
up:
	docker compose up -d --build
	@echo "Internet Storage running — FE: http://localhost:3004, BE: http://localhost:8084"

down:
	docker compose down

# Utility
logs:
	docker compose logs -f

clean:
	docker compose down -v
	rm -rf frontend/dist

deploy:
	./update.sh