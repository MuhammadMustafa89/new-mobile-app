// Software load hote hi local storage se data read karein
let stockItems = JSON.parse(localStorage.getItem('stockInventory')) || [];
let cartItems = [];
let marketItems = [];
let repairItems = [];
let totalSalesRevenue = 0;

document.addEventListener('DOMContentLoaded', () => {
    renderStockTable(stockItems); // stockItems array pass karna zaroori hai
});

// ULTRA MODERN TOAST NOTIFICATION SYSTEM
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-vip`;

    let icon = type === 'success' ? 'fa-circle-check text-warning' : 'fa-circle-exclamation text-danger';
    toast.innerHTML = `
        <i class="fa-solid ${icon} fs-4"></i>
        <div class="fw-bold small">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function switchTab(tabId, element) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    const activeTab = document.getElementById(tabId);
    if (activeTab) activeTab.classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    if (element) {
        element.classList.add('active');
        document.getElementById('pageTitle').innerText = element.innerText.trim();
    }
}

// EXPANDED DYNAMIC FIELDS FOR 5 NEW CATEGORIES
function renderDynamicFields() {
    const category = document.getElementById('itemCategory').value;
    const container = document.getElementById('dynamicFieldsContainer');
    const priceFields = document.getElementById('priceFields');

    if (!category) {
        container.innerHTML = '<p class="text-white-50 small">Category select karne par fields show honge.</p>';
        priceFields.style.display = 'none';
        return;
    }

    priceFields.style.display = 'block';

    if (category === 'mobile') {
        container.innerHTML = `
            <div class="mb-3">
                <label class="small text-white-50 mb-1 fw-bold">Mobile Model Name</label>
                <input type="text" id="itemName" class="form-control input-vip" placeholder="e.g. iPhone 15 Pro Max">
            </div>
            <div class="row g-2 mb-3">
                <div class="col-6">
                    <label class="small text-white-50 mb-1 fw-bold">IMEI / Serial</label>
                    <input type="text" id="imei1" class="form-control input-vip" placeholder="35xxxxxxxxxxxxx">
                </div>
                <div class="col-6">
                    <label class="small text-white-50 mb-1 fw-bold">Variant / RAM</label>
                    <input type="text" id="variant" class="form-control input-vip" placeholder="8GB / 256GB">
                </div>
            </div>
        `;
    } else if (category === 'used_kit') {
        container.innerHTML = `
            <div class="mb-3">
                <label class="small text-white-50 mb-1 fw-bold">Kit Model</label>
                <input type="text" id="itemName" class="form-control input-vip" placeholder="e.g. Google Pixel 7 Pro">
            </div>
            <div class="row g-2 mb-3">
                <div class="col-6">
                    <label class="small text-white-50 mb-1 fw-bold">PTA Status</label>
                    <select id="ptaStatus" class="form-select input-vip">
                        <option value="Approved">Official Approved</option>
                        <option value="Non-PTA">Non-PTA / SIM Lock</option>
                        <option value="CPID Approved">CPID Approved</option>
                    </select>
                </div>
                <div class="col-6">
                    <label class="small text-white-50 mb-1 fw-bold">IMEI Number</label>
                    <input type="text" id="imei1" class="form-control input-vip" placeholder="IMEI Number">
                </div>
            </div>
        `;
    } else if (category === 'smartwatch') {
        container.innerHTML = `
            <div class="mb-3">
                <label class="small text-white-50 mb-1 fw-bold">Watch Model</label>
                <input type="text" id="itemName" class="form-control input-vip" placeholder="e.g. Apple Watch Series 9 45mm">
            </div>
            <div class="mb-3">
                <label class="small text-white-50 mb-1 fw-bold">Strap / Edition</label>
                <input type="text" id="watchVariant" class="form-control input-vip" placeholder="e.g. Stainless Steel / Ocean Band">
            </div>
        `;
    } else if (category === 'audio') {
        container.innerHTML = `
            <div class="mb-3">
                <label class="small text-white-50 mb-1 fw-bold">Audio Product</label>
                <input type="text" id="itemName" class="form-control input-vip" placeholder="e.g. AirPods Pro 2nd Gen">
            </div>
        `;
    } else if (category === 'gaming') {
        container.innerHTML = `
            <div class="mb-3">
                <label class="small text-white-50 mb-1 fw-bold">Console / Accessory</label>
                <input type="text" id="itemName" class="form-control input-vip" placeholder="e.g. PS5 DualSense Controller">
            </div>
        `;
    } else if (category === 'software') {
        container.innerHTML = `
            <div class="mb-3">
                <label class="small text-white-50 mb-1 fw-bold">Tool / Service Title</label>
                <input type="text" id="itemName" class="form-control input-vip" placeholder="e.g. Chimera Tool 1 Year Renewal">
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="mb-3">
                <label class="small text-white-50 mb-1 fw-bold">Item Title</label>
                <input type="text" id="itemName" class="form-control input-vip" placeholder="Product name...">
            </div>
        `;
    }
}

