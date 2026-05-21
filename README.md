# 🎌 Anime & Manga Guide — React App on EKS

A production-ready React web app listing 100 all-time favourite anime and manga titles, with detail pages, health check endpoint, and full deployment to Amazon EKS via Docker and Kubernetes.

---

## What's Inside

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite 4 |
| Styling | Custom CSS (dark theme, responsive grid) |
| Container | Multi-stage Docker (Node 18 build → nginx:1.27 serve) |
| Registry | Amazon ECR |
| Orchestration | Amazon EKS (Auto Mode) with ALB Ingress |

---

## Prerequisites

- Node.js 18+
- Docker
- AWS CLI configured (`aws configure`)
- `kubectl` + `aws eks update-kubeconfig`
- An EKS cluster with **Auto Mode enabled** (for ALB ingress)

---

## 1. Run Locally (Dev)

```bash
cd anime-app
npm install
npm run dev
# App: http://localhost:5173
# Health: http://localhost:5173/health  (proxied via Vite to health-server.mjs)
```

To also run the health server:
```bash
node health-server.mjs &
npm run dev
```

---

## 2. Build & Test Docker Image Locally

```bash
cd anime-app
docker build --platform linux/amd64 -t anime-app:local .
docker run -p 8080:80 anime-app:local

# Test
curl http://localhost:8080/          # → 200 OK (React app)
curl http://localhost:8080/health    # → {"status":"healthy","service":"anime-app"}
```

---

## 3. Push to Amazon ECR

```bash
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
REGION=us-west-2   # change to your region

# Create ECR repo (skip if exists)
aws ecr create-repository --repository-name anime-app --region $REGION

# Login
aws ecr get-login-password --region $REGION \
  | docker login --username AWS --password-stdin $ACCOUNT.dkr.ecr.$REGION.amazonaws.com

# Tag & push
docker tag anime-app:local $ACCOUNT.dkr.ecr.$REGION.amazonaws.com/anime-app:latest
docker push $ACCOUNT.dkr.ecr.$REGION.amazonaws.com/anime-app:latest
```

---

## 4. Deploy to EKS

### 4a. Update kubeconfig
```bash
aws eks update-kubeconfig --name <your-cluster-name> --region $REGION
```

### 4b. Edit the manifest
Open `anime-app-k8s.yaml` and replace the image URI:
```yaml
image: <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/anime-app:latest
```

### 4c. Apply
```bash
kubectl apply -f anime-app-k8s.yaml
kubectl rollout status deployment/anime-app -n anime-app
```

### 4d. Get the URL
```bash
kubectl get ingress anime-app -n anime-app
# Wait ~2 min for ALB DNS to propagate, then open the ADDRESS in your browser
```

---

## 5. Health Check

The app exposes `GET /health` which returns:
```json
{"status":"healthy","service":"anime-app"}
```

Used by:
- Kubernetes liveness and readiness probes
- The in-app "Check App Health" button
- Docker `HEALTHCHECK` instruction

---

## 6. Update & Redeploy

```bash
# After code changes:
docker build --platform linux/amd64 -t anime-app:v2 anime-app/
docker tag anime-app:v2 $ACCOUNT.dkr.ecr.$REGION.amazonaws.com/anime-app:v2
docker push $ACCOUNT.dkr.ecr.$REGION.amazonaws.com/anime-app:v2

kubectl set image deployment/anime-app \
  anime-app=$ACCOUNT.dkr.ecr.$REGION.amazonaws.com/anime-app:v2 \
  -n anime-app

kubectl rollout status deployment/anime-app -n anime-app
```

---

## Project Structure

```
.
├── anime-app/                  # React application
│   ├── src/
│   │   ├── App.jsx             # Main app with filter + search
│   │   ├── App.css             # Dark theme styles
│   │   ├── DetailModal.jsx     # Click-through detail panel
│   │   ├── DetailModal.css
│   │   ├── data1.js            # Entries 1–50
│   │   ├── data2.js            # Entries 51–100
│   │   ├── main.jsx
│   │   └── health-server.mjs  # Dev-only health server
│   ├── nginx.conf              # Production nginx config
│   ├── Dockerfile              # Multi-stage production build
│   ├── .dockerignore
│   └── vite.config.js
└── anime-app-k8s.yaml          # Kubernetes manifests (Namespace, Deployment, Service, Ingress)
```

---

## Kubernetes Resources Created

- `Namespace` — `anime-app`
- `Deployment` — 2 replicas, resource limits, liveness + readiness probes
- `Service` — NodePort
- `IngressClassParams` — internet-facing ALB (EKS Auto Mode)
- `IngressClass` — `alb-anime`
- `Ingress` — routes all traffic to the service
