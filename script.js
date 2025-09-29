// JalSetu - Bacterial Disease Detection System JavaScript

class BacterialDiseaseDetectionSystem {
    constructor() {
        this.sensorData = {
            temperature: 28.0,
            turbidity: 2.0,
            conductivity: 75.0,
            ph: 6.95
        };
        
        this.realData = null;
        this.currentLocation = 'assam';
        this.isDataLoaded = false;
        this.chartData = null;
        this.chart = null;
        this.map = null;
        this.monitoringLocations = [];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadRealData();
        this.initializeChart();
        this.initializeMap();
        this.startRealTimeUpdates();
    }
    
    async loadRealData() {
        try {
            console.log('🔄 Loading real Assam water quality data...');
            
            const response = await fetch('assam_dashboard_data.json');
            if (response.ok) {
                const data = await response.json();
                this.realData = data;
                this.isDataLoaded = true;
                
                console.log('✅ Real Assam data loaded successfully:', data);
                
                // Update sensor data with real values
                if (data.current_values) {
                    this.sensorData = {
                        temperature: data.current_values.temperature || 28.0,
                        turbidity: data.current_values.turbidity || 2.0,
                        conductivity: data.current_values.conductivity || 75.0,
                        ph: data.current_values.ph || 6.95
                    };
                }
                
                // Update disease predictions
                this.updateDiseasePredictions();
                
                // Update the display
                this.updateSensorDisplay();
                this.updateDiseaseDisplay();
                
                // Update chart with real time series data
                if (data.time_series && data.time_series.length > 0) {
                    this.updateChartWithRealData(data.time_series);
                }
                
            } else {
                console.log('⚠️ Real data file not found, using demo data');
                this.startRealTimeUpdates();
            }
        } catch (error) {
            console.error('❌ Error loading real data:', error);
            this.startRealTimeUpdates();
        }
    }
    
    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const icon = document.querySelector('#themeToggle i');
            icon.classList.toggle('fa-moon');
            icon.classList.toggle('fa-sun');
        });
        
        // Download button
        document.getElementById('downloadBtn').addEventListener('click', () => {
            console.log('🔽 Download button clicked via event listener');
            this.downloadReport();
        });
        
        // Location selector
        document.getElementById('locationSelect').addEventListener('change', (e) => {
            this.currentLocation = e.target.value;
            this.updateLocationData();
        });
        
        // Send feedback message
        document.querySelector('.send-btn').addEventListener('click', () => {
            this.sendFeedback();
        });
        
        // Enter key for feedback input
        document.getElementById('feedbackInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendFeedback();
            }
        });
    }
    
    updateSensorDisplay() {
        // Update sensor values
        document.getElementById('phValue').textContent = this.sensorData.ph.toFixed(2);
        document.getElementById('tempValue').textContent = `${this.sensorData.temperature.toFixed(1)}°C`;
        document.getElementById('condValue').textContent = this.sensorData.conductivity.toFixed(1);
        document.getElementById('turbValue').textContent = this.sensorData.turbidity.toFixed(1);
        
        // Update sensor status
        this.updateSensorStatus('ph', this.sensorData.ph);
        this.updateSensorStatus('temp', this.sensorData.temperature);
        this.updateSensorStatus('cond', this.sensorData.conductivity);
        this.updateSensorStatus('turb', this.sensorData.turbidity);
    }
    
    updateSensorStatus(type, value) {
        const statusElement = document.getElementById(`${type}Status`);
        let status = '';
        
        switch (type) {
            case 'ph':
                if (value >= 6.5 && value <= 8.5) status = 'Safe';
                else if (value >= 6.0 && value <= 9.0) status = 'Caution';
                else status = 'Unsafe';
                break;
            case 'temp':
                if (value >= 15 && value <= 25) status = 'Ideal';
                else if (value >= 10 && value <= 30) status = 'Normal';
                else status = 'Extreme';
                break;
            case 'cond':
                if (value < 500) status = 'Low';
                else if (value < 1000) status = 'Moderate';
                else status = 'High';
                break;
            case 'turb':
                if (value < 3) status = 'Clear';
                else if (value < 5) status = 'Slightly Cloudy';
                else status = 'Cloudy';
                break;
        }
        
        statusElement.textContent = status;
    }
    
    updateDiseasePredictions() {
        if (!this.realData || !this.realData.disease_predictions) return;
        
        const predictions = this.realData.disease_predictions;
        this.updateDiseaseDisplay(predictions);
    }
    
    updateDiseaseDisplay(predictions = null) {
        const riskIndicator = document.getElementById('riskIndicator');
        const riskLevel = document.getElementById('riskLevel');
        const riskDescription = document.getElementById('riskDescription');
        const riskScore = document.getElementById('riskScore');
        
        if (!riskIndicator || !riskLevel || !riskDescription || !riskScore) return;
        
        let currentRisk = 'Low';
        let riskDescriptionText = 'Water quality parameters within safe ranges';
        let riskScoreText = 'Risk Score: 2/12';
        
        if (predictions) {
            currentRisk = predictions.current_risk || 'Low';
            
            if (currentRisk === 'High') {
                riskDescriptionText = 'High risk of water-borne diseases detected';
                riskScoreText = 'Risk Score: 8-12/12';
            } else if (currentRisk === 'Medium') {
                riskDescriptionText = 'Moderate risk - monitor water quality closely';
                riskScoreText = 'Risk Score: 4-7/12';
            } else {
                riskDescriptionText = 'Water quality parameters within safe ranges';
                riskScoreText = 'Risk Score: 0-3/12';
            }
        }
        
        // Update risk level display
        riskLevel.textContent = currentRisk + ' Risk';
        riskLevel.className = `risk-level ${currentRisk.toLowerCase()}-risk`;
        
        // Update description and score
        riskDescription.textContent = riskDescriptionText;
        riskScore.textContent = riskScoreText;
        
        // Update overall risk indicator
        const overallRiskLevel = document.getElementById('overallRiskLevel');
        if (overallRiskLevel) {
            overallRiskLevel.textContent = currentRisk + ' Risk';
        }
        
        // Update individual disease risks
        this.updateIndividualDiseaseRisks();
        
        // Update risk factors
        this.updateRiskFactors();
    }
    
    updateIndividualDiseaseRisks() {
        const diseases = ['cholera', 'typhoid', 'dysentery'];
        diseases.forEach(disease => {
            const riskElement = document.getElementById(`${disease}Risk`);
            if (riskElement) {
                // Calculate risk based on current water quality
                const risk = this.calculateDiseaseRisk(disease);
                riskElement.textContent = risk;
                riskElement.className = `disease-risk ${risk.toLowerCase()}-risk`;
            }
        });
    }
    
    calculateDiseaseRisk(disease) {
        const { ph, temperature, conductivity, turbidity } = this.sensorData;
        let riskScore = 0;
        
        // Base risk calculation
        if (ph < 6.0 || ph > 9.0) riskScore += 3;
        else if (ph < 6.5 || ph > 8.5) riskScore += 2;
        else if (ph < 7.0 || ph > 8.0) riskScore += 1;
        
        if (temperature > 30 || temperature < 10) riskScore += 3;
        else if (temperature > 25 || temperature < 15) riskScore += 2;
        else if (temperature > 22 || temperature < 18) riskScore += 1;
        
        if (conductivity > 2000) riskScore += 3;
        else if (conductivity > 1000) riskScore += 2;
        else if (conductivity > 500) riskScore += 1;
        
        if (turbidity > 10) riskScore += 3;
        else if (turbidity > 5) riskScore += 2;
        else if (turbidity > 3) riskScore += 1;
        
        // Disease-specific adjustments
        switch (disease) {
            case 'cholera':
                if (turbidity > 5) riskScore += 1;
                if (ph < 6.5) riskScore += 1;
                break;
            case 'typhoid':
                if (conductivity > 1000) riskScore += 1;
                if (temperature > 25) riskScore += 1;
                break;
            case 'dysentery':
                if (turbidity > 3) riskScore += 1;
                if (ph > 8.0) riskScore += 1;
                break;
        }
        
        if (riskScore >= 8) return 'High';
        else if (riskScore >= 4) return 'Medium';
        else return 'Low';
    }
    
    updateRiskFactors() {
        const factors = ['ph', 'temp', 'cond', 'turb'];
        factors.forEach(factor => {
            const progressElement = document.getElementById(`${factor}Risk`);
            const textElement = document.getElementById(`${factor}RiskText`);
            
            if (progressElement && textElement) {
                const risk = this.calculateFactorRisk(factor);
                const percentage = this.getRiskPercentage(risk);
                
                progressElement.style.width = `${percentage}%`;
                textElement.textContent = risk;
            }
        });
    }
    
    calculateFactorRisk(factor) {
        const value = this.sensorData[factor === 'temp' ? 'temperature' : factor === 'cond' ? 'conductivity' : factor === 'turb' ? 'turbidity' : 'ph'];
        
        switch (factor) {
            case 'ph':
                if (value < 6.0 || value > 9.0) return 'High';
                else if (value < 6.5 || value > 8.5) return 'Medium';
                else return 'Low';
            case 'temp':
                if (value > 30 || value < 10) return 'High';
                else if (value > 25 || value < 15) return 'Medium';
                else return 'Low';
            case 'cond':
                if (value > 2000) return 'High';
                else if (value > 1000) return 'Medium';
                else return 'Low';
            case 'turb':
                if (value > 10) return 'High';
                else if (value > 5) return 'Medium';
                else return 'Low';
            default:
                return 'Low';
        }
    }
    
    getRiskPercentage(risk) {
        switch (risk) {
            case 'High': return 80;
            case 'Medium': return 50;
            case 'Low': return 20;
            default: return 20;
        }
    }
    
    updateChartWithRealData(timeSeriesData) {
        if (!timeSeriesData || timeSeriesData.length === 0) return;
        
        // Extract pH and temperature data from time series
        const phData = timeSeriesData.map(point => ({
            x: new Date(point.timestamp).getTime(),
            y: point.ph
        }));
        
        const tempData = timeSeriesData.map(point => ({
            x: new Date(point.timestamp).getTime(),
            y: point.temperature
        }));
        
        // Update chart data
        this.chartData = {
            ph: phData,
            temperature: tempData
        };
        
        // Redraw chart
        this.drawChart();
    }
    
    initializeChart() {
        const canvas = document.getElementById('waterQualityChart');
        if (!canvas) return;
        
        this.chart = canvas.getContext('2d');
        this.chartData = {
            ph: [],
            temperature: []
        };
        
        this.drawChart();
    }
    
    initializeMap() {
        // Initialize monitoring locations data for Assam
        this.monitoringLocations = [
            { name: 'Guwahati', lat: 26.1445, lng: 91.7362, risk: 'Low', ph: 6.95, temp: 28.0, cond: 75.0, turb: 2.0 },
            { name: 'Dibrugarh', lat: 27.4728, lng: 94.9120, risk: 'Low', ph: 7.1, temp: 27.5, cond: 68.0, turb: 1.8 },
            { name: 'Jorhat', lat: 26.7509, lng: 94.2037, risk: 'Low', ph: 6.8, temp: 28.2, cond: 82.0, turb: 2.2 },
            { name: 'Sibsagar', lat: 26.9849, lng: 94.6378, risk: 'Low', ph: 7.0, temp: 27.8, cond: 71.0, turb: 1.9 },
            { name: 'Tezpur', lat: 26.6331, lng: 92.7925, risk: 'Low', ph: 6.9, temp: 28.1, cond: 79.0, turb: 2.1 },
            { name: 'Nagaon', lat: 26.3509, lng: 92.6925, risk: 'Low', ph: 7.2, temp: 27.9, cond: 73.0, turb: 1.7 },
            { name: 'Silchar', lat: 24.8167, lng: 92.8000, risk: 'Low', ph: 6.7, temp: 28.5, cond: 85.0, turb: 2.3 },
            { name: 'Tinsukia', lat: 27.4864, lng: 95.3594, risk: 'Low', ph: 6.8, temp: 27.7, cond: 77.0, turb: 2.0 },
            { name: 'Dhemaji', lat: 27.4833, lng: 94.5667, risk: 'Low', ph: 7.0, temp: 28.0, cond: 74.0, turb: 1.8 },
            { name: 'Kokrajhar', lat: 26.4000, lng: 90.2667, risk: 'Low', ph: 6.9, temp: 28.3, cond: 81.0, turb: 2.1 }
        ];
        
        // Initialize the map
        this.map = L.map('assamMap').setView([26.2006, 92.9376], 7);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);
        
        // Add monitoring location markers
        this.addMonitoringMarkers();
    }
    
    addMonitoringMarkers() {
        this.monitoringLocations.forEach(location => {
            // Determine marker color based on risk level
            let markerColor = '#10b981'; // Green for low risk
            if (location.risk === 'Medium') markerColor = '#f59e0b'; // Orange for medium risk
            if (location.risk === 'High') markerColor = '#dc2626'; // Red for high risk
            
            // Create custom marker icon
            const markerIcon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="
                    background-color: ${markerColor};
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 12px;
                    font-weight: bold;
                ">${location.name.charAt(0)}</div>`,
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            });
            
            // Create popup content
            const popupContent = `
                <div style="font-family: Inter, sans-serif; min-width: 200px;">
                    <h3 style="margin: 0 0 10px 0; color: #1a202c; font-size: 16px;">${location.name}</h3>
                    <div style="display: flex; align-items: center; margin-bottom: 8px;">
                        <span style="background: ${markerColor}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600;">
                            ${location.risk} Risk
                        </span>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 14px;">
                        <div><strong>pH:</strong> ${location.ph}</div>
                        <div><strong>Temp:</strong> ${location.temp}°C</div>
                        <div><strong>Conductivity:</strong> ${location.cond} μS/cm</div>
                        <div><strong>Turbidity:</strong> ${location.turb} NTU</div>
                    </div>
                </div>
            `;
            
            // Add marker to map
            L.marker([location.lat, location.lng], { icon: markerIcon })
                .addTo(this.map)
                .bindPopup(popupContent);
        });
    }
    
    drawChart() {
        if (!this.chart || !this.chartData) return;
        
        const canvas = document.getElementById('waterQualityChart');
        const ctx = this.chart;
        const width = canvas.width;
        const height = canvas.height;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Set background
        ctx.fillStyle = '#fafbfc';
        ctx.fillRect(0, 0, width, height);
        
        // Draw border
        ctx.strokeStyle = '#d1d5db';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, width, height);
        
        if (this.chartData.ph.length === 0) {
            // Draw placeholder
            ctx.fillStyle = '#6b7280';
            ctx.font = '16px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('Loading real-time data...', width / 2, height / 2);
            return;
        }
        
        // Calculate data ranges
        const allData = [...this.chartData.ph, ...this.chartData.temperature];
        const minValue = Math.min(...allData.map(d => d.y));
        const maxValue = Math.max(...allData.map(d => d.y));
        const valueRange = maxValue - minValue;
        
        // Add padding
        const padding = 60;
        const chartWidth = width - 2 * padding;
        const chartHeight = height - 2 * padding;
        
        // Draw grid lines
        ctx.strokeStyle = '#f3f4f6';
        ctx.lineWidth = 1;
        
        // Horizontal grid lines
        for (let i = 0; i <= 5; i++) {
            const y = padding + (chartHeight / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
        
        // Vertical grid lines
        for (let i = 0; i <= 6; i++) {
            const x = padding + (chartWidth / 6) * i;
            ctx.beginPath();
            ctx.moveTo(x, padding);
            ctx.lineTo(x, height - padding);
            ctx.stroke();
        }
        
        // Draw pH line
        if (this.chartData.ph.length > 0) {
            ctx.strokeStyle = '#8b5cf6';
            ctx.lineWidth = 3;
            ctx.beginPath();
            
            this.chartData.ph.forEach((point, index) => {
                const x = padding + (chartWidth / (this.chartData.ph.length - 1)) * index;
                const y = height - padding - ((point.y - minValue) / valueRange) * chartHeight;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
        }
        
        // Draw temperature line
        if (this.chartData.temperature.length > 0) {
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 3;
            ctx.beginPath();
            
            this.chartData.temperature.forEach((point, index) => {
                const x = padding + (chartWidth / (this.chartData.temperature.length - 1)) * index;
                const y = height - padding - ((point.y - minValue) / valueRange) * chartHeight;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
        }
        
        // Draw data points
        this.chartData.ph.forEach((point, index) => {
            const x = padding + (chartWidth / (this.chartData.ph.length - 1)) * index;
            const y = height - padding - ((point.y - minValue) / valueRange) * chartHeight;
            
            ctx.fillStyle = '#8b5cf6';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });
        
        this.chartData.temperature.forEach((point, index) => {
            const x = padding + (chartWidth / (this.chartData.temperature.length - 1)) * index;
            const y = height - padding - ((point.y - minValue) / valueRange) * chartHeight;
            
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });
        
        // Draw legend
        const legendY = 30;
        const legendStartX = width - 200;
        
        // pH legend
        ctx.fillStyle = '#8b5cf6';
        ctx.beginPath();
        ctx.arc(legendStartX, legendY, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#374151';
        ctx.font = 'bold 14px Inter';
        ctx.fillText('pH Level', legendStartX + 20, legendY + 5);
        
        // Temperature legend
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(legendStartX, legendY + 25, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#374151';
        ctx.fillText('Temperature (°C)', legendStartX + 20, legendY + 30);
        
        // Y-axis labels
        ctx.fillStyle = '#6b7280';
        ctx.font = '12px Inter';
        ctx.textAlign = 'right';
        
        for (let i = 0; i <= 5; i++) {
            const value = minValue + (valueRange / 5) * (5 - i);
            const y = padding + (chartHeight / 5) * i;
            ctx.fillText(value.toFixed(1), padding - 10, y + 4);
        }
        
        // X-axis label
        ctx.fillStyle = '#6b7280';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Time (24 hours)', width / 2, height - 10);
    }
    
    startRealTimeUpdates() {
        // Update every 30 seconds
        setInterval(() => {
            if (this.isDataLoaded) {
                // Simulate real-time updates with small variations
                this.sensorData.ph += (Math.random() - 0.5) * 0.1;
                this.sensorData.temperature += (Math.random() - 0.5) * 0.5;
                this.sensorData.conductivity += (Math.random() - 0.5) * 10;
                this.sensorData.turbidity += (Math.random() - 0.5) * 0.1;
                
                // Keep values within reasonable ranges
                this.sensorData.ph = Math.max(6.0, Math.min(9.0, this.sensorData.ph));
                this.sensorData.temperature = Math.max(15, Math.min(35, this.sensorData.temperature));
                this.sensorData.conductivity = Math.max(50, Math.min(2000, this.sensorData.conductivity));
                this.sensorData.turbidity = Math.max(0.5, Math.min(15, this.sensorData.turbidity));
                
                this.updateSensorDisplay();
                this.updateDiseaseDisplay();
                this.updateIndividualDiseaseRisks();
                this.updateRiskFactors();
            }
        }, 30000);
    }
    
    updateLocationData() {
        console.log(`📍 Location changed to: ${this.currentLocation}`);
        
        if (this.map && this.monitoringLocations.length > 0) {
            if (this.currentLocation === 'assam') {
                // Show all locations
                this.map.setView([26.2006, 92.9376], 7);
            } else {
                // Find and focus on specific location
                const location = this.monitoringLocations.find(loc => 
                    loc.name.toLowerCase() === this.currentLocation.toLowerCase()
                );
                
                if (location) {
                    this.map.setView([location.lat, location.lng], 10);
                    
                    // Update sensor data to show location-specific values
                    this.sensorData = {
                        ph: location.ph,
                        temperature: location.temp,
                        conductivity: location.cond,
                        turbidity: location.turb
                    };
                    
                    this.updateSensorDisplay();
                    this.updateDiseaseDisplay();
                    this.updateIndividualDiseaseRisks();
                    this.updateRiskFactors();
                }
            }
        }
    }
    
    sendFeedback() {
        const input = document.getElementById('feedbackInput');
        const message = input.value.trim();
        
        if (message) {
            const messagesContainer = document.getElementById('feedbackMessages');
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false 
            });
            
            const messageElement = document.createElement('div');
            messageElement.className = 'message-bubble';
            messageElement.innerHTML = `
                <div class="message-header">
                    <span class="message-time">${timeString}</span>
                    <span class="message-sender">Community Member</span>
                </div>
                <div class="message-content">${message}</div>
            `;
            
            messagesContainer.appendChild(messageElement);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            
            input.value = '';
            
            // Show confirmation
            console.log('📝 Feedback sent:', message);
        }
    }
    
    downloadReport() {
        console.log('🔽 Download button clicked');
        
        // Show loading indicator
        const downloadBtn = document.querySelector('.download-btn');
        if (!downloadBtn) {
            console.error('❌ Download button not found');
            alert('Download button not found. Please refresh the page.');
            return;
        }
        
        const originalText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
        downloadBtn.disabled = true;
        
        console.log('📊 Starting report generation...');
        
        // Generate and download report
        this.generateSimplePDFReport();
        
        // Reset button after a short delay
        setTimeout(() => {
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
            console.log('✅ Button reset complete');
        }, 2000);
    }
    
    downloadJSONReport() {
        const reportData = {
            timestamp: new Date().toISOString(),
            location: this.currentLocation,
            sensorData: this.sensorData,
            diseaseRisk: this.calculateOverallDiseaseRisk(),
            recommendations: this.getHealthRecommendations()
        };
        
        const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `jalsetu-report-${this.currentLocation}-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('📊 JSON Report downloaded (PDF library not available)');
    }
    
    generateSimplePDFReport() {
        try {
            console.log('📝 Generating report content...');
            
            // Create a comprehensive text report
            const reportContent = this.generateReportContent();
            console.log('📄 Report content generated, length:', reportContent.length);
            
            // Create a blob with the report content
            const blob = new Blob([reportContent], { type: 'text/plain' });
            console.log('📦 Blob created, size:', blob.size);
            
            const url = URL.createObjectURL(blob);
            console.log('🔗 Object URL created:', url);
            
            // Create download link
            const a = document.createElement('a');
            a.href = url;
            a.download = `jalsetu-report-${this.currentLocation}-${new Date().toISOString().split('T')[0]}.txt`;
            a.style.display = 'none';
            
            console.log('📎 Download link created, filename:', a.download);
            
            document.body.appendChild(a);
            console.log('📎 Link added to DOM');
            
            // Trigger download
            a.click();
            console.log('🖱️ Click triggered');
            
            // Clean up
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                console.log('🧹 Cleanup completed');
            }, 100);
            
            console.log('📊 Report download initiated successfully');
        } catch (error) {
            console.error('❌ Error generating report:', error);
            alert('Error generating report: ' + error.message);
        }
    }
    
    generateReportContent() {
        const timestamp = new Date().toLocaleString();
        const overallRisk = this.calculateOverallDiseaseRisk();
        const recommendations = this.getHealthRecommendations();
        
        let report = `
JALSETU WATER QUALITY REPORT
============================

Generated: ${timestamp}
Location: ${this.currentLocation.charAt(0).toUpperCase() + this.currentLocation.slice(1)}

CURRENT WATER QUALITY PARAMETERS
================================
pH Level: ${this.sensorData.ph.toFixed(2)}
Temperature: ${this.sensorData.temperature.toFixed(1)}°C
Conductivity: ${this.sensorData.conductivity.toFixed(1)} μS/cm
Turbidity: ${this.sensorData.turbidity.toFixed(1)} NTU

DISEASE RISK ASSESSMENT
=======================
Overall Risk Level: ${overallRisk}

Individual Disease Risks:
• Cholera: ${this.calculateDiseaseRisk('cholera')}
• Typhoid: ${this.calculateDiseaseRisk('typhoid')}
• Dysentery: ${this.calculateDiseaseRisk('dysentery')}

HEALTH RECOMMENDATIONS
=====================
`;
        
        recommendations.forEach((rec, index) => {
            report += `${index + 1}. ${rec}\n`;
        });
        
        report += `
RISK FACTORS ANALYSIS
====================
pH Level: ${this.sensorData.ph.toFixed(2)} (${this.calculateFactorRisk('ph')} Risk)
Temperature: ${this.sensorData.temperature.toFixed(1)}°C (${this.calculateFactorRisk('temp')} Risk)
Conductivity: ${this.sensorData.conductivity.toFixed(1)} μS/cm (${this.calculateFactorRisk('cond')} Risk)
Turbidity: ${this.sensorData.turbidity.toFixed(1)} NTU (${this.calculateFactorRisk('turb')} Risk)

---
Generated by JalSetu - Bacterial Disease Detection System
For more information, visit the dashboard at your local monitoring station
        `;
        
        return report;
    }
    
    
    calculateOverallDiseaseRisk() {
        const { ph, temperature, conductivity, turbidity } = this.sensorData;
        let riskScore = 0;
        
        if (ph < 6.0 || ph > 9.0) riskScore += 3;
        else if (ph < 6.5 || ph > 8.5) riskScore += 2;
        else if (ph < 7.0 || ph > 8.0) riskScore += 1;
        
        if (temperature > 30 || temperature < 10) riskScore += 3;
        else if (temperature > 25 || temperature < 15) riskScore += 2;
        else if (temperature > 22 || temperature < 18) riskScore += 1;
        
        if (conductivity > 2000) riskScore += 3;
        else if (conductivity > 1000) riskScore += 2;
        else if (conductivity > 500) riskScore += 1;
        
        if (turbidity > 10) riskScore += 3;
        else if (turbidity > 5) riskScore += 2;
        else if (turbidity > 3) riskScore += 1;
        
        if (riskScore >= 8) return 'High';
        else if (riskScore >= 4) return 'Medium';
        else return 'Low';
    }
    
    getHealthRecommendations() {
        const risk = this.calculateOverallDiseaseRisk();
        
        switch (risk) {
            case 'High':
                return [
                    '⚠️ Avoid drinking untreated water immediately',
                    '🚰 Boil all water for at least 1 minute',
                    '🏥 Seek medical attention if symptoms appear'
                ];
            case 'Medium':
                return [
                    '🔍 Monitor water quality regularly',
                    '💧 Consider water treatment options',
                    '📊 Check for contamination sources'
                ];
            default:
                return [
                    '✅ Water quality parameters within safe ranges',
                    '💧 Continue regular monitoring',
                    '🌊 Maintain good hygiene practices'
                ];
        }
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BacterialDiseaseDetectionSystem();
});

// Global functions for HTML onclick events
function downloadReport() {
    console.log('🌐 Global downloadReport function called');
    if (window.dashboard) {
        console.log('📊 Calling dashboard downloadReport method');
        window.dashboard.downloadReport();
    } else {
        console.error('❌ Dashboard instance not found');
        alert('Dashboard not initialized. Please refresh the page.');
    }
}

// Live Demo Toggle Function
function toggleLiveDemo() {
    const toggle = document.getElementById('liveDemoToggle');
    const toggleLabel = document.getElementById('toggleLabel');
    const toggleSwitch = document.querySelector('.toggle-switch');
    
    if (toggle.checked) {
        // Connecting state
        toggleLabel.textContent = 'Connecting...';
        toggleSwitch.classList.add('connecting');
        toggleSwitch.classList.remove('connected');
        
        console.log('🔌 Starting Raspberry Pi connection...');
        
        // Simulate connection process
        setTimeout(() => {
            // Connected state
            toggleLabel.textContent = 'Connected to Pi';
            toggleSwitch.classList.remove('connecting');
            toggleSwitch.classList.add('connected');
            
            console.log('✅ Connected to Raspberry Pi');
            
            // Redirect to live demo page
            setTimeout(() => {
                window.location.href = 'live-demo.html';
            }, 1000);
            
        }, 3000);
        
    } else {
        // Disconnected state
        toggleLabel.textContent = 'Connect to Pi';
        toggleSwitch.classList.remove('connecting', 'connected');
        
        console.log('🔌 Disconnected from Raspberry Pi');
    }
}

function sendFeedback() {
    if (window.dashboard) {
        window.dashboard.sendFeedback();
    }
}

// Function to open live monitoring window
function openLiveMonitoring() {
    const liveWindow = window.open(
        'live-monitoring.html',
        'JalSetuLiveMonitoring',
        'width=1200,height=800,scrollbars=yes,resizable=yes,toolbar=no,menubar=no,location=no,status=no'
    );
    
    if (liveWindow) {
        liveWindow.focus();
        console.log('🔴 Live monitoring window opened');
    } else {
        alert('Please allow popups for live monitoring to work');
    }
}

// Make dashboard globally accessible
window.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new BacterialDiseaseDetectionSystem();
    
    // Fallback download function in case of timing issues
    window.downloadReportFallback = function() {
        console.log('🔄 Using fallback download function');
        if (window.dashboard) {
            window.dashboard.downloadReport();
        } else {
            console.error('❌ Dashboard not available, creating simple download');
            // Create a simple download as last resort
            const content = `JALSETU WATER QUALITY REPORT\n============================\n\nGenerated: ${new Date().toLocaleString()}\nLocation: Assam\n\nThis is a basic report. Please refresh the page for full functionality.`;
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'jalsetu-basic-report.txt';
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };
});
