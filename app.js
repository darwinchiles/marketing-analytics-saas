// Marketing Analytics SaaS - JavaScript
class MarketingAnalytics {
    constructor() {
        this.currentUser = null;
        this.data = [];
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadData();
        this.updateUI();
    }

    setupEventListeners() {
        // Login/Logout
        document.getElementById('loginBtn').addEventListener('click', () => this.showLoginModal());
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
        document.getElementById('getStartedBtn').addEventListener('click', () => this.showLoginModal());
        
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });

        // Data entry form
        document.getElementById('dataForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveData();
        });

        // Export buttons
        document.getElementById('exportCsv').addEventListener('click', () => this.exportCSV());
        document.getElementById('exportReport').addEventListener('click', () => this.exportMonthlyReport());

        // Close modal when clicking outside
        document.getElementById('loginModal').addEventListener('click', (e) => {
            if (e.target.id === 'loginModal') {
                this.hideLoginModal();
            }
        });

        // Set default date to today
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
    }

    showLoginModal() {
        document.getElementById('loginModal').classList.remove('hidden');
    }

    hideLoginModal() {
        document.getElementById('loginModal').classList.add('hidden');
        document.getElementById('loginForm').reset();
    }

    login() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (!email || !password) {
            alert('Por favor, preencha todos os campos');
            return;
        }

        // Simulate login (in real app, this would be API call)
        this.currentUser = {
            email: email,
            id: Date.now().toString()
        };

        // Create user data if doesn't exist
        if (!localStorage.getItem(`user_${this.currentUser.id}`)) {
            localStorage.setItem(`user_${this.currentUser.id}`, JSON.stringify([]));
        }

        this.hideLoginModal();
        this.updateUI();
        this.loadData();
    }

    logout() {
        this.currentUser = null;
        this.data = [];
        this.updateUI();
        this.clearCharts();
    }

    updateUI() {
        const isLoggedIn = !!this.currentUser;
        
        document.getElementById('loginBtn').classList.toggle('hidden', isLoggedIn);
        document.getElementById('logoutBtn').classList.toggle('hidden', !isLoggedIn);
        document.getElementById('dashboard').classList.toggle('hidden', !isLoggedIn);
        document.getElementById('welcomeScreen').classList.toggle('hidden', isLoggedIn);

        if (isLoggedIn) {
            this.updateDashboard();
        }
    }

    loadData() {
        if (!this.currentUser) return;
        
        const userData = localStorage.getItem(`user_${this.currentUser.id}`);
        this.data = userData ? JSON.parse(userData) : [];
        this.updateDashboard();
    }

    saveData() {
        if (!this.currentUser) {
            alert('Por favor, faça login primeiro');
            return;
        }

        const formData = {
            id: Date.now().toString(),
            date: document.getElementById('date').value,
            platform: document.getElementById('platform').value,
            spent: parseFloat(document.getElementById('spent').value) || 0,
            revenue: parseFloat(document.getElementById('revenue').value) || 0,
            campaign: document.getElementById('campaign').value || '',
            timestamp: new Date().toISOString()
        };

        if (!formData.date || !formData.platform || formData.spent <= 0) {
            alert('Por favor, preencha os campos obrigatórios (Data, Plataforma, Valor Gasto)');
            return;
        }

        this.data.push(formData);
        localStorage.setItem(`user_${this.currentUser.id}`, JSON.stringify(this.data));
        
        document.getElementById('dataForm').reset();
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
        
        this.updateDashboard();
        alert('Dados salvos com sucesso!');
    }

    updateDashboard() {
        this.updateStats();
        this.updateCharts();
        this.updateDataTable();
        this.updatePlatformStats();
    }

    updateStats() {
        const today = new Date().toISOString().split('T')[0];
        const currentMonth = new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0');

        // Today's data
        const todayData = this.data.filter(item => item.date === today);
        const todaySpent = todayData.reduce((sum, item) => sum + item.spent, 0);
        const todayRevenue = todayData.reduce((sum, item) => sum + item.revenue, 0);
        const todayProfit = todayRevenue - todaySpent;
        const todayROI = todaySpent > 0 ? ((todayProfit / todaySpent) * 100) : 0;
        const todayROAS = todaySpent > 0 ? (todayRevenue / todaySpent) : 0;

        // Month's data
        const monthData = this.data.filter(item => item.date.startsWith(currentMonth));
        const monthSpent = monthData.reduce((sum, item) => sum + item.spent, 0);
        const monthRevenue = monthData.reduce((sum, item) => sum + item.revenue, 0);
        const monthProfit = monthRevenue - monthSpent;
        const monthROI = monthSpent > 0 ? ((monthProfit / monthSpent) * 100) : 0;
        const monthROAS = monthSpent > 0 ? (monthRevenue / monthSpent) : 0;

        // Update stats display
        document.getElementById('totalSpent').textContent = `R$ ${monthSpent.toFixed(2)}`;
        document.getElementById('totalRevenue').textContent = `R$ ${monthRevenue.toFixed(2)}`;
        document.getElementById('roi').textContent = `${monthROI.toFixed(1)}%`;
        document.getElementById('roas').textContent = `${monthROAS.toFixed(2)}x`;

        // Color coding for profit/loss
        const profitElement = document.getElementById('totalRevenue');
        if (monthProfit >= 0) {
            profitElement.classList.remove('text-red-600');
            profitElement.classList.add('text-green-600');
        } else {
            profitElement.classList.remove('text-green-600');
            profitElement.classList.add('text-red-600');
        }
    }

    updateCharts() {
        this.updateMonthlyChart();
        this.updateDailyChart();
    }

    updateMonthlyChart() {
        const ctx = document.getElementById('monthlyChart').getContext('2d');
        
        if (this.charts.monthly) {
            this.charts.monthly.destroy();
        }

        const last30Days = this.getLast30Days();
        const chartData = last30Days.map(date => {
            const dayData = this.data.filter(item => item.date === date);
            return {
                date: date,
                spent: dayData.reduce((sum, item) => sum + item.spent, 0),
                revenue: dayData.reduce((sum, item) => sum + item.revenue, 0)
            };
        });

        this.charts.monthly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartData.map(d => new Date(d.date).toLocaleDateString('pt-BR')),
                datasets: [
                    {
                        label: 'Gasto',
                        data: chartData.map(d => d.spent),
                        backgroundColor: 'rgba(239, 68, 68, 0.8)',
                        borderColor: 'rgba(239, 68, 68, 1)',
                        borderWidth: 1
                    },
                    {
                        label: 'Receita',
                        data: chartData.map(d => d.revenue),
                        backgroundColor: 'rgba(34, 197, 94, 0.8)',
                        borderColor: 'rgba(34, 197, 94, 1)',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        ticks: {
                            maxRotation: 45,
                            minRotation: 0
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'R$ ' + value.toFixed(2);
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 12,
                            padding: 10
                        }
                    }
                }
            }
        });
    }

    updateDailyChart() {
        const ctx = document.getElementById('dailyChart').getContext('2d');
        
        if (this.charts.daily) {
            this.charts.daily.destroy();
        }

        const last30Days = this.getLast30Days();
        const chartData = last30Days.map(date => {
            const dayData = this.data.filter(item => item.date === date);
            const spent = dayData.reduce((sum, item) => sum + item.spent, 0);
            const revenue = dayData.reduce((sum, item) => sum + item.revenue, 0);
            return {
                date: date,
                profit: revenue - spent
            };
        });

        this.charts.daily = new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartData.map(d => new Date(d.date).toLocaleDateString('pt-BR')),
                datasets: [{
                    label: 'Lucro/Prejuízo Diário',
                    data: chartData.map(d => d.profit),
                    borderColor: 'rgba(59, 130, 246, 1)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        ticks: {
                            maxRotation: 45,
                            minRotation: 0
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'R$ ' + value.toFixed(2);
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 12,
                            padding: 10
                        }
                    }
                }
            }
        });
    }

    updatePlatformStats() {
        const platforms = ['Meta Ads', 'TikTok Ads', 'Google Ads', 'Outra'];
        const container = document.getElementById('platformStats');
        container.innerHTML = '';

        platforms.forEach(platform => {
            const platformData = this.data.filter(item => item.platform === platform);
            const spent = platformData.reduce((sum, item) => sum + item.spent, 0);
            const revenue = platformData.reduce((sum, item) => sum + item.revenue, 0);
            const profit = revenue - spent;
            const roas = spent > 0 ? (revenue / spent) : 0;

            const card = document.createElement('div');
            card.className = 'bg-gray-50 p-4 rounded-lg';
            card.innerHTML = `
                <h4 class="font-semibold text-gray-900 mb-2">${platform}</h4>
                <div class="space-y-1 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-600">Gasto:</span>
                        <span class="font-medium">R$ ${spent.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Receita:</span>
                        <span class="font-medium">R$ ${revenue.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">ROAS:</span>
                        <span class="font-medium">${roas.toFixed(2)}x</span>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    updateDataTable() {
        const tbody = document.getElementById('dataTableBody');
        tbody.innerHTML = '';

        // Sort data by date (newest first)
        const sortedData = [...this.data].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedData.forEach(item => {
            const profit = item.revenue - item.spent;
            const roi = item.spent > 0 ? ((profit / item.spent) * 100) : 0;
            const roas = item.spent > 0 ? (item.revenue / item.spent) : 0;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${new Date(item.date).toLocaleDateString('pt-BR')}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${item.platform}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${item.campaign || '-'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    R$ ${item.spent.toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    R$ ${item.revenue.toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm ${profit >= 0 ? 'text-green-600' : 'text-red-600'}">
                    R$ ${profit.toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${roi.toFixed(1)}%
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button onclick="app.deleteData('${item.id}')" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    deleteData(id) {
        if (confirm('Tem certeza que deseja excluir este registro?')) {
            this.data = this.data.filter(item => item.id !== id);
            localStorage.setItem(`user_${this.currentUser.id}`, JSON.stringify(this.data));
            this.updateDashboard();
        }
    }

    exportCSV() {
        if (this.data.length === 0) {
            alert('Não há dados para exportar');
            return;
        }

        const headers = ['Data', 'Plataforma', 'Campanha', 'Gasto (R$)', 'Receita (R$)', 'Lucro (R$)', 'ROI (%)', 'ROAS'];
        const csvContent = [
            headers.join(','),
            ...this.data.map(item => {
                const profit = item.revenue - item.spent;
                const roi = item.spent > 0 ? ((profit / item.spent) * 100) : 0;
                const roas = item.spent > 0 ? (item.revenue / item.spent) : 0;
                
                return [
                    item.date,
                    item.platform,
                    item.campaign || '',
                    item.spent.toFixed(2),
                    item.revenue.toFixed(2),
                    profit.toFixed(2),
                    roi.toFixed(1),
                    roas.toFixed(2)
                ].join(',');
            })
        ].join('\n');

        this.downloadFile(csvContent, 'marketing_data.csv', 'text/csv');
    }

    exportMonthlyReport() {
        const currentMonth = new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0');
        const monthData = this.data.filter(item => item.date.startsWith(currentMonth));
        
        if (monthData.length === 0) {
            alert('Não há dados para o mês atual');
            return;
        }

        const totalSpent = monthData.reduce((sum, item) => sum + item.spent, 0);
        const totalRevenue = monthData.reduce((sum, item) => sum + item.revenue, 0);
        const totalProfit = totalRevenue - totalSpent;
        const roi = totalSpent > 0 ? ((totalProfit / totalSpent) * 100) : 0;
        const roas = totalSpent > 0 ? (totalRevenue / totalSpent) : 0;

        const report = `
RELATÓRIO MENSAL - ${new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}

RESUMO GERAL:
- Total Gasto: R$ ${totalSpent.toFixed(2)}
- Total Receita: R$ ${totalRevenue.toFixed(2)}
- Lucro/Prejuízo: R$ ${totalProfit.toFixed(2)}
- ROI: ${roi.toFixed(1)}%
- ROAS: ${roas.toFixed(2)}x

DETALHAMENTO POR PLATAFORMA:
${this.getPlatformBreakdown(monthData)}

DADOS DIÁRIOS:
${this.getDailyBreakdown(monthData)}
        `.trim();

        this.downloadFile(report, `relatorio_${currentMonth}.txt`, 'text/plain');
    }

    getPlatformBreakdown(data) {
        const platforms = {};
        data.forEach(item => {
            if (!platforms[item.platform]) {
                platforms[item.platform] = { spent: 0, revenue: 0 };
            }
            platforms[item.platform].spent += item.spent;
            platforms[item.platform].revenue += item.revenue;
        });

        return Object.entries(platforms).map(([platform, stats]) => {
            const profit = stats.revenue - stats.spent;
            const roi = stats.spent > 0 ? ((profit / stats.spent) * 100) : 0;
            const roas = stats.spent > 0 ? (stats.revenue / stats.spent) : 0;
            
            return `
${platform}:
  - Gasto: R$ ${stats.spent.toFixed(2)}
  - Receita: R$ ${stats.revenue.toFixed(2)}
  - Lucro: R$ ${profit.toFixed(2)}
  - ROI: ${roi.toFixed(1)}%
  - ROAS: ${roas.toFixed(2)}x`;
        }).join('\n');
    }

    getDailyBreakdown(data) {
        const dailyStats = {};
        data.forEach(item => {
            if (!dailyStats[item.date]) {
                dailyStats[item.date] = { spent: 0, revenue: 0 };
            }
            dailyStats[item.date].spent += item.spent;
            dailyStats[item.date].revenue += item.revenue;
        });

        return Object.entries(dailyStats)
            .sort(([a], [b]) => new Date(a) - new Date(b))
            .map(([date, stats]) => {
                const profit = stats.revenue - stats.spent;
                return `${date}: Gasto R$ ${stats.spent.toFixed(2)} | Receita R$ ${stats.revenue.toFixed(2)} | Lucro R$ ${profit.toFixed(2)}`;
            }).join('\n');
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    getLast30Days() {
        const dates = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            dates.push(date.toISOString().split('T')[0]);
        }
        return dates;
    }

    clearCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
}

// Initialize the application
const app = new MarketingAnalytics();
