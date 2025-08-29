// Marketing Digital SaaS - JavaScript
class MarketingAnalytics {
    constructor() {
        this.currentUser = null;
        this.data = [];
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkLoginStatus();
        this.loadTheme();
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

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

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

        // Use email as unique identifier (in real app, this would be API call)
        this.currentUser = {
            email: email,
            id: email.toLowerCase().replace(/[^a-z0-9]/g, '_')
        };

        // Create user data if doesn't exist
        if (!localStorage.getItem(`user_${this.currentUser.id}`)) {
            localStorage.setItem(`user_${this.currentUser.id}`, JSON.stringify([]));
        }

        this.hideLoginModal();
        this.updateUI();
        this.loadData();
        
        // Show welcome message
        console.log(`Bem-vindo, ${email}! Seus dados foram carregados.`);
        
        // Save login status
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    }

    checkLoginStatus() {
        // Check if localStorage is available
        if (typeof(Storage) === "undefined") {
            console.error('localStorage não está disponível neste navegador');
            alert('Seu navegador não suporta armazenamento local. Algumas funcionalidades podem não funcionar.');
            return;
        }

        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                this.loadData();
                console.log(`Usuário logado: ${this.currentUser.email}`);
            } catch (error) {
                console.error('Erro ao carregar usuário:', error);
                localStorage.removeItem('currentUser');
            }
        }
    }

    logout() {
        this.currentUser = null;
        this.data = [];
        localStorage.removeItem('currentUser');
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

        // Add to data array
        this.data.push(formData);
        
        // Save to localStorage
        try {
            localStorage.setItem(`user_${this.currentUser.id}`, JSON.stringify(this.data));
            console.log('Dados salvos com sucesso:', formData);
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            alert('Erro ao salvar dados. Tente novamente.');
            return;
        }
        
        // Reset form
        document.getElementById('dataForm').reset();
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
        
        // Update dashboard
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
        document.getElementById('totalProfit').textContent = `R$ ${monthProfit.toFixed(2)}`;
        document.getElementById('roi').textContent = `${monthROI.toFixed(1)}%`;
        document.getElementById('roas').textContent = `${monthROAS.toFixed(2)}x`;

        // Color coding for profit/loss
        const profitElement = document.getElementById('totalProfit');
        if (monthProfit >= 0) {
            profitElement.classList.remove('text-red-600');
            profitElement.classList.add('text-emerald-600');
        } else {
            profitElement.classList.remove('text-emerald-600');
            profitElement.classList.add('text-red-600');
        }
    }

    updateCharts() {
        this.updateMonthlyChart();
        this.updateDailyChart();
        this.updateWeeklyChart();
        this.updatePlatformCharts();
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

    updateWeeklyChart() {
        const ctx = document.getElementById('weeklyChart').getContext('2d');
        
        if (this.charts.weekly) {
            this.charts.weekly.destroy();
        }

        const last4Weeks = this.getLast4Weeks();
        const chartData = last4Weeks.map(week => {
            const weekData = this.data.filter(item => {
                const itemDate = new Date(item.date);
                return itemDate >= week.start && itemDate <= week.end;
            });
            const spent = weekData.reduce((sum, item) => sum + item.spent, 0);
            const revenue = weekData.reduce((sum, item) => sum + item.revenue, 0);
            return {
                week: week.label,
                spent: spent,
                revenue: revenue,
                profit: revenue - spent
            };
        });

        this.charts.weekly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartData.map(d => d.week),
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
                    },
                    {
                        label: 'Lucro',
                        data: chartData.map(d => d.profit),
                        backgroundColor: 'rgba(59, 130, 246, 0.8)',
                        borderColor: 'rgba(59, 130, 246, 1)',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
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

    updatePlatformCharts() {
        this.updatePlatformSpentChart();
        this.updatePlatformROASChart();
    }

    updatePlatformSpentChart() {
        const ctx = document.getElementById('platformSpentChart').getContext('2d');
        
        if (this.charts.platformSpent) {
            this.charts.platformSpent.destroy();
        }

        const platforms = ['Meta Ads', 'TikTok Ads', 'Outra'];
        const chartData = platforms.map(platform => {
            const platformData = this.data.filter(item => item.platform === platform);
            const spent = platformData.reduce((sum, item) => sum + item.spent, 0);
            const revenue = platformData.reduce((sum, item) => sum + item.revenue, 0);
            return {
                platform: platform,
                spent: spent,
                revenue: revenue
            };
        });

        this.charts.platformSpent = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: chartData.map(d => d.platform),
                datasets: [{
                    data: chartData.map(d => d.spent),
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(236, 72, 153, 0.8)',
                        'rgba(34, 197, 94, 0.8)'
                    ],
                    borderColor: [
                        'rgba(59, 130, 246, 1)',
                        'rgba(236, 72, 153, 1)',
                        'rgba(34, 197, 94, 1)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${context.label}: R$ ${value.toFixed(2)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    updatePlatformROASChart() {
        const ctx = document.getElementById('platformROASChart').getContext('2d');
        
        if (this.charts.platformROAS) {
            this.charts.platformROAS.destroy();
        }

        const platforms = ['Meta Ads', 'TikTok Ads', 'Outra'];
        const chartData = platforms.map(platform => {
            const platformData = this.data.filter(item => item.platform === platform);
            const spent = platformData.reduce((sum, item) => sum + item.spent, 0);
            const revenue = platformData.reduce((sum, item) => sum + item.revenue, 0);
            const roas = spent > 0 ? (revenue / spent) : 0;
            return {
                platform: platform,
                roas: roas
            };
        });

        this.charts.platformROAS = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartData.map(d => d.platform),
                datasets: [{
                    label: 'ROAS',
                    data: chartData.map(d => d.roas),
                    backgroundColor: chartData.map(d => d.roas >= 1 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'),
                    borderColor: chartData.map(d => d.roas >= 1 ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)'),
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(2) + 'x';
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `ROAS: ${context.parsed.toFixed(2)}x`;
                            }
                        }
                    }
                }
            }
        });
    }

    updatePlatformStats() {
        const platforms = ['Meta Ads', 'TikTok Ads', 'Outra'];
        const container = document.getElementById('platformStats');
        container.innerHTML = '';

        platforms.forEach(platform => {
            const platformData = this.data.filter(item => item.platform === platform);
            const spent = platformData.reduce((sum, item) => sum + item.spent, 0);
            const revenue = platformData.reduce((sum, item) => sum + item.revenue, 0);
            const profit = revenue - spent;
            const roas = spent > 0 ? (revenue / spent) : 0;

            const card = document.createElement('div');
            card.className = 'bg-gray-50 dark:bg-gray-700 p-4 rounded-lg';
            card.innerHTML = `
                <h4 class="font-semibold text-gray-900 dark:text-white mb-2">${platform}</h4>
                <div class="space-y-1 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-600 dark:text-gray-400">Gasto:</span>
                        <span class="font-medium dark:text-white">R$ ${spent.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600 dark:text-gray-400">Receita:</span>
                        <span class="font-medium dark:text-white">R$ ${revenue.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600 dark:text-gray-400">ROAS:</span>
                        <span class="font-medium dark:text-white">${roas.toFixed(2)}x</span>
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
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    ${new Date(item.date).toLocaleDateString('pt-BR')}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    ${item.platform}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    ${item.campaign || '-'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    R$ ${item.spent.toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    R$ ${item.revenue.toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm ${profit >= 0 ? 'text-green-600' : 'text-red-600'}">
                    R$ ${profit.toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    ${roi.toFixed(1)}%
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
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

    getLast4Weeks() {
        const weeks = [];
        const today = new Date();
        
        for (let i = 3; i >= 0; i--) {
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - (today.getDay() + 7 * i));
            weekStart.setHours(0, 0, 0, 0);
            
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            weekEnd.setHours(23, 59, 59, 999);
            
            const weekLabel = `Semana ${4-i} (${weekStart.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})} - ${weekEnd.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})})`;
            
            weeks.push({
                start: weekStart,
                end: weekEnd,
                label: weekLabel
            });
        }
        
        return weeks;
    }

    clearCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }

    // Theme management
    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
            this.updateThemeUI('dark');
        } else {
            document.documentElement.classList.remove('dark');
            this.updateThemeUI('light');
        }
    }

    toggleTheme() {
        const isDark = document.documentElement.classList.contains('dark');
        if (isDark) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            this.updateThemeUI('light');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            this.updateThemeUI('dark');
        }
    }

    updateThemeUI(theme) {
        const themeIcon = document.getElementById('themeIcon');
        const themeText = document.getElementById('themeText');
        
        if (theme === 'dark') {
            themeIcon.className = 'fas fa-moon mr-2';
            themeText.textContent = 'Escuro';
        } else {
            themeIcon.className = 'fas fa-sun mr-2';
            themeText.textContent = 'Claro';
        }
    }
}

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Initialize the application
const app = new MarketingAnalytics();
