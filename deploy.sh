#!/bin/bash

# JalSetu Deployment Script
echo "🌊 Deploying JalSetu Water Quality Monitoring System..."

# Update system packages
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Python3 and pip if not already installed
echo "🐍 Installing Python3 and pip..."
sudo apt install python3 python3-pip -y

# Install required Python packages
echo "📚 Installing Python dependencies..."
pip3 install -r requirements.txt

# Create systemd service for auto-start
echo "⚙️ Creating systemd service..."
sudo tee /etc/systemd/system/jalsetu.service > /dev/null <<EOF
[Unit]
Description=JalSetu Water Quality Monitoring API Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/jalsetu
ExecStart=/usr/bin/python3 /var/www/jalsetu/api_server.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Create application directory
echo "📁 Creating application directory..."
sudo mkdir -p /var/www/jalsetu
sudo cp -r . /var/www/jalsetu/
sudo chown -R www-data:www-data /var/www/jalsetu
sudo chmod -R 755 /var/www/jalsetu

# Enable and start the service
echo "🚀 Starting JalSetu service..."
sudo systemctl daemon-reload
sudo systemctl enable jalsetu
sudo systemctl start jalsetu

# Configure firewall
echo "🔥 Configuring firewall..."
sudo ufw allow 8081/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Check service status
echo "✅ Checking service status..."
sudo systemctl status jalsetu

echo "🎉 Deployment complete!"
echo "🌐 Your JalSetu system is now running at: http://YOUR_SERVER_IP:8081"
echo "📊 Live monitoring: http://YOUR_SERVER_IP:8081/live-monitoring.html"