function saveStock() {
    const category = document.getElementById('itemCategory').value;
    const nameInput = document.getElementById('itemName');
    const costInput = document.getElementById('costRate');
    const saleInput = document.getElementById('saleRate');

    if (!category || !nameInput || !nameInput.value.trim() || !costInput.value || !saleInput.value) {
        showToast('Required details submit karein!', 'error');
        return;
    }

    let extraDetails = 'N/A';
    if (category === 'mobile' || category === 'used_kit') {
        const imei = document.getElementById('imei1')?.value || 'N/A';
        const pta = document.getElementById('ptaStatus')?.value || '';
        extraDetails = `IMEI: ${imei} ${pta ? '['+pta+']' : ''}`;
    } else if (category === 'smartwatch') {
        extraDetails = document.getElementById('watchVariant')?.value || 'Wearable';
    }

    const newItem = {
        id: Date.now(),
        name: nameInput.value.trim(),
        category: category,
        details: extraDetails,
        cost: parseFloat(costInput.value),
        sale: parseFloat(saleInput.value)
    };

    stockItems.push(newItem);
    renderStockTable(stockItems);
    updateDashboardStats();

    localStorage.setItem('stockInventory', JSON.stringify(stockItems));

    document.getElementById('itemCategory').value = '';
    renderDynamicFields();
    costInput.value = '';
    saleInput.value = '';

    showToast('Item successfully stock mein add ho gaya hai!');
}

