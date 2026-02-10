@echo off
REM build-and-deploy.bat - Script to build and deploy Todo Chatbot on Minikube

echo 🚀 Starting Todo Chatbot deployment on Minikube...

REM Step 1: Verify prerequisites
echo 🔍 Checking prerequisites...
where minikube >nul 2>nul || (echo ❌ Minikube is not installed & exit /b 1)
where kubectl >nul 2>nul || (echo ❌ kubectl is not installed & exit /b 1)
where helm >nul 2>nul || (echo ❌ Helm is not installed & exit /b 1)

REM Step 2: Verify Minikube is running
echo 🏗️  Verifying Minikube cluster...
minikube status --format='{{.APIServer}}' | findstr "Running" >nul
if errorlevel 1 (
    echo ❌ Minikube is not running. Please start Minikube first with: minikube start
    exit /b 1
)

REM Step 3: Set Docker environment to Minikube
echo 🐳 Setting Docker environment to Minikube...
FOR /f "tokens=*" %%i IN ('minikube -p minikube docker-env --shell cmd') DO %%i

REM Step 4: Build Docker images using minikube image build
echo 🏗️  Building Docker images...

REM Build frontend image
echo   Building frontend image...
minikube image build -t todo-frontend:latest "D:\Finance Todo AI Chatbot\frontend" --dockerfile="D:\Finance Todo AI Chatbot\frontend\Dockerfile"
if errorlevel 1 (
    echo ❌ Failed to build frontend image
    exit /b 1
)

REM Build backend image
echo   Building backend image...
minikube image build -t todo-backend:latest "D:\Finance Todo AI Chatbot\backend" --dockerfile="D:\Finance Todo AI Chatbot\backend\Dockerfile"
if errorlevel 1 (
    echo ❌ Failed to build backend image
    exit /b 1
)

echo ✅ Images built successfully

REM Step 5: Create namespace
echo 📁 Creating namespace: todo-app
kubectl create namespace todo-app --dry-run=client -o yaml | kubectl apply -f -

REM Step 6: Deploy database first
echo 💾 Deploying database...
helm upgrade --install todo-db "D:\Finance Todo AI Chatbot\helm\todo-database" --namespace todo-app --wait --timeout 10m
if errorlevel 1 (
    echo ❌ Failed to deploy database
    exit /b 1
)

REM Wait for database to be ready
echo ⏳ Waiting for database to be ready...
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=todo-database -n todo-app --timeout=300s
if errorlevel 1 (
    echo ❌ Database pod did not become ready in time
    exit /b 1
)

REM Step 7: Deploy backend
echo 🔧 Deploying backend...
helm upgrade --install todo-backend "D:\Finance Todo AI Chatbot\helm\todo-backend" --namespace todo-app --wait --timeout 10m
if errorlevel 1 (
    echo ❌ Failed to deploy backend
    exit /b 1
)

REM Wait for backend to be ready
echo ⏳ Waiting for backend to be ready...
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=todo-backend -n todo-app --timeout=300s
if errorlevel 1 (
    echo ❌ Backend pod did not become ready in time
    exit /b 1
)

REM Step 8: Deploy frontend
echo 🎨 Deploying frontend...
helm upgrade --install todo-frontend "D:\Finance Todo AI Chatbot\helm\todo-frontend" --namespace todo-app --wait --timeout 10m
if errorlevel 1 (
    echo ❌ Failed to deploy frontend
    exit /b 1
)

REM Wait for frontend to be ready
echo ⏳ Waiting for frontend to be ready...
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=todo-frontend -n todo-app --timeout=300s
if errorlevel 1 (
    echo ❌ Frontend pod did not become ready in time
    exit /b 1
)

REM Step 9: Verify deployment
echo ✅ Verifying deployment...
kubectl get pods -n todo-app
kubectl get svc -n todo-app

REM Get the Minikube IP and display access URL
for /f "tokens=*" %%i in ('minikube ip') do set MINIKUBE_IP=%%i
echo.
echo 🎉 Deployment completed successfully!
echo 🌐 Access the Todo Chatbot at: http://%MINIKUBE_IP%:30080
echo.
echo 📊 You can access the Kubernetes dashboard with: minikube dashboard

echo.
echo 🧪 Running basic functionality tests...
timeout /t 10 /nobreak >nul

REM Test if frontend is accessible
curl -f http://%MINIKUBE_IP%:30080 >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Frontend may not be accessible yet, please check manually
) else (
    echo ✅ Frontend is accessible
)

echo ✅ Deployment process completed!