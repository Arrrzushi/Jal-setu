// JalSetu Live Monitoring - Raspberry Pi Real-time Data Only
// NO DEMO DATA - Only displays actual sensor readings from Raspberry Pi

class LiveMonitoringSystem {
    constructor() {
        this.apiUrl = 'http://192.168.96.86:8081/api/data';
        this.isConnected = false;
        this.lastDataTime = null;
        this.connectionCheckInterval = null;
        this.dataRefreshInterval = null;
        this.maxLogEntries = 50;
        
        this.init();
    }
    
    init() {
        console.log('🔴 Live Monitoring System Initialized');
        this.setupEventListeners();
        this.startConnectionMonitoring();
        this.startDataRefresh();
    }
    
    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const icon = document.querySelector('#themeToggle i');
            icon.classList.toggle('fa-moon');
            icon.classList.toggle('fa-sun');
        });
    }
    
    startConnectionMonitoring() {
        // Check connection status every 5 seconds
        this.connectionCheckInterval = setInterval(() => {
            this.checkConnection();
        }, 5000);
        
        // Initial check
        this.checkConnection();
    }
    
    startDataRefresh() {
        // Refresh data every 10 seconds when connected
        this.dataRefreshInterval = setInterval(() => {
            if (this.isConnected) {
                this.fetchLatestData();
            }
        }, 10000);
        
        // Initial fetch
        this.fetchLatestData();
    }
    
    async checkConnection() {
        try {
            const statusUrl = this.apiUrl.replace('/api/data', '/api/status');
            const response = await fetch(statusUrl, { 
                method: 'GET',
                timeout: 5000 
            });
            
            if (response.ok) {
                const status = await response.json();
                this.updateConnectionStatus(true, `Connected to ${status.server}`);
            } else {
                this.updateConnectionStatus(false, 'Server not responding');
            }
        } catch (error) {
            this.updateConnectionStatus(false, 'Connection failed');
        }
    }
    
    async fetchLatestData() {
        try {
            const response = await fetch(this.apiUrl, {
                method: 'GET',
                timeout: 10000
            });
            
            if (response.ok) {
                const data = await response.json();
                
                // ONLY accept data that was updated in the last 5 minutes (real Pi data)
                const lastUpdated = new Date(data.last_updated);
                const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
                
                if (data.current_values && 
                    this.hasValidSensorData(data.current_values) && 
                    lastUpdated > fiveMinutesAgo) {
                    
                    this.lastDataTime = lastUpdated;
                    this.updateSensorDisplay(data.current_values);
                    this.updateRiskAssessment(data.disease_predictions);
                    this.addDataLogEntry(data.current_values, data.last_updated);
                    this.showDataPanels();
                    
                    console.log('📊 Live data updated from Raspberry Pi');
                } else {
                    console.log('⚠️ No recent Raspberry Pi data available - only showing old static data');
                    // Keep waiting message visible
                }
            }
        } catch (error) {
            console.error('❌ Error fetching live data:', error);
        }
    }
    
    hasValidSensorData(data) {
        return data && 
               typeof data.ph === 'number' && 
               typeof data.temperature === 'number' && 
               typeof data.conductivity === 'number' && 
               typeof data.turbidity === 'number';
    }
    
    updateConnectionStatus(connected, message) {
        const statusElement = document.getElementById('connectionStatus');
        const statusText = document.getElementById('statusText');
        const statusIndicator = document.getElementById('statusIndicator');
        const lastUpdate = document.getElementById('lastUpdate');
        
        this.isConnected = connected;
        
        if (connected) {
            statusElement.className = 'live-status';
            statusText.textContent = message;
            statusIndicator.className = 'fas fa-circle pulse';
            
            if (this.lastDataTime) {
                lastUpdate.textContent = `Last update: ${this.lastDataTime.toLocaleString()}`;
            }
        } else {
            statusElement.className = 'live-status disconnected';
            statusText.textContent = message;
            statusIndicator.className = 'fas fa-exclamation-triangle';
            lastUpdate.textContent = 'No connection to API server';
        }
    }
    
    updateSensorDisplay(sensorData) {
        // Update pH
        document.getElementById('livePhValue').textContent = sensorData.ph.toFixed(2);
        document.getElementById('livePhStatus').textContent = this.getPhStatus(sensorData.ph);
        
        // Update Temperature
        document.getElementById('liveTempValue').textContent = `${sensorData.temperature.toFixed(1)}°C`;
        document.getElementById('liveTempStatus').textContent = this.getTempStatus(sensorData.temperature);
        
        // Update Conductivity
        document.getElementById('liveCondValue').textContent = sensorData.conductivity.toFixed(1);
        document.getElementById('liveCondStatus').textContent = this.getCondStatus(sensorData.conductivity);
        
        // Update Turbidity
        document.getElementById('liveTurbValue').textContent = sensorData.turbidity.toFixed(1);
        document.getElementById('liveTurbStatus').textContent = this.getTurbStatus(sensorData.turbidity);
    }
    
    updateRiskAssessment(predictions) {
        const riskLevel = document.getElementById('liveRiskLevel');
        const riskDescription = document.getElementById('liveRiskDescription');
        const riskScore = document.getElementById('liveRiskScore');
        
        if (predictions && predictions.current_risk) {
            const risk = predictions.current_risk;
            riskLevel.textContent = `${risk} Risk`;
            riskLevel.className = `risk-level ${risk.toLowerCase()}-risk`;
            
            if (risk === 'High') {
                riskDescription.textContent = 'High risk of water-borne diseases detected';
            } else if (risk === 'Medium') {
                riskDescription.textContent = 'Moderate risk - monitor water quality closely';
            } else {
                riskDescription.textContent = 'Water quality parameters within safe ranges';
            }
            
            riskScore.textContent = `Status: Live monitoring active`;
        }
    }
    
    addDataLogEntry(sensorData, timestamp) {
        const dataLog = document.getElementById('dataLog');
        const time = new Date(timestamp).toLocaleTimeString();
        
        const logEntry = document.createElement('div');
        logEntry.style.cssText = 'margin-bottom: 0.5rem; padding: 0.5rem; background: white; border-radius: 4px; border-left: 4px solid #10b981;';
        logEntry.innerHTML = `
            <strong>${time}</strong> - 
            pH: ${sensorData.ph.toFixed(2)}, 
            Temp: ${sensorData.temperature.toFixed(1)}°C, 
            Cond: ${sensorData.conductivity.toFixed(1)} μS/cm, 
            Turb: ${sensorData.turbidity.toFixed(1)} NTU
        `;
        
        dataLog.insertBefore(logEntry, dataLog.firstChild);
        
        // Keep only last 50 entries
        while (dataLog.children.length > this.maxLogEntries) {
            dataLog.removeChild(dataLog.lastChild);
        }
    }
    
    showDataPanels() {
        // Hide waiting message and show data panels
        document.getElementById('connectionInfo').style.display = 'none';
        document.getElementById('sensorPanel').style.display = 'block';
        document.getElementById('riskPanel').style.display = 'block';
        document.getElementById('dataLogPanel').style.display = 'block';
    }
    
    getPhStatus(ph) {
        if (ph >= 6.5 && ph <= 8.5) return 'Safe';
        else if (ph >= 6.0 && ph <= 9.0) return 'Caution';
        else return 'Unsafe';
    }
    
    getTempStatus(temp) {
        if (temp >= 15 && temp <= 25) return 'Ideal';
        else if (temp >= 10 && temp <= 30) return 'Normal';
        else return 'Extreme';
    }
    
    getCondStatus(cond) {
        if (cond < 500) return 'Low';
        else if (cond < 1000) return 'Moderate';
        else return 'High';
    }
    
    getTurbStatus(turb) {
        if (turb < 3) return 'Clear';
        else if (turb < 5) return 'Slightly Cloudy';
        else return 'Cloudy';
    }
    
    cleanup() {
        if (this.connectionCheckInterval) {
            clearInterval(this.connectionCheckInterval);
        }
        if (this.dataRefreshInterval) {
            clearInterval(this.dataRefreshInterval);
        }
    }
}

// Initialize live monitoring when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.liveMonitoring = new LiveMonitoringSystem();
    console.log('🔴 Live Raspberry Pi Monitoring Started');
});

// Cleanup when window closes
window.addEventListener('beforeunload', () => {
    if (window.liveMonitoring) {
        window.liveMonitoring.cleanup();
    }
});
