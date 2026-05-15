.PHONY: dev build test clean docker-up docker-down lint security-scan

# ─── Local Development ───────────────────────────────────────
dev:
	docker-compose up --build

dev-frontend:
	cd frontend && npm run dev

dev-backend:
	cd backend && npm run dev

# ─── DevOps Stack (Jenkins + SonarQube) ──────────────────────
dev-devops:
	docker-compose --profile devops up --build

dev-jenkins:
	docker-compose --profile devops up jenkins --build

dev-sonar:
	docker-compose --profile devops up sonarqube --build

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

trivy-fs:
	docker run --rm -v $(PWD):/src aquasec/trivy fs --scanners secret,vuln /src

# ─── Helm ────────────────────────────────────────────────────
helm-lint:
	helm lint ./helm

helm-template:
	helm template ai-devsecops ./helm --values ./helm/values.yaml

helm-deploy-staging:
	helm upgrade --install ai-devsecops-stg ./helm \
		--namespace ai-app-staging --create-namespace \
		--values ./helm/values-staging.yaml --wait

helm-deploy-prod:
	helm upgrade --install ai-devsecops ./helm \
		--namespace ai-app --create-namespace \
		--values ./helm/values-production.yaml --wait

# ─── Kubernetes ──────────────────────────────────────────────
k8s-apply:
	kubectl apply -f k8s/

k8s-delete:
	kubectl delete -f k8s/

k8s-status:
	kubectl get all -n ai-app

# ─── Ansible ─────────────────────────────────────────────────
ansible-jenkins:
	ansible-playbook -i ansible/inventory.yml ansible/playbooks/setup-jenkins.yml

ansible-monitoring:
	ansible-playbook -i ansible/inventory.yml ansible/playbooks/setup-monitoring.yml

# ─── Scripts ─────────────────────────────────────────────────
deploy:
	bash scripts/deploy.sh

health-check:
	bash scripts/health-check.sh

rollback:
	bash scripts/rollback.sh

# ─── Clean ───────────────────────────────────────────────────
clean:
	rm -rf frontend/.next frontend/node_modules
	rm -rf backend/dist backend/node_modules
	docker-compose down -v --rmi local 2>/dev/null || true
