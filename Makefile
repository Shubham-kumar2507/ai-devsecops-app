.PHONY: dev build test clean docker-up docker-down lint security-scan

# ─── Local Development ───────────────────────────────────────
dev:
	docker-compose up --build

dev-frontend:
	cd frontend && npm run dev

dev-backend:
	cd backend && npm run dev

# ─── Install ─────────────────────────────────────────────────
install:
	cd frontend && npm ci
	cd backend && npm ci

# ─── Build ───────────────────────────────────────────────────
build:
	cd frontend && npm run build
	cd backend && npm run build

# ─── Test ────────────────────────────────────────────────────
test:
	cd frontend && npm test -- --passWithNoTests
	cd backend && npm test -- --passWithNoTests

test-backend:
	cd backend && npm test

test-frontend:
	cd frontend && npm test -- --passWithNoTests

# ─── Lint ────────────────────────────────────────────────────
lint:
	cd frontend && npm run lint
	cd backend && npm run lint

# ─── Docker ──────────────────────────────────────────────────
docker-up:
	docker-compose up --build -d

docker-down:
	docker-compose down -v

docker-build:
	docker build -t ai-app-frontend ./frontend
	docker build -t ai-app-backend ./backend

# ─── Database ────────────────────────────────────────────────
db-migrate:
	cd backend && npx prisma migrate dev

db-seed:
	cd backend && npx prisma db seed

db-studio:
	cd backend && npx prisma studio

# ─── Security ────────────────────────────────────────────────
security-scan:
	docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy image ai-app-frontend
	docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy image ai-app-backend

# ─── Kubernetes ──────────────────────────────────────────────
k8s-apply:
	kubectl apply -f k8s/

k8s-delete:
	kubectl delete -f k8s/

# ─── Clean ───────────────────────────────────────────────────
clean:
	rm -rf frontend/.next frontend/node_modules
	rm -rf backend/dist backend/node_modules