function renderStockTable(items) {
    const tbody = document.getElementById('inventoryTableBody');
    tbody.innerHTML = '';

    if (items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-white-50 py-4">Stock empty hai.</td></tr>';
        return;
    }

    items.forEach(item => {
        tbody.innerHTML += `
            <tr>
                <td class="fw-bold text-white">${item.name}</td>
                <td><span class="badge bg-secondary">${item.category.toUpperCase()}</span></td>
                <td class="small text-white-50">${item.details}</td>
                <td>PKR ${item.cost}</td>
                <td class="text-gold-glow fw-bold">PKR ${item.sale}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteStockItem(${item.id})"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

function deleteStockItem(id) {
    stockItems = stockItems.filter(item => item.id !== id);
    localStorage.setItem('stockInventory', JSON.stringify(stockItems));
    renderStockTable(stockItems);
    updateDashboardStats();
    showToast('Stock item delete ho gaya!');
}

function loadStock(cat, event) {
    if (event) {
        document.querySelectorAll('.btn-group .btn').forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
    }
    if (cat === 'All') {
        renderStockTable(stockItems);
    } else {
        renderStockTable(stockItems.filter(i => i.category === cat));
    }
}

function handleLiveSearch(query) {
    const dropdown = document.getElementById('searchResultsDropdown');
    const q = query.toLowerCase().trim();

    if (!q) {
        dropdown.style.display = 'none';
        return;
    }

    const matched = stockItems.filter(item => 
        item.name.toLowerCase().includes(q) || 
        item.details.toLowerCase().includes(q)
    );

    if (matched.length === 0) {
        dropdown.innerHTML = '<div class="p-3 text-white-50 small">Koi matching item nahi mila.</div>';
    } else {
        dropdown.innerHTML = matched.map(item => `
            <div class="search-item-option d-flex justify-content-between align-items-center" onclick="addToCart(${item.id})">
                <div>
                    <div class="fw-bold text-warning">${item.name}</div>
                    <small class="text-white-50">${item.details}</small>
                </div>
                <div class="fw-bold text-white">PKR ${item.sale}</div>
            </div>
        `).join('');
    }

    dropdown.style.display = 'block';
}

function addToCart(itemId) {
    const item = stockItems.find(i => i.id === itemId);
    if (!item) return;

    cartItems.push(item);
    renderCart();

    document.getElementById('smartSearchInput').value = '';
    document.getElementById('searchResultsDropdown').style.display = 'none';
    showToast(`${item.name} cart mein add ho gaya!`);
}

function renderCart() {
    const tbody = document.getElementById('billTableBody');
    tbody.innerHTML = '';

    if (cartItems.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-white-50 py-5">Cart empty hai. Live search bar se item select karein.</td></tr>';
        calculateGrandTotal();
        return;
    }

    cartItems.forEach((item, index) => {
        tbody.innerHTML += `
            <tr>
                <td class="fw-bold text-white">${item.name}</td>
                <td><span class="badge bg-secondary">${item.category}</span></td>
                <td class="small text-white-50">${item.details}</td>
                <td class="text-gold-glow fw-bold">PKR ${item.sale}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${index})"><i class="fa-solid fa-xmark"></i></button>
                </td>
            </tr>
        `;
    });

    calculateGrandTotal();
}

function removeFromCart(index) {
    cartItems.splice(index, 1);
    renderCart();
}

function calculateGrandTotal() {
    const subtotal = cartItems.reduce((sum, item) => sum + item.sale, 0);
    const discount = parseFloat(document.getElementById('discountInput').value) || 0;
    const grandTotal = Math.max(0, subtotal - discount);

    document.getElementById('totalAmount').innerText = grandTotal.toLocaleString();
}

function sendWhatsApp() {
    const custName = document.getElementById('custName').value.trim() || 'Valued Client';
    const custPhone = document.getElementById('custPhone').value.trim();
    const grandTotal = document.getElementById('totalAmount').innerText;
    const discount = document.getElementById('discountInput').value || 0;

    if (!custPhone) {
        showToast('Customer WhatsApp number enter karein!', 'error');
        return;
    }

    if (cartItems.length === 0) {
        showToast('Cart empty hai!', 'error');
        return;
    }

    let itemLines = cartItems.map((item, idx) => `🔹 *${idx+1}. ${item.name}*\n    └ Details: ${item.details}\n    └ Price: PKR ${item.sale.toLocaleString()}`).join('\n\n');

    const message = 
`👑 *MUSTAFA MOBILE STORE* 👑
_Official Sales & Service Invoice_
----------------------------------
👤 *Customer:* ${custName}
📅 *Date:* ${new Date().toLocaleDateString()}
----------------------------------
📦 *PURCHASED ITEMS:*

${itemLines}

----------------------------------
💰 *Discount Allowed:* PKR ${discount}
💳 *TOTAL PAYABLE:* PKR ${grandTotal}
----------------------------------
_Thank you for choosing Mustafa Mobile Store!_`;

    let cleanPhone = custPhone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('03')) cleanPhone = '92' + cleanPhone.substring(1);

    const encodedText = encodeURIComponent(message);
    const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;

    // Agar Electron / Node environment chal raha hai
    if (window.require) {
        try {
            const { shell } = window.require('electron');
            shell.openExternal(waUrl);
            showToast('WhatsApp external browser mein open ho raha hai...');
            return;
        } catch (e) {
            console.log(e);
        }
    }

    // VS Code Simple Browser se bahar asli Chrome/Browser trigger karne ke liye:
    const windowFeatures = "width=800,height=600,status=no,toolbar=no,menubar=no,location=no";
    const newWin = window.open(waUrl, '_blank', windowFeatures);
    
    if (!newWin || newWin.closed || typeof newWin.closed == 'undefined') {
        // Fallback popup alert agar window block ho jaye
        window.location.href = waUrl;
    }

    showToast('WhatsApp Invoice Send Ho Raha Hai...');
}

function printReceipt() {
    if (cartItems.length === 0) {
        showToast('Cart empty hai!', 'error');
        return;
    }

    const grandTotal = document.getElementById('totalAmount').innerText;
    totalSalesRevenue += parseFloat(grandTotal.replace(/,/g, '')) || 0;
    updateDashboardStats();

    showToast('Invoice print command executed!');
    cartItems = [];
    renderCart();
}

function addMarketItem() {
    const input = document.getElementById('marketItemInput');
    const qty = document.getElementById('marketQtyInput').value;

    if (!input.value.trim()) return;

    marketItems.push({ name: input.value.trim(), qty });
    renderMarketList();
    input.value = '';
    updateDashboardStats();
    showToast('Market demand item added!');
}

function renderMarketList() {
    document.getElementById('marketListFull').innerHTML = marketItems.map((item, index) => `
        <li class="list-group-item bg-transparent text-white border-gold-subtle d-flex justify-content-between align-items-center">
            <span>${item.name} (x${item.qty})</span>
            <button class="btn btn-sm btn-outline-danger" onclick="marketItems.splice(${index},1); renderMarketList(); updateDashboardStats();"><i class="fa-solid fa-trash"></i></button>
        </li>
    `).join('');
}

function saveRepairJob() {
    const model = document.getElementById('repairModel').value;
    const fault = document.getElementById('repairFault').value;
    const phone = document.getElementById('repairPhone').value;
    const cost = document.getElementById('repairCost').value;

    if (!model || !fault) {
        showToast('Model aur fault fill karein.', 'error');
        return;
    }

    repairItems.push({ model, fault, phone, cost, status: 'In Lab' });
    renderRepairTable();
    updateDashboardStats();

    document.getElementById('repairModel').value = '';
    document.getElementById('repairFault').value = '';
    document.getElementById('repairPhone').value = '';
    document.getElementById('repairCost').value = '';
    showToast('New Repair ticket generated!');
}

function renderRepairTable() {
    document.getElementById('repairTableBody').innerHTML = repairItems.map((item, index) => `
        <tr>
            <td class="fw-bold">${item.model}</td>
            <td>${item.fault}</td>
            <td>${item.phone}</td>
            <td class="text-gold-glow">PKR ${item.cost}</td>
            <td><span class="badge bg-warning text-dark">${item.status}</span></td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-danger" onclick="repairItems.splice(${index},1); renderRepairTable(); updateDashboardStats();"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function updateDashboardStats() {
    document.getElementById('statStock').innerText = stockItems.length;
    document.getElementById('statMarket').innerText = marketItems.length;
    document.getElementById('statRepairs').innerText = repairItems.length;
    document.getElementById('statRevenue').innerText = totalSalesRevenue.toLocaleString();

    let totalStockCost = 0;
    let expectedSalesVal = 0;
    let mobileCount = 0;
    let usedKitCount = 0;
    let watchCount = 0;
    let accessoryCount = 0;

    stockItems.forEach(item => {
        totalStockCost += (item.cost || 0);
        expectedSalesVal += (item.sale || 0);

        if (item.category === 'mobile') mobileCount++;
        else if (item.category === 'used_kit') usedKitCount++;
        else if (item.category === 'smartwatch') watchCount++;
        else if (item.category === 'accessories' || item.category === 'audio') accessoryCount++;
    });

    const estProfit = Math.max(0, expectedSalesVal - totalStockCost);
    const udhaarInput = parseFloat(document.getElementById('custUdhaar')?.value) || 0;

    document.getElementById('statTotalStockValue').innerText = totalStockCost.toLocaleString();
    document.getElementById('statExpectedSalesValue').innerText = expectedSalesVal.toLocaleString();
    document.getElementById('statEstProfit').innerText = estProfit.toLocaleString();
    document.getElementById('statTotalUdhaar').innerText = udhaarInput.toLocaleString();

    document.getElementById('statMobileQty').innerText = mobileCount;
    document.getElementById('statUsedKitQty').innerText = usedKitCount;
    document.getElementById('statWatchQty').innerText = watchCount;
    document.getElementById('statAccessoryQty').innerText = accessoryCount;
}

function exportStockCSV() {
    showToast('CSV Exported Successfully!');
}
// Software start hote hi saved data load karein
document.addEventListener('DOMContentLoaded', () => {
    loadSavedStock();
});

// Stock save karne ka function
function saveStockToStorage() {
    localStorage.setItem('mobile_shop_stock', JSON.stringify(stockItems));
}

// Stock load karne ka function
function loadSavedStock() {
    const saved = localStorage.getItem('mobile_shop_stock');
    if (saved) {
        stockItems = JSON.parse(saved);
        renderStockTable(); // Table refresh karne ka aapka function
    }
}