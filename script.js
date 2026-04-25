// Global variables
let currentUser = '';
let workStartTime = null;
let workEndTime = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize date and connection status on main page
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        initializeDateDisplay();
        initializeConnectionStatus();
    }
    
    // Check if we're on the worker dashboard and set the user
    if (window.location.pathname.includes('entry.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        currentUser = urlParams.get('user') || '';
        updateWelcomeMessage();
        initializeWorkerDashboard();
    }
    
    // Initialize worker info on all sub-pages
    if (window.location.pathname.includes('pumps.html') || 
        window.location.pathname.includes('spending.html') || 
        window.location.pathname.includes('customers.html') || 
        window.location.pathname.includes('final-report.html')) {
        initializeWorkerInfo();
        initializeDateDisplay();
    }
    
    // Check if we're on the pumps page
    if (window.location.pathname.includes('pumps.html')) {
        initializePumpsPage();
    }
    
    // Check if we're on the spending page
    if (window.location.pathname.includes('spending.html')) {
        initializeSpendingPage();
        setupSpendingCalculation();
    }
    
    // Check if we're on the customers page
    if (window.location.pathname.includes('customers.html')) {
        initializeCustomersPage();
        setupAbuAqeelTable();
    }
    
    // Check if we're on the debts page
    if (window.location.pathname.includes('debts.html')) {
        initializeDebtsPage();
    }
        
    // Check if we're on the final report page
    if (window.location.pathname.includes('final-report.html')) {
        initializeFinalReportPage();
    }
    
    // Check if we're on the dashboard and load reports
    if (window.location.pathname.includes('dashboard.html')) {
        loadDashboardData();
    }
    
    // Setup form submission
    const entryForm = document.getElementById('entryForm');
    if (entryForm) {
        entryForm.addEventListener('submit', handleFormSubmit);
    }
});

// Navigation functions
function goToEntry(userName) {
    // Save selected worker to localStorage
    localStorage.setItem('selectedWorker', userName);
    window.location.href = `entry.html?user=${encodeURIComponent(userName)}`;
}

function goToDashboard() {
    window.location.href = 'dashboard.html';
}

function goBack() {
    window.location.href = 'index.html';
}

// Update welcome message on entry page
function updateWelcomeMessage() {
    const welcomeMessage = document.getElementById('welcome-message');
    if (welcomeMessage && currentUser) {
        welcomeMessage.textContent = `مرحباً بك يا ${currentUser}`;
    }
}

// Handle form submission
function handleFormSubmit(event) {
    event.preventDefault();
    
    const quantity = document.getElementById('quantity').value;
    const notes = document.getElementById('notes').value;
    
    if (!quantity) {
        alert('الرجاء إدخال الكمية');
        return;
    }
    
    // Create report object
    const report = {
        name: currentUser,
        quantity: parseInt(quantity),
        notes: notes || 'لا توجد ملاحظات',
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString('ar-SA')
    };
    
    // Save to localStorage
    saveReport(report);
    
    // Show success message
    showSuccessMessage();
}

// Save report to localStorage
function saveReport(report) {
    let reports = JSON.parse(localStorage.getItem('reports') || '[]');
    reports.push(report);
    localStorage.setItem('reports', JSON.stringify(reports));
}

// Show success message
function showSuccessMessage() {
    const form = document.getElementById('entryForm');
    const successMessage = document.getElementById('successMessage');
    
    if (form && successMessage) {
        form.style.display = 'none';
        successMessage.style.display = 'block';
    }
}

// Initialize worker info on sub-pages
function initializeWorkerInfo() {
    // Get selected worker from localStorage
    const selectedWorker = localStorage.getItem('selectedWorker') || 'سعد';
    
    // Update worker name display
    const workerNameElements = document.querySelectorAll('#selectedWorkerName');
    workerNameElements.forEach(element => {
        if (element) {
            element.textContent = selectedWorker;
        }
    });
}

// Load dashboard data
function loadDashboardData() {
    // Set current date
    const currentDateElement = document.getElementById('current-date');
    if (currentDateElement) {
        const today = new Date().toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        currentDateElement.textContent = today;
    }
    
    // Load and display reports
    displayTodayReports();
}

// Display today's reports
function displayTodayReports() {
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    const today = new Date().toLocaleDateString('ar-SA');
    
    // Filter today's reports
    const todayReports = reports.filter(report => report.date === today);
    
    const tableBody = document.getElementById('reportsTableBody');
    const noReports = document.getElementById('noReports');
    const table = document.getElementById('reportsTable');
    
    if (todayReports.length === 0) {
        if (table) table.style.display = 'none';
        if (noReports) noReports.style.display = 'block';
        return;
    }
    
    if (table) table.style.display = 'table';
    if (noReports) noReports.style.display = 'none';
    
    if (tableBody) {
        tableBody.innerHTML = '';
        
        todayReports.forEach(report => {
            const row = document.createElement('tr');
            const time = new Date(report.timestamp).toLocaleTimeString('ar-SA', {
                hour: '2-digit',
                minute: '2-digit'
            });
            
            row.innerHTML = `
                <td>${report.name}</td>
                <td>${report.quantity}</td>
                <td>${report.notes}</td>
                <td>${time}</td>
            `;
            
            tableBody.appendChild(row);
        });
    }
}

// Export table as image
function exportTable() {
    const tableContainer = document.getElementById('reports-table-container');
    
    if (!tableContainer) {
        alert('لم يتم العثور على جدول التقارير');
        return;
    }
    
    // Use html2canvas to capture the table
    html2canvas(tableContainer, {
        backgroundColor: '#1e293b',
        scale: 2,
        logging: false,
        useCORS: true
    }).then(canvas => {
        // Create download link
        const link = document.createElement('a');
        const today = new Date().toLocaleDateString('ar-SA').replace(/\//g, '-');
        link.download = `تقرير-اليوم-${today}.png`;
        link.href = canvas.toDataURL();
        link.click();
    }).catch(error => {
        console.error('Error exporting table:', error);
        alert('حدث خطأ أثناء تصدير الجدول. الرجاء المحاولة مرة أخرى.');
    });
}

// Utility function to format Arabic date
function formatArabicDate(date) {
    return new Date(date).toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Utility function to format Arabic time
function formatArabicTime(date) {
    return new Date(date).toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Initialize date display
function initializeDateDisplay() {
    updateDate();
    // Update date every minute (no seconds needed)
    setInterval(updateDate, 60000);
}

// Update date display
function updateDate() {
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        dateElement.textContent = now.toLocaleDateString('ar-SA', options);
    }
}

// Initialize connection status
function initializeConnectionStatus() {
    updateConnectionStatus();
    // Check connection status every 5 seconds
    setInterval(updateConnectionStatus, 5000);
    
    // Listen for online/offline events
    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);
}

// Update connection status
function updateConnectionStatus() {
    const statusElement = document.getElementById('connectionStatus');
    const iconElement = document.getElementById('statusIcon');
    const textElement = document.getElementById('statusText');
    
    if (statusElement && iconElement && textElement) {
        if (navigator.onLine) {
            // Test actual connectivity by trying to fetch a small resource
            testConnectivity().then(isConnected => {
                if (isConnected) {
                    statusElement.className = 'connection-status online';
                    iconElement.textContent = '📶';
                    textElement.textContent = 'متصل بالإنترنت';
                } else {
                    statusElement.className = 'connection-status offline';
                    iconElement.textContent = '❌';
                    textElement.textContent = 'مشاكل في الاتصال';
                }
            });
        } else {
            statusElement.className = 'connection-status offline';
            iconElement.textContent = '❌';
            textElement.textContent = 'غير متصل';
        }
    }
}

// Test actual connectivity
async function testConnectivity() {
    try {
        // Try to fetch a small resource with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        const response = await fetch('https://httpbin.org/json', {
            method: 'HEAD',
            signal: controller.signal,
            cache: 'no-cache'
        });
        
        clearTimeout(timeoutId);
        return response.ok;
    } catch (error) {
        return false;
    }
}

// Navigation Functions
function goToPumps() {
    window.location.href = 'pumps.html';
}

function goToDebts() {
    window.location.href = 'spending.html';
}

function goToCustomers() {
    window.location.href = 'customers.html';
}

function goToFinalReport() {
    window.location.href = 'final-report.html';
}

// Initialize Worker Dashboard
function initializeWorkerDashboard() {
    // Start work session if not already started
    if (!workStartTime) {
        workStartTime = new Date();
        
        // Store work session
        const workSession = {
            user: currentUser,
            startTime: workStartTime.toISOString(),
            date: workStartTime.toLocaleDateString('ar-SA')
        };
        
        const todaySessions = JSON.parse(localStorage.getItem('workSessions') || '[]');
        todaySessions.push(workSession);
        localStorage.setItem('workSessions', JSON.stringify(todaySessions));
    }
    
    // Set current date in header
    const dateHeader = document.getElementById('currentDateHeader');
    if (dateHeader) {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        dateHeader.textContent = now.toLocaleDateString('ar-SA', options);
    }
    
    // Load quick stats
    loadQuickStats();
}

// Load Quick Stats
function loadQuickStats() {
    // Get data from localStorage
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    const today = new Date().toLocaleDateString('ar-SA');
    const todayReports = reports.filter(report => report.date === today);
    
    // Calculate stats
    const totalSales = todayReports.reduce((sum, report) => sum + (report.quantity || 0), 0);
    const workHours = 8; // Default work hours
    const reportsCount = todayReports.length;
    
    // Update display
    document.getElementById('totalSales').textContent = totalSales;
    document.getElementById('workHours').textContent = workHours;
    document.getElementById('reportsCount').textContent = reportsCount;
}

// Calculate Quantity and Sales
function calculateQuantityAndSales() {
    console.log('Calculating quantity and sales...');
    const tableRows = document.querySelectorAll('.pumps-table tbody tr');
    console.log(`Found ${tableRows.length} table rows`);
    
    tableRows.forEach((row, index) => {
        const openingInput = row.querySelector('input[data-type="opening"]');
        const closingInput = row.querySelector('input[data-type="closing"]');
        const quantityCell = row.querySelector('.quantity-value');
        const salesInput = row.querySelector('input[data-type="sales"]');
        
        console.log(`Row ${index}:`, {
            openingInput: openingInput ? 'found' : 'not found',
            closingInput: closingInput ? 'found' : 'not found',
            quantityCell: quantityCell ? 'found' : 'not found',
            salesInput: salesInput ? 'found' : 'not found'
        });
        
        if (openingInput && closingInput && quantityCell && salesInput) {
            const opening = parseFloat(openingInput.value) || 0;
            const closing = parseFloat(closingInput.value) || 0;
            
            console.log(`Row ${index} values - Opening: ${opening}, Closing: ${closing}`);
            
            // Calculate quantity
            const quantity = closing - opening;
            quantityCell.textContent = quantity;
            
            // Change color to red if quantity is negative
            if (quantity < 0) {
                quantityCell.style.color = '#ef4444';
                quantityCell.style.fontWeight = '700';
            } else {
                quantityCell.style.color = '';
                quantityCell.style.fontWeight = '';
            }
            
            // Calculate sales (quantity * 0.41) and round up to nearest integer
            const sales = Math.ceil(quantity * 0.41);
            salesInput.value = sales;
            
            console.log(`Row ${index} results - Quantity: ${quantity}, Sales: ${sales}`);
        }
    });
    
    // Update summary
    updatePumpsSummary();
    console.log('Calculation complete');
}

// Test function to verify sales calculation
function testSalesCalculation() {
    console.log('Testing sales calculation...');
    
    // Test with sample data
    const testOpening = 100;
    const testClosing = 120;
    const quantity = testClosing - testOpening;
    const sales = Math.ceil(quantity * 0.41);
    
    console.log(`Opening: ${testOpening}, Closing: ${testClosing}`);
    console.log(`Quantity: ${quantity}, Sales: ${sales}`);
    
    // Test actual inputs
    const firstOpening = document.querySelector('input[data-type="opening"]');
    const firstClosing = document.querySelector('input[data-type="closing"]');
    const firstSales = document.querySelector('input[data-type="sales"]');
    
    if (firstOpening && firstClosing && firstSales) {
        firstOpening.value = testOpening;
        firstClosing.value = testClosing;
        calculateQuantityAndSales();
        
        console.log(`Set opening to: ${firstOpening.value}`);
        console.log(`Set closing to: ${firstClosing.value}`);
        console.log(`Calculated sales: ${firstSales.value}`);
    }
}

// Initialize Pumps Page
function initializePumpsPage() {
    console.log('Initializing pumps page...');
    
    // Set current date in header
    const dateHeader = document.getElementById('currentDateHeader');
    if (dateHeader) {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        dateHeader.textContent = now.toLocaleDateString('ar-SA', options);
        console.log('Date set successfully');
    }
    
    // Add event listeners to meter inputs
    const meterInputs = document.querySelectorAll('.meter-input');
    console.log(`Found ${meterInputs.length} meter inputs`);
    
    meterInputs.forEach((input, index) => {
        console.log(`Adding event listener to input ${index}:`, input);
        input.addEventListener('input', function() {
            console.log('Input event triggered');
            calculateQuantityAndSales();
        });
        input.addEventListener('change', function() {
            console.log('Change event triggered');
            calculateQuantityAndSales();
        });
    });
    
    // Check sales inputs
    const salesInputs = document.querySelectorAll('.sales-input');
    console.log(`Found ${salesInputs.length} sales inputs`);
    
    // Initialize with empty values
    calculateQuantityAndSales();
    
    // Initialize summary
    updatePumpsSummary();
    
    console.log('Pumps page initialization complete');
}

// Load Pumps Data
function loadPumpsData() {
    const pumpsData = JSON.parse(localStorage.getItem('pumpsData') || '{}');
    
    // Update summary
    updatePumpsSummary(pumpsData);
}

// Update Pumps Summary
function updatePumpsSummary(data) {
    let totalQuantity = 0;
    let totalSales = 0;
    
    // Get all quantity values from the table
    const quantityCells = document.querySelectorAll('.quantity-value');
    const salesInputs = document.querySelectorAll('.sales-input');
    
    // Sum up quantities from all arms
    quantityCells.forEach(cell => {
        const quantity = parseFloat(cell.textContent) || 0;
        totalQuantity += quantity;
    });
    
    // Sum up sales from all arms
    salesInputs.forEach(input => {
        const sales = parseFloat(input.value) || 0;
        totalSales += sales;
    });
    
    // Update summary fields
    const totalQuantityInput = document.getElementById('totalQuantity');
    const totalSalesInput = document.getElementById('totalSales');
    
    if (totalQuantityInput) {
        totalQuantityInput.value = Math.ceil(totalQuantity);
    }
    
    if (totalSalesInput) {
        totalSalesInput.value = Math.ceil(totalSales);
    }
}

// Save Pump Data
function savePumpData() {
    const pumpsData = {};
    
    // Collect data from all meter inputs in the table
    const meterInputs = document.querySelectorAll('.meter-input');
    const salesInputs = document.querySelectorAll('.sales-input');
    const armsData = {};
    
    // Group meter data by pump and arm
    meterInputs.forEach(input => {
        const pump = parseInt(input.dataset.pump);
        const arm = parseInt(input.dataset.arm);
        const type = input.dataset.type;
        const value = parseFloat(input.value || 0);
        
        if (!armsData[pump]) {
            armsData[pump] = {};
        }
        if (!armsData[pump][arm]) {
            armsData[pump][arm] = {
                armNumber: arm,
                openingMeter: 0,
                closingMeter: 0,
                quantity: 0,
                sales: 0,
                status: 'online'
            };
        }
        
        armsData[pump][arm][type] = value;
        
        // Calculate quantity
        if (armsData[pump][arm].openingMeter && armsData[pump][arm].closingMeter) {
            armsData[pump][arm].quantity = armsData[pump][arm].closingMeter - armsData[pump][arm].openingMeter;
        }
        
        // Check if arm is disabled (offline)
        if (input.disabled) {
            armsData[pump][arm].status = 'offline';
        }
    });
    
    // Add sales data
    salesInputs.forEach(input => {
        const pump = parseInt(input.dataset.pump);
        const arm = parseInt(input.dataset.arm);
        const value = parseFloat(input.value || 0);
        
        if (armsData[pump] && armsData[pump][arm]) {
            armsData[pump][arm].sales = value;
        }
    });
    
    // Convert to the expected format
    for (let i = 1; i <= 4; i++) {
        const arms = [];
        for (let j = 1; j <= 2; j++) {
            const armNumber = (i - 1) * 2 + j;
            if (armsData[i] && armsData[i][armNumber]) {
                arms.push(armsData[i][armNumber]);
            } else {
                arms.push({
                    armNumber: armNumber,
                    openingMeter: 0,
                    closingMeter: 0,
                    quantity: 0,
                    sales: 0,
                    status: (i === 4) ? 'offline' : 'online'
                });
            }
        }
        
        pumpsData[`pump${i}`] = {
            status: (i === 4) ? 'offline' : 'online',
            arms,
            notes: '',
            timestamp: new Date().toISOString()
        };
    }
    
    // Save to localStorage
    localStorage.setItem('pumpsData', JSON.stringify(pumpsData));
    
    // Update summary
    updatePumpsSummary(pumpsData);
    
    // Show success message
    alert('تم حفظ بيانات المضخات بنجاح!');
}

// Calculate and update quantities automatically
function updateQuantities() {
    const meterInputs = document.querySelectorAll('.meter-input');
    const armData = {};
    
    // Group meter data by arm
    meterInputs.forEach(input => {
        const pump = parseInt(input.dataset.pump);
        const arm = parseInt(input.dataset.arm);
        const type = input.dataset.type;
        const value = parseFloat(input.value || 0);
        
        if (!armData[arm]) {
            armData[arm] = {};
        }
        armData[arm][type] = value;
    });
    
    // Update quantity displays
    Object.keys(armData).forEach(arm => {
        const opening = armData[arm].opening || 0;
        const closing = armData[arm].closing || 0;
        const quantity = closing - opening;
        
        // Find the quantity cell for this arm
        const quantityCells = document.querySelectorAll('.quantity-value');
        quantityCells.forEach((cell, index) => {
            if (index + 1 === parseInt(arm)) {
                cell.textContent = quantity.toFixed(2);
            }
        });
    });
}

// Add event listeners for automatic quantity calculation
document.addEventListener('DOMContentLoaded', function() {
    // Add input event listeners to all meter inputs
    const meterInputs = document.querySelectorAll('.meter-input');
    meterInputs.forEach(input => {
        input.addEventListener('input', updateQuantities);
    });
});

// Reset Form
function resetForm() {
    // Clear all meter inputs in the table
    document.querySelectorAll('.meter-input').forEach(input => {
        if (!input.disabled) {
            input.value = '';
        }
    });
    
    // Clear all sales inputs in the table
    document.querySelectorAll('.sales-input').forEach(input => {
        if (!input.disabled) {
            input.value = '';
        }
    });
    
    // Reset quantity displays
    document.querySelectorAll('.quantity-value').forEach(cell => {
        cell.textContent = '0.00';
    });
}

// Initialize Spending Page
function initializeSpendingPage() {
    // Set current date in header
    const dateHeader = document.getElementById('currentDateHeader');
    if (dateHeader) {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        dateHeader.textContent = now.toLocaleDateString('ar-SA', options);
    }
    
    // Set today's date as default due date
    const dueDateInput = document.getElementById('dueDate');
    if (dueDateInput) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 7); // Default due date is 7 days from now
        dueDateInput.value = tomorrow.toISOString().split('T')[0];
    }
    
    loadSpending();
}

// Load Spending
function loadSpending() {
    const spending = JSON.parse(localStorage.getItem('spending') || '[]');
    const tableBody = document.getElementById('spendingTableBody');
    const debtsTableBody = document.getElementById('debtsTableBody');
    const noDebts = document.getElementById('noDebts');
    const debtSelect = document.getElementById('debtSelect');
    
    if (spending.length === 0) {
        if (tableBody) tableBody.innerHTML = '';
        if (debtsTableBody) {
            debtsTableBody.innerHTML = `
                <tr class="empty-state">
                    <td colspan="4">
                        <div class="empty-message">
                            <span class="empty-icon">📝</span>
                            <p>لا توجد صرفيات مسجلة</p>
                            <button class="btn-primary" onclick="addNewDebtRow()">إضافة أول صرفية</button>
                        </div>
                    </td>
                </tr>
            `;
        }
        if (noDebts) noDebts.style.display = 'block';
        if (debtSelect) debtSelect.innerHTML = '<option value="">لا توجد صرفيات</option>';
        return;
    }
    
    if (noDebts) noDebts.style.display = 'none';
    
    // Populate table
    if (tableBody) {
        tableBody.innerHTML = '';
        spending.forEach((spendingItem, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${spendingItem.spendingType}</td>
                <td>${spendingItem.amount.toFixed(2)} د.ع</td>
                <td>
                    <button class="btn-icon btn-success" onclick="markAsPaid(${index})" title="تم الدفع">
                        <span>✓</span>
                    </button>
                    <button class="btn-icon btn-danger" onclick="deleteSpending(${index})" title="حذف">
                        <span>×</span>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
    
    // Populate debts table for debts.html page
    if (debtsTableBody) {
        debtsTableBody.innerHTML = '';
        spending.forEach((spendingItem, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>
                    <input type="text" class="spending-type-input" value="${spendingItem.spendingType}" placeholder="نوع الصرفية" dir="rtl" style="text-align: right;" onkeypress="return /[a-zA-Z\u0600-\u06FF\s]/.test(event.key) || event.key === 'Backspace'" oninput="this.value = this.value.replace(/[^a-zA-Z\u0600-\u06FF\s]/g, '')">
                </td>
                <td>
                    <input type="number" class="spending-price-input" value="${spendingItem.amount}" placeholder="السعر" min="0" step="0.01">
                </td>
                <td>
                    <button class="btn-icon btn-danger" onclick="deleteSpecificRow(${index + 1})" title="حذف">
                        <span>🗑️</span>
                    </button>
                </td>
            `;
            debtsTableBody.appendChild(row);
        });
        
        // Setup calculation for new inputs
        setupSpendingCalculation();
    }
    
    // Populate select dropdown
    if (debtSelect) {
        debtSelect.innerHTML = '<option value="">اختر الصرفية للتسديد</option>';
        spending.forEach((spendingItem, index) => {
            if (!spendingItem.paid) {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = `${spendingItem.spendingType} - ${spendingItem.amount} د.ع`;
                debtSelect.appendChild(option);
            }
        });
    }
    
    // Update total spending
    const totalSpending = spending.reduce((sum, spendingItem) => sum + (spendingItem.paid ? 0 : spendingItem.amount), 0);
    const totalDebtsElement = document.getElementById('totalDebts');
    if (totalDebtsElement) {
        totalDebtsElement.textContent = totalSpending;
    }
}

// Add Spending
function addDebt() {
    const spendingType = document.getElementById('spendingType').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const amount = parseFloat(document.getElementById('debtAmount').value);
    const dueDate = document.getElementById('dueDate').value;
    const notes = document.getElementById('debtNotes').value;
    
    if (!spendingType || !amount || amount <= 0) {
        alert('الرجاء ملء جميع الحقول المطلوبة');
        return;
    }
    
    const spending = JSON.parse(localStorage.getItem('spending') || '[]');
    const newSpendingItem = {
        spendingType,
        customerPhone,
        amount,
        dueDate,
        notes,
        paid: false,
        createdAt: new Date().toISOString()
    };
    
    spending.push(newSpendingItem);
    localStorage.setItem('spending', JSON.stringify(spending));
    
    // Clear form
    document.getElementById('spendingType').value = '';
    document.getElementById('customerPhone').value = '';
    document.getElementById('debtAmount').value = '';
    document.getElementById('debtNotes').value = '';
    
    // Reload spending
    loadSpending();
    
    alert('تم إضافة الصرفية بنجاح!');
}

// Process Payment
function processPayment() {
    const debtIndex = document.getElementById('debtSelect').value;
    const paymentAmount = parseFloat(document.getElementById('paymentAmount').value);
    const paymentNotes = document.getElementById('paymentNotes').value;
    
    if (!debtIndex || !paymentAmount || paymentAmount <= 0) {
        alert('الرجاء اختيار الدين وإدخال مبلغ التسديد');
        return;
    }
    
    const spending = JSON.parse(localStorage.getItem('spending') || '[]');
    const debt = spending[debtIndex];
    
    if (paymentAmount >= debt.amount) {
        // Full payment
        debt.paid = true;
        debt.paidAmount = debt.amount;
        debt.paidAt = new Date().toISOString();
        debt.paymentNotes = paymentNotes;
    } else {
        // Partial payment
        debt.amount -= paymentAmount;
        debt.paidAmount = (debt.paidAmount || 0) + paymentAmount;
        debt.lastPaymentAt = new Date().toISOString();
        debt.paymentNotes = paymentNotes;
    }
    
    localStorage.setItem('spending', JSON.stringify(spending));
    
    // Clear form
    document.getElementById('debtSelect').value = '';
    document.getElementById('paymentAmount').value = '';
    document.getElementById('paymentNotes').value = '';
    
    // Reload spending
    loadSpending();
    
    alert('تم تسديد الدين بنجاح!');
}

// Initialize Final Report Page
function initializeFinalReportPage() {
    // Set current date in header
    const dateHeader = document.getElementById('currentDateHeader');
    if (dateHeader) {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        dateHeader.textContent = now.toLocaleDateString('ar-SA', options);
    }
    
    // Set report data
    const reportDate = document.getElementById('reportDate');
    const reportEmployee = document.getElementById('reportEmployee');
    const reportShift = document.getElementById('reportShift');
    
    if (reportDate) {
        const now = new Date();
        reportDate.textContent = now.toLocaleDateString('ar-SA');
    }
    
    if (reportEmployee) {
        reportEmployee.textContent = currentUser || 'عامل';
    }
    
    if (reportShift) {
        const hour = new Date().getHours();
        reportShift.textContent = hour < 12 ? 'صباحية' : 'مسائية';
    }
    
    loadFinalReportData();
}

// Load Final Report Data
function loadFinalReportData() {
    // Get data from localStorage
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    const pumpsData = JSON.parse(localStorage.getItem('pumpsData') || '{}');
    const spending = JSON.parse(localStorage.getItem('spending') || '[]');
        const today = new Date().toLocaleDateString('ar-SA');
    
    // Calculate totals
    const todayReports = reports.filter(report => report.date === today);
    const totalSales = todayReports.reduce((sum, report) => sum + (report.quantity || 0), 0);
    const totalLiters = Object.values(pumpsData).reduce((sum, pump) => sum + (pump.liters || 0), 0);
    const totalTransactions = todayReports.length;
    const newDebts = spending.filter(debt => {
        const debtDate = new Date(debt.createdAt).toLocaleDateString('ar-SA');
        return debtDate === today && !debt.paid;
    }).reduce((sum, debt) => sum + debt.amount, 0);
    
    // Update summary cards
    document.getElementById('totalSales').textContent = `${totalSales} د.ع`;
    document.getElementById('totalLiters').textContent = `${totalLiters} لتر`;
    document.getElementById('totalTransactions').textContent = totalTransactions;
    document.getElementById('newDebts').textContent = `${newDebts} د.ع`;
    
    // Populate tables
    populatePumpsTable(pumpsData);
    populateDebtsTable(spending);
    }

// Populate Pumps Table
function populatePumpsTable(data) {
    const tableBody = document.getElementById('pumpsTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    Object.entries(data).forEach(([pumpKey, pumpData]) => {
        // Create a row for each pump with arms data
        if (pumpData.arms && pumpData.arms.length > 0) {
            pumpData.arms.forEach((arm, armIndex) => {
                const row = document.createElement('tr');
                const pumpName = pumpKey.replace('pump', 'مضخة ');
                const armName = armIndex === 0 ? `${pumpName} - الذراع 1` : `${pumpName} - الذراع 2`;
                
                row.innerHTML = `
                    <td>${armName}</td>
                    <td>${arm.openingMeter || 0}</td>
                    <td>${arm.closingMeter || 0}</td>
                    <td>${arm.quantity || 0}</td>
                    <td>${arm.quantity > 0 ? 1 : 0}</td>
                `;
                tableBody.appendChild(row);
            });
        } else {
            // Fallback for old structure
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${pumpKey.replace('pump', 'مضخة ')}</td>
                <td>${pumpData.openingMeter || 0}</td>
                <td>${pumpData.closingMeter || 0}</td>
                <td>${pumpData.quantity || 0}</td>
                <td>${pumpData.quantity > 0 ? 1 : 0}</td>
            `;
            tableBody.appendChild(row);
        }
    });
}

// Populate Debts Table
function populateDebtsTable(spending) {
    const tableBody = document.getElementById('spendingTableBody');
    if (!tableBody) return;
    
    const today = new Date().toLocaleDateString('ar-SA');
    const todayDebts = spending.filter(debt => {
        const debtDate = new Date(debt.createdAt).toLocaleDateString('ar-SA');
        return debtDate === today;
    });
    
    tableBody.innerHTML = '';
    todayDebts.forEach(debt => {
        const row = document.createElement('tr');
        const balance = debt.paid ? 0 : debt.amount;
        const status = debt.paid ? 'مدفوع' : 'غير مدفوع';
        
        row.innerHTML = `
            <td>${debt.spendingType}</td>
            <td>${debt.amount}</td>
            <td>${debt.paidAmount || 0}</td>
            <td>${balance}</td>
            <td><span class="status ${debt.paid ? 'paid' : 'unpaid'}">${status}</span></td>
        `;
        tableBody.appendChild(row);
    });
}


// Save Report
function saveReport() {
    const notes = document.getElementById('dailyNotes').value;
    const reportData = {
        date: new Date().toLocaleDateString('ar-SA'),
        employee: currentUser,
        notes,
        createdAt: new Date().toISOString()
    };
    
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    reports.push(reportData);
    localStorage.setItem('reports', JSON.stringify(reports));
    
    alert('تم حفظ التقرير بنجاح!');
}

// Export Report
function exportReport() {
    const reportElement = document.getElementById('reportHeader');
    if (!reportElement) {
        alert('لم يتم العثور على عنصر التقرير');
        return;
    }
    
    html2canvas(reportElement.parentElement, {
        backgroundColor: '#1a1f3a',
        scale: 2,
        logging: false,
        useCORS: true
    }).then(canvas => {
        const link = document.createElement('a');
        const today = new Date().toLocaleDateString('ar-SA').replace(/\//g, '-');
        link.download = `تقرير-اليوم-${today}.png`;
        link.href = canvas.toDataURL();
        link.click();
    }).catch(error => {
        console.error('Error exporting report:', error);
        alert('حدث خطأ أثناء تصدير التقرير. الرجاء المحاولة مرة أخرى.');
    });
}

// Print Report
function printReport() {
    window.print();
}

// Send Report
function sendReport() {
    alert('سيتم إرسال التقرير إلى المدير قريباً!');
}


// Work Hours Management
function calculateWorkHours() {
    if (!workStartTime) return 0;
    
    const endTime = workEndTime || new Date();
    const diffMs = endTime - workStartTime;
    const diffHours = diffMs / (1000 * 60 * 60);
    return Math.round(diffHours * 100) / 100;
}

function endWorkSession() {
    if (workStartTime) {
        workEndTime = new Date();
        
        // Update the work session
        const todaySessions = JSON.parse(localStorage.getItem('workSessions') || '[]');
        const userSession = todaySessions.find(session => 
            session.user === currentUser && 
            session.date === new Date().toLocaleDateString('ar-SA') &&
            !session.endTime
        );
        
        if (userSession) {
            userSession.endTime = workEndTime.toISOString();
            userSession.workHours = calculateWorkHours();
            localStorage.setItem('workSessions', JSON.stringify(todaySessions));
        }
    }
}

// Update the loadQuickStats function to use actual work hours
function loadQuickStats() {
    // Get data from localStorage
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    const workSessions = JSON.parse(localStorage.getItem('workSessions') || '[]');
    const today = new Date().toLocaleDateString('ar-SA');
    
    const todayReports = reports.filter(report => report.date === today);
    const userWorkSession = workSessions.find(session => 
        session.user === currentUser && 
        session.date === today
    );
    
    // Calculate stats
    const totalSales = todayReports.reduce((sum, report) => sum + (report.quantity || 0), 0);
    const workHours = userWorkSession ? (userWorkSession.workHours || calculateWorkHours()) : 0;
    const reportsCount = todayReports.length;
    
    // Update display
    document.getElementById('totalSales').textContent = totalSales;
    document.getElementById('workHours').textContent = workHours;
    document.getElementById('reportsCount').textContent = reportsCount;
}

// Update the saveReport function to end work session
function saveReport() {
    const notes = document.getElementById('dailyNotes').value;
    const reportData = {
        date: new Date().toLocaleDateString('ar-SA'),
        employee: currentUser,
        notes,
        workHours: calculateWorkHours(),
        createdAt: new Date().toISOString()
    };
    
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    reports.push(reportData);
    localStorage.setItem('reports', JSON.stringify(reports));
    
    // End work session
    endWorkSession();
    
    alert('تم حفظ التقرير وإنهاء ورديتك بنجاح!');
    
    // Redirect to main page
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// Initialize Debts Page
function initializeDebtsPage() {
    console.log('Initializing debts page...');
    
    // Set current date in header
    const dateHeader = document.getElementById('currentDateHeader');
    if (dateHeader) {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        dateHeader.textContent = now.toLocaleDateString('ar-SA', options);
        console.log('Date set successfully');
    }
    
    // Load existing debts
    loadSpending();
    
    // Setup calculation
    setupSpendingCalculation();
    
    console.log('Debts page initialization complete');
}

// Debts page functions
function setupSpendingCalculation() {
    // Add event listeners to price inputs for automatic calculation
    const priceInputs = document.querySelectorAll('.spending-price-input');
    const typeInputs = document.querySelectorAll('.spending-type-input');
    
    priceInputs.forEach(input => {
        input.addEventListener('input', function() {
            updateSpendingTotal();
            updateSpendingStats();
        });
    });
    
    typeInputs.forEach(input => {
        input.addEventListener('input', updateSpendingTotal);
    });
    
    // Initialize stats
    updateSpendingStats();
    updateSpendingTotal();
}

function updateSpendingStats() {
    // Count spending items
    const spendingRows = document.querySelectorAll('#spendingTableBody tr:not(.empty-state), #debtsTableBody tr:not(.empty-state)');
    const spendingCount = spendingRows.length;
    
    // Update spending count displays
    const spendingCountElement = document.getElementById('spendingCount');
    if (spendingCountElement) {
        spendingCountElement.textContent = spendingCount;
    }
    
    const spendingCountInput = document.getElementById('spendingCountInput');
    if (spendingCountInput) {
        spendingCountInput.value = spendingCount;
    }
    
    console.log(`Updated spending count: ${spendingCount}`);
}

function updateSpendingTotal() {
    const priceInputs = document.querySelectorAll('.spending-price-input');
    let total = 0;
    
    priceInputs.forEach(input => {
        const value = parseFloat(input.value) || 0;
        total += value;
    });
    
    // Update total displays
    const totalInput = document.getElementById('totalDebts');
    if (totalInput) {
        totalInput.textContent = total.toFixed(2);
    }
    
    const totalStats = document.getElementById('totalDebts');
    if (totalStats) {
        totalStats.textContent = total.toFixed(2);
    }
    
    const totalStatsInput = document.getElementById('totalDebtsInput');
    if (totalStatsInput) {
        totalStatsInput.value = total.toFixed(2);
    }
    
    console.log(`Updated spending total: ${total.toFixed(2)}`);
}

function saveDebts() {
    const spending = [];
    const rows = document.querySelectorAll('#spendingTableBody tr:not(.empty-state), #debtsTableBody tr:not(.empty-state)');
    
    rows.forEach((row, index) => {
        const typeInput = row.querySelector('.spending-type-input');
        const priceInput = row.querySelector('.spending-price-input');
        
        if (typeInput.value.trim() || priceInput.value) {
            spending.push({
                serial: index + 1,
                type: typeInput.value.trim(),
                price: parseFloat(priceInput.value) || 0,
                date: new Date().toISOString()
            });
        }
    });
    
    // Save to localStorage
    localStorage.setItem('spending', JSON.stringify(spending));
    
    // Show success message
    showSuccessMessage('تم حفظ الصرفيات بنجاح!');
}

function resetDebts() {
    // Clear all inputs
    const typeInputs = document.querySelectorAll('.spending-type-input');
    const priceInputs = document.querySelectorAll('.spending-price-input');
    
    typeInputs.forEach(input => input.value = '');
    priceInputs.forEach(input => input.value = '');
    
    // Reset total and stats
    updateSpendingTotal();
    updateSpendingStats();
    
    // Show empty state
    showEmptyState();
    
    // Clear localStorage
    localStorage.removeItem('spending');
    
    // Show success message
    showSuccessMessage('تم إعادة تعيين الصرفيات بنجاح!');
}

function addNewDebtRow() {
    const tbody = document.getElementById('spendingTableBody') || document.getElementById('debtsTableBody');
    
    // Remove empty state if exists
    const emptyState = tbody.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }
    
    const currentRows = tbody.querySelectorAll('tr:not(.empty-state)');
    const nextSerial = currentRows.length + 1;
    
    // Create new row
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td>${nextSerial}</td>
        <td class="col-type"><input type="text" class="spending-type-input" placeholder="أدخل نوع الصرفية" dir="rtl" style="text-align: right;" onkeypress="return /[a-zA-Z\u0600-\u06FF\s]/.test(event.key) || event.key === 'Backspace'" oninput="this.value = this.value.replace(/[^a-zA-Z\u0600-\u06FF\s]/g, '')"></td>
        <td><input type="number" class="spending-price-input" placeholder="0" min="0" step="0.01"></td>
        <td class="col-actions">
            <button class="btn-icon btn-danger" onclick="deleteSpecificRow(${nextSerial})" title="حذف هذه الصرفية">
                <span>🗑️</span>
            </button>
        </td>
    `;
    
    // Add event listeners
    const newPriceInput = newRow.querySelector('.spending-price-input');
    const newTypeInput = newRow.querySelector('.spending-type-input');
    
    newPriceInput.addEventListener('input', updateSpendingTotal);
    newTypeInput.addEventListener('input', updateSpendingTotal);
    
    // Add the new row to the table
    tbody.appendChild(newRow);
    
    // Update stats
    updateSpendingStats();
    
    // Focus on the new spending type input
    newTypeInput.focus();
    
    // Show success message
    showSuccessMessage('تم إضافة صرفية جديدة بنجاح!');
}


function deleteLastDebtRow() {
    const tbody = document.getElementById('spendingTableBody') || document.getElementById('debtsTableBody');
    const rows = tbody.querySelectorAll('tr:not(.empty-state)');
    
    // Don't delete if there are no rows
    if (rows.length === 0) {
        showSuccessMessage('لا توجد صرفيات للحذف!');
        return;
    }
    
    // Remove the last row
    const lastRow = rows[rows.length - 1];
    lastRow.remove();
    
    // Update serial numbers after deletion
    updateSerialNumbers(tbody);
    
    // Update total and stats
    updateSpendingTotal();
    updateSpendingStats();
    
    // Show empty state if no rows left
    if (rows.length === 1) {
        showEmptyState();
    }
    
    showSuccessMessage('تم حذف آخر صرفية بنجاح!');
}

function updateSerialNumbers(tbody) {
    const rows = tbody.querySelectorAll('tr:not(.empty-state)');
    
    rows.forEach((row, index) => {
        const firstCell = row.querySelector('td:first-child');
        if (firstCell) {
            firstCell.textContent = index + 1;
            
            // Update delete button onclick with new serial number
            const deleteButton = row.querySelector('.btn-danger');
            if (deleteButton) {
                deleteButton.setAttribute('onclick', `deleteSpecificRow(${index + 1})`);
            }
        }
    });
    
    console.log(`Updated serial numbers for ${rows.length} rows`);
}

function deleteSpecificRow(serialNumber) {
    const tbody = document.getElementById('spendingTableBody') || document.getElementById('debtsTableBody');
    const rows = tbody.querySelectorAll('tr:not(.empty-state)');
    
    // Find the row with the specified serial number
    const targetRow = Array.from(rows).find(row => {
        const firstCell = row.querySelector('td:first-child');
        return firstCell && firstCell.textContent == serialNumber;
    });
    
    if (!targetRow) {
        showSuccessMessage('الصف غير موجود!');
        return;
    }
    
    // Remove the row
    targetRow.remove();
    
    // Update serial numbers after deletion
    updateSerialNumbers(tbody);
    
    // Update total and stats
    updateSpendingTotal();
    updateSpendingStats();
    
    // Show empty state if no rows left
    if (rows.length === 1) {
        showEmptyState();
    }
    
    showSuccessMessage('تم حذف الصرفية بنجاح!');
}

function showEmptyState() {
    const tbody = document.getElementById('spendingTableBody') || document.getElementById('debtsTableBody');
    
    // Clear existing rows
    tbody.innerHTML = '';
    
    // Add empty state row
    const emptyRow = document.createElement('tr');
    emptyRow.className = 'empty-state';
    emptyRow.innerHTML = `
        <td colspan="4">
            <div class="empty-message">
                <span class="empty-icon">📝</span>
                <p>لا توجد صرفيات مسجلة</p>
                <button class="btn-primary" onclick="addNewDebtRow()">إضافة أول صرفية</button>
            </div>
        </td>
    `;
    tbody.appendChild(emptyRow);
}


// Abu Aqeel Table Functions
function setupAbuAqeelTable() {
    // Initialize plate numbers for any pre-selected names
    const nameSelects = document.querySelectorAll('.name-select');
    nameSelects.forEach(select => {
        if (select.value) {
            updatePlateNumber(select);
        }
    });
}

function updatePlateNumber(selectElement) {
    const plateNumberInput = selectElement.closest('tr').querySelector('.plate-input');
    const selectedName = selectElement.value;
    
    const plateNumbers = {
        'حيدر': '22G26375',
        'نبيل': '22H29906',
        'حازم': '22K28252',
        'سجاد': '22J28457',
        'علي': '22L12345',
        'محمد': '22M67890'
    };
    
    if (selectedName && plateNumbers[selectedName]) {
        plateNumberInput.value = plateNumbers[selectedName];
    } else {
        plateNumberInput.value = '';
    }
}

function startAddingRows() {
    // Hide empty state
    document.getElementById('emptyState').style.display = 'none';
    
    // Show table and actions
    document.getElementById('tableContainer').style.display = 'block';
    document.getElementById('tableActions').style.display = 'flex';
    
    // Add first row automatically
    addAbuAqeelRow();
}

function addAbuAqeelRow() {
    const tbody = document.getElementById('abuAqeelTableBody');
    const currentRows = tbody.querySelectorAll('tr');
    
    if (currentRows.length >= 4) {
        showSuccessMessage('الحد الأقصى للصفوف هو 4');
        return;
    }
    
    // Hide empty state if exists
    const emptyState = document.getElementById('emptyState');
    const tableContainer = document.getElementById('tableContainer');
    const tableActions = document.getElementById('tableActions');
    
    if (emptyState) {
        emptyState.style.display = 'none';
    }
    if (tableContainer) {
        tableContainer.style.display = 'block';
    }
    if (tableActions) {
        tableActions.style.display = 'none'; // Hide old actions, use header actions
    }
    
    const nextSerial = currentRows.length + 1;
    
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td>${nextSerial}</td>
        <td class="col-name">
            <select class="name-select" onchange="updatePlateNumber(this)">
                <option value="">اختر الاسم</option>
                <option value="حيدر">حيدر</option>
                <option value="نبيل">نبيل</option>
                <option value="حازم">حازم</option>
                <option value="سجاد">سجاد</option>
            </select>
        </td>
        <td class="col-plate"><input type="text" class="plate-input" placeholder="رقم اللوحة" readonly></td>
        <td class="col-quantity"><input type="number" class="quantity-input" placeholder="0" min="0" step="0.01"></td>
        <td class="col-amount"><input type="number" class="amount-input" placeholder="0" min="0" step="0.01"></td>
        <td class="col-actions">
            <button class="btn-icon btn-danger" onclick="deleteAbuAqeelSpecificRow(${nextSerial})" title="حذف هذا الزبون">
                <span>🗑️</span>
            </button>
        </td>
    `;
    
    tbody.appendChild(newRow);
    
    // Update button visibility
    updateButtonVisibility();
    
    // Add event listeners for calculation
    const quantityInput = newRow.querySelector('.quantity-input');
    const amountInput = newRow.querySelector('.amount-input');
    
    quantityInput.addEventListener('input', updateCustomerStats);
    amountInput.addEventListener('input', updateCustomerStats);
    
    updateCustomerStats();
    showSuccessMessage('تم إضافة زبون جديد بنجاح!');
}

function updateButtonVisibility() {
    const tbody = document.getElementById('abuAqeelTableBody');
    const rows = tbody.querySelectorAll('tr');
    const addButton = document.querySelector('#tableActions button[onclick="addAbuAqeelRow()"]');
    
    // Hide add button if max rows reached, show otherwise
    if (rows.length >= 4) {
        addButton.style.display = 'none';
    } else {
        addButton.style.display = 'inline-block';
    }
}

function deleteAbuAqeelRow() {
    const tbody = document.getElementById('abuAqeelTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    // Don't delete if there are no rows
    if (rows.length === 0) {
        showSuccessMessage('لا يوجد صفوف لحذفها!');
        return;
    }
    
    // Remove the last row
    const lastRow = rows[rows.length - 1];
    lastRow.remove();
    
    // Update serial numbers
    updateAbuAqeelSerialNumbers();
    
    // Update button visibility
    updateButtonVisibility();
    
    // Show empty state if no rows left
    if (rows.length === 1) {
        showAbuAqeelEmptyState();
    }
    
    updateCustomerStats();
    showSuccessMessage('تم حذف الزبون بنجاح!');
}

function deleteAbuAqeelSpecificRow(serialNumber) {
    const tbody = document.getElementById('abuAqeelTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    // Find the row with the specified serial number
    const targetRow = Array.from(rows).find(row => {
        const firstCell = row.querySelector('td:first-child');
        return firstCell && firstCell.textContent == serialNumber;
    });
    
    if (!targetRow) {
        showSuccessMessage('الصف غير موجود!');
        return;
    }
    
    // Remove the row
    targetRow.remove();
    
    // Update serial numbers
    updateAbuAqeelSerialNumbers();
    
    // Update button visibility
    updateButtonVisibility();
    
    // Show empty state if no rows left
    if (rows.length === 1) {
        showAbuAqeelEmptyState();
    }
    
    updateCustomerStats();
    showSuccessMessage('تم حذف الزبون بنجاح!');
}

function showAbuAqeelEmptyState() {
    const emptyState = document.getElementById('emptyState');
    const tableContainer = document.getElementById('tableContainer');
    const tableActions = document.getElementById('tableActions');
    
    if (emptyState) {
        emptyState.style.display = 'block';
    }
    if (tableContainer) {
        tableContainer.style.display = 'none';
    }
    if (tableActions) {
        tableActions.style.display = 'none';
    }
}

function updateAbuAqeelSerialNumbers() {
    const tbody = document.getElementById('abuAqeelTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach((row, index) => {
        const serialCell = row.querySelector('td:first-child');
        if (serialCell) {
            serialCell.textContent = index + 1;
            
            // Update delete button onclick with new serial number
            const deleteBtn = row.querySelector('.btn-danger');
            if (deleteBtn) {
                deleteBtn.setAttribute('onclick', `deleteAbuAqeelSpecificRow(${index + 1})`);
            }
        }
    });
}

function deleteAbuHarithRow() {
    const tbody = document.getElementById('abuHarithTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    // Don't delete if there are no rows
    if (rows.length === 0) {
        showSuccessMessage('لا يوجد صفوف لحذفها!');
        return;
    }
    
    // Remove the last row
    const lastRow = rows[rows.length - 1];
    lastRow.remove();
    
    // Update serial numbers for remaining rows
    updateAbuHarithSerialNumbers();
    
    // Check if table is now empty
    if (tbody.querySelectorAll('tr').length === 0) {
        // Hide table and show empty state
        document.getElementById('tableContainerHarith').style.display = 'none';
        document.getElementById('tableActionsHarith').style.display = 'none';
        document.getElementById('emptyStateHarith').style.display = 'block';
    } else {
        // Update button visibility
        updateButtonVisibilityHarith();
    }
    
    showSuccessMessage('تم حذف آخر صف بنجاح!');
}

function updateAbuHarithSerialNumbers() {
    const tbody = document.getElementById('abuHarithTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach((row, index) => {
        const serialCell = row.querySelector('td:first-child');
        if (serialCell) {
            serialCell.textContent = index + 1;
        }
    });
}

function updateButtonVisibilityHarith() {
    const tbody = document.getElementById('abuHarithTableBody');
    const rows = tbody.querySelectorAll('tr');
    const addButton = document.querySelector('#tableActionsHarith button[onclick="addAbuHarithRow()"]');
    
    // Hide add button if max rows reached, show otherwise
    if (rows.length >= 4) {
        addButton.style.display = 'none';
    } else {
        addButton.style.display = 'inline-block';
    }
}

function showSuccessMessage(message) {
    // Create a simple success message
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success-color, #10b981);
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        font-family: 'Cairo', sans-serif;
        font-weight: 600;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

function startAddingRowsHarith() {
    // Hide empty state
    document.getElementById('emptyStateHarith').style.display = 'none';
    
    // Show table
    document.getElementById('tableContainerHarith').style.display = 'block';
    document.getElementById('tableActionsHarith').style.display = 'none'; // Hide old actions
    
    // Add first row
    addAbuHarithRow();
}

function addAbuHarithRow() {
    const tbody = document.getElementById('abuHarithTableBody');
    const currentRows = tbody.querySelectorAll('tr');
    
    if (currentRows.length >= 4) {
        showSuccessMessage('الحد الأقصى للصفوف هو 4');
        return;
    }
    
    // Hide empty state if exists
    const emptyState = document.getElementById('emptyStateHarith');
    const tableContainer = document.getElementById('tableContainerHarith');
    const tableActions = document.getElementById('tableActionsHarith');
    
    if (emptyState) {
        emptyState.style.display = 'none';
    }
    if (tableContainer) {
        tableContainer.style.display = 'block';
    }
    if (tableActions) {
        tableActions.style.display = 'none'; // Hide old actions, use header actions
    }
    
    const nextSerial = currentRows.length + 1;
    
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td>${nextSerial}</td>
        <td class="col-name">
            <input type="text" class="name-input" placeholder="أدخل الاسم">
        </td>
        <td class="col-plate"><input type="text" class="plate-input" placeholder="أدخل رقم اللوحة"></td>
        <td class="col-quantity"><input type="number" class="quantity-input" placeholder="0" min="0" step="0.01"></td>
        <td class="col-amount"><input type="number" class="amount-input" placeholder="0" min="0" step="0.01"></td>
        <td class="col-actions">
            <button class="btn-icon btn-danger" onclick="deleteAbuHarithSpecificRow(${nextSerial})" title="حذف هذا الزبون">
                <span>🗑️</span>
            </button>
        </td>
    `;
    
    tbody.appendChild(newRow);
    
    // Update button visibility
    updateHarithButtonVisibility();
    
    // Add event listeners for calculation
    const quantityInput = newRow.querySelector('.quantity-input');
    const amountInput = newRow.querySelector('.amount-input');
    
    quantityInput.addEventListener('input', updateCustomerStats);
    amountInput.addEventListener('input', updateCustomerStats);
    
    updateCustomerStats();
    showSuccessMessage('تم إضافة زبون جديد بنجاح!');
}

function deleteAbuHarithRow() {
    const tbody = document.getElementById('abuHarithTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    // Don't delete if there are no rows
    if (rows.length === 0) {
        showSuccessMessage('لا يوجد صفوف لحذفها!');
        return;
    }
    
    // Remove the last row
    const lastRow = rows[rows.length - 1];
    lastRow.remove();
    
    // Update serial numbers
    updateHarithSerialNumbers();
    
    // Update button visibility
    updateHarithButtonVisibility();
    
    // Show empty state if no rows left
    if (rows.length === 1) {
        showAbuHarithEmptyState();
    }
    
    updateCustomerStats();
    showSuccessMessage('تم حذف الزبون بنجاح!');
}

function deleteAbuHarithSpecificRow(serialNumber) {
    const tbody = document.getElementById('abuHarithTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    // Find the row with the specified serial number
    const targetRow = Array.from(rows).find(row => {
        const firstCell = row.querySelector('td:first-child');
        return firstCell && firstCell.textContent == serialNumber;
    });
    
    if (!targetRow) {
        showSuccessMessage('الصف غير موجود!');
        return;
    }
    
    // Remove the row
    targetRow.remove();
    
    // Update serial numbers
    updateHarithSerialNumbers();
    
    // Update button visibility
    updateHarithButtonVisibility();
    
    // Show empty state if no rows left
    if (rows.length === 1) {
        showAbuHarithEmptyState();
    }
    
    updateCustomerStats();
    showSuccessMessage('تم حذف الزبون بنجاح!');
}

function showAbuHarithEmptyState() {
    const emptyState = document.getElementById('emptyStateHarith');
    const tableContainer = document.getElementById('tableContainerHarith');
    const tableActions = document.getElementById('tableActionsHarith');
    
    if (emptyState) {
        emptyState.style.display = 'block';
    }
    if (tableContainer) {
        tableContainer.style.display = 'none';
    }
    if (tableActions) {
        tableActions.style.display = 'none';
    }
}

function updateHarithButtonVisibility() {
    const tbody = document.getElementById('abuHarithTableBody');
    const rows = tbody.querySelectorAll('tr');
    const addButton = document.querySelector('#tableActionsHarith button[onclick="addAbuHarithRow()"]');
    
    // Hide add button if max rows reached, show otherwise
    if (rows.length >= 4) {
        addButton.style.display = 'none';
    } else {
        addButton.style.display = 'inline-block';
    }
}

function updateHarithSerialNumbers() {
    const tbody = document.getElementById('abuHarithTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach((row, index) => {
        const serialCell = row.querySelector('td:first-child');
        if (serialCell) {
            serialCell.textContent = index + 1;
            
            // Update delete button onclick with new serial number
            const deleteBtn = row.querySelector('.btn-danger');
            if (deleteBtn) {
                deleteBtn.setAttribute('onclick', `deleteAbuHarithSpecificRow(${index + 1})`);
            }
        }
    });
}

// Other Customers Table Functions
function startAddingRowsOther() {
    // Hide empty state
    document.getElementById('emptyStateOther').style.display = 'none';
    
    // Show table
    document.getElementById('tableContainerOther').style.display = 'block';
    document.getElementById('tableActionsOther').style.display = 'none'; // Hide old actions
    
    // Add first row
    addOtherCustomerRow();
}

function addOtherCustomerRow() {
    const tbody = document.getElementById('otherCustomersTableBody');
    const currentRows = tbody.querySelectorAll('tr');
    
    if (currentRows.length >= 4) {
        showSuccessMessage('الحد الأقصى للصفوف هو 4');
        return;
    }
    
    // Hide empty state if exists
    const emptyState = document.getElementById('emptyStateOther');
    const tableContainer = document.getElementById('tableContainerOther');
    const tableActions = document.getElementById('tableActionsOther');
    
    if (emptyState) {
        emptyState.style.display = 'none';
    }
    if (tableContainer) {
        tableContainer.style.display = 'block';
    }
    if (tableActions) {
        tableActions.style.display = 'none'; // Hide old actions, use header actions
    }
    
    const nextSerial = currentRows.length + 1;
    
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td>${nextSerial}</td>
        <td class="col-name">
            <input type="text" class="name-input" placeholder="أدخل الاسم">
        </td>
        <td class="col-customer">
            <input type="text" class="customer-input" placeholder="أدخل الزبون">
        </td>
        <td class="col-plate"><input type="text" class="plate-input" placeholder="أدخل رقم اللوحة"></td>
        <td class="col-quantity"><input type="number" class="quantity-input" placeholder="0" min="0" step="0.01"></td>
        <td class="col-amount"><input type="number" class="amount-input" placeholder="0" min="0" step="0.01"></td>
        <td class="col-actions">
            <button class="btn-icon btn-danger" onclick="deleteOtherCustomerSpecificRow(${nextSerial})" title="حذف هذا الزبون">
                <span>🗑️</span>
            </button>
        </td>
    `;
    
    tbody.appendChild(newRow);
    
    // Update button visibility
    updateOtherCustomersButtonVisibility();
    
    // Add event listeners for calculation
    const quantityInput = newRow.querySelector('.quantity-input');
    const amountInput = newRow.querySelector('.amount-input');
    
    quantityInput.addEventListener('input', updateCustomerStats);
    amountInput.addEventListener('input', updateCustomerStats);
    
    updateCustomerStats();
    showSuccessMessage('تم إضافة زبون جديد بنجاح!');
}

function deleteOtherCustomerRow() {
    const tbody = document.getElementById('otherCustomersTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    // Don't delete if there are no rows
    if (rows.length === 0) {
        showSuccessMessage('لا يوجد صفوف لحذفها!');
        return;
    }
    
    // Remove the last row
    const lastRow = rows[rows.length - 1];
    lastRow.remove();
    
    // Update serial numbers
    updateOtherCustomersSerialNumbers();
    
    // Update button visibility
    updateOtherCustomersButtonVisibility();
    
    // Show empty state if no rows left
    if (rows.length === 1) {
        showOtherCustomersEmptyState();
    }
    
    updateCustomerStats();
    showSuccessMessage('تم حذف الزبون بنجاح!');
}

function deleteOtherCustomerSpecificRow(serialNumber) {
    const tbody = document.getElementById('otherCustomersTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    // Find the row with the specified serial number
    const targetRow = Array.from(rows).find(row => {
        const firstCell = row.querySelector('td:first-child');
        return firstCell && firstCell.textContent == serialNumber;
    });
    
    if (!targetRow) {
        showSuccessMessage('الصف غير موجود!');
        return;
    }
    
    // Remove the row
    targetRow.remove();
    
    // Update serial numbers
    updateOtherCustomersSerialNumbers();
    
    // Update button visibility
    updateOtherCustomersButtonVisibility();
    
    // Show empty state if no rows left
    if (rows.length === 1) {
        showOtherCustomersEmptyState();
    }
    
    updateCustomerStats();
    showSuccessMessage('تم حذف الزبون بنجاح!');
}

function showOtherCustomersEmptyState() {
    const emptyState = document.getElementById('emptyStateOther');
    const tableContainer = document.getElementById('tableContainerOther');
    const tableActions = document.getElementById('tableActionsOther');
    
    if (emptyState) {
        emptyState.style.display = 'block';
    }
    if (tableContainer) {
        tableContainer.style.display = 'none';
    }
    if (tableActions) {
        tableActions.style.display = 'none';
    }
}

function updateOtherCustomersButtonVisibility() {
    const tbody = document.getElementById('otherCustomersTableBody');
    const rows = tbody.querySelectorAll('tr');
    const addButton = document.querySelector('#tableActionsOther button[onclick="addOtherCustomerRow()"]');
    
    // Hide add button if max rows reached, show otherwise
    if (rows.length >= 4) {
        addButton.style.display = 'none';
    } else {
        addButton.style.display = 'inline-block';
    }
}

function updateOtherCustomersSerialNumbers() {
    const tbody = document.getElementById('otherCustomersTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach((row, index) => {
        const serialCell = row.querySelector('td:first-child');
        if (serialCell) {
            serialCell.textContent = index + 1;
            
            // Update delete button onclick with new serial number
            const deleteBtn = row.querySelector('.btn-danger');
            if (deleteBtn) {
                deleteBtn.setAttribute('onclick', `deleteOtherCustomerSpecificRow(${index + 1})`);
            }
        }
    });
}

// Save Customers Data
function saveCustomersData() {
    console.log('Saving customers data...');
    
    const customers = [];
    
    // Get Abu Aqeel customers
    const abuAqeelRows = document.querySelectorAll('#abuAqeelTableBody tr');
    abuAqeelRows.forEach((row, index) => {
        const nameInput = row.querySelector('.customer-name-input');
        const plateInput = row.querySelector('.plate-input');
        const quantityInput = row.querySelector('.quantity-input');
        const amountInput = row.querySelector('.amount-input');
        
        if (nameInput && nameInput.value.trim()) {
            customers.push({
                type: 'abuAqeel',
                serial: index + 1,
                name: nameInput.value.trim(),
                plate: plateInput ? plateInput.value.trim() : '',
                quantity: parseFloat(quantityInput.value) || 0,
                amount: parseFloat(amountInput.value) || 0,
                createdAt: new Date().toISOString()
            });
        }
    });
    
    // Get other customers
    const otherRows = document.querySelectorAll('#otherCustomersTableBody tr');
    otherRows.forEach((row, index) => {
        const nameInput = row.querySelector('.customer-name-input');
        const plateInput = row.querySelector('.plate-input');
        const quantityInput = row.querySelector('.quantity-input');
        const amountInput = row.querySelector('.amount-input');
        
        if (nameInput && nameInput.value.trim()) {
            customers.push({
                type: 'other',
                serial: index + 1,
                name: nameInput.value.trim(),
                plate: plateInput ? plateInput.value.trim() : '',
                quantity: parseFloat(quantityInput.value) || 0,
                amount: parseFloat(amountInput.value) || 0,
                createdAt: new Date().toISOString()
            });
        }
    });
    
    // Save to localStorage
    localStorage.setItem('customersData', JSON.stringify(customers));
    
    // Update statistics
    updateCustomerStats();
    
    // Show success message
    showSuccessMessage('تم حفظ بيانات الزبائن بنجاح!');
    
    console.log('Customers data saved successfully:', customers);
}

function updateCustomerStats() {
    // Get all customer data from all three tables
    const abuAqeelRows = document.querySelectorAll('#abuAqeelTableBody tr');
    const abuHarithRows = document.querySelectorAll('#abuHarithTableBody tr');
    const otherCustomersRows = document.querySelectorAll('#otherCustomersTableBody tr');
    
    let totalSales = 0;
    let totalQuantity = 0;
    
    // Calculate Abu Aqeel stats
    abuAqeelRows.forEach(row => {
        const quantityInput = row.querySelector('.quantity-input');
        const amountInput = row.querySelector('.amount-input');
        
        if (quantityInput && amountInput) {
            const quantity = parseFloat(quantityInput.value) || 0;
            const amount = parseFloat(amountInput.value) || 0;
            
            totalQuantity += quantity;
            totalSales += amount;
        }
    });
    
    // Calculate Abu Harith stats
    abuHarithRows.forEach(row => {
        const quantityInput = row.querySelector('.quantity-input');
        const amountInput = row.querySelector('.amount-input');
        
        if (quantityInput && amountInput) {
            const quantity = parseFloat(quantityInput.value) || 0;
            const amount = parseFloat(amountInput.value) || 0;
            
            totalQuantity += quantity;
            totalSales += amount;
        }
    });
    
    // Calculate Other Customers stats
    otherCustomersRows.forEach(row => {
        const quantityInput = row.querySelector('.quantity-input');
        const amountInput = row.querySelector('.amount-input');
        
        if (quantityInput && amountInput) {
            const quantity = parseFloat(quantityInput.value) || 0;
            const amount = parseFloat(amountInput.value) || 0;
            
            totalQuantity += quantity;
            totalSales += amount;
        }
    });
    
    // Update stats displays only (no summary inputs)
    const totalSalesElement = document.getElementById('totalSales');
    if (totalSalesElement) {
        totalSalesElement.textContent = totalSales.toFixed(2);
    }
    
    const totalQuantityElement = document.getElementById('totalQuantity');
    if (totalQuantityElement) {
        totalQuantityElement.textContent = totalQuantity.toFixed(2);
    }
}
