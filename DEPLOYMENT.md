# 🚀 JalSetu Deployment Guide

## Quick Deployment Options

### Option 1: VPS Deployment (Recommended)

#### Prerequisites
- Ubuntu/Debian VPS (DigitalOcean, AWS EC2, Linode)
- Domain name (optional)

#### Steps
1. **Connect to your VPS:**
   ```bash
   ssh root@YOUR_SERVER_IP
   ```

2. **Clone the repository:**
   ```bash
   git clone https://github.com/Arrrzushi/Jal-setu.git
   cd Jal-setu
   ```

3. **Run deployment script:**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

4. **Access your application:**
   - Main Dashboard: `http://YOUR_SERVER_IP:8081`
   - Live Monitoring: `http://YOUR_SERVER_IP:8081/live-monitoring.html`

### Option 2: Docker Deployment

#### Prerequisites
- Docker and Docker Compose installed

#### Steps
1. **Clone the repository:**
   ```bash
   git clone https://github.com/Arrrzushi/Jal-setu.git
   cd Jal-setu
   ```

2. **Build and run with Docker Compose:**
   ```bash
   docker-compose up -d
   ```

3. **Access your application:**
   - Main Dashboard: `http://localhost:8081`
   - Live Monitoring: `http://localhost:8081/live-monitoring.html`

### Option 3: Cloud Platform Deployment

#### Heroku
1. **Install Heroku CLI**
2. **Create Heroku app:**
   ```bash
   heroku create jalsetu-water-monitoring
   ```

3. **Deploy:**
   ```bash
   git push heroku main
   ```

#### Railway
1. **Connect GitHub repository**
2. **Deploy automatically**
3. **Set environment variables**

#### Render
1. **Connect GitHub repository**
2. **Select "Web Service"**
3. **Deploy automatically**

## 🔧 Configuration

### Environment Variables
- `PORT`: Server port (default: 8081)
- `HOST`: Server host (default: 0.0.0.0)

### ESP32 Configuration
Update your ESP32 code with the deployed server URL:
```cpp
const char* api_url = "http://YOUR_DEPLOYED_URL/api/data";
```

## 🔒 Security Considerations

1. **API Key**: The system generates a random API key on startup
2. **CORS**: Configured for cross-origin requests
3. **Firewall**: Ensure only necessary ports are open

## 📊 Monitoring

### Service Status
```bash
sudo systemctl status jalsetu
```

### Logs
```bash
sudo journalctl -u jalsetu -f
```

### Restart Service
```bash
sudo systemctl restart jalsetu
```

## 🌐 Domain Setup (Optional)

### Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:8081;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### SSL Certificate
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## 🚨 Troubleshooting

### Common Issues
1. **Port already in use**: Change port in `api_server.py`
2. **Permission denied**: Check file permissions
3. **Service not starting**: Check logs with `journalctl`

### Health Check
```bash
curl http://localhost:8081/api/status
```

## 📱 Mobile Access

Once deployed, your ESP32 can send data to:
- `http://YOUR_SERVER_IP:8081/api/data`
- Update the `api_url` in your ESP32 code

## 🔄 Updates

To update your deployment:
```bash
git pull origin main
sudo systemctl restart jalsetu
```

---

**Need help?** Open an issue on GitHub or check the logs for troubleshooting.
