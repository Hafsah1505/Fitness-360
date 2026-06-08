const fs = require('fs');
const path = require('path');

const entities = [
    { name: 'plan', route: 'plans', title: 'Membership Plans', table: 'Membership_Plan', id: 'plan_id', fields: ['plan_name', 'duration_months', 'price', 'description'] },
    { name: 'branch', route: 'branches', title: 'Branches', table: 'Branch', id: 'branch_id', fields: ['branch_name', 'location', 'phone'] },
    { name: 'member', route: 'members', title: 'Members', table: 'Member', id: 'member_id', fields: ['name', 'email', 'phone', 'gender', 'date_of_birth', 'join_date', 'plan_id', 'branch_id'] },
    { name: 'trainer', route: 'trainers', title: 'Trainers', table: 'Trainer', id: 'trainer_id', fields: ['name', 'specialization', 'phone', 'email', 'branch_id'] },
    { name: 'equipment', route: 'equipment', title: 'Equipment', table: 'Equipment', id: 'equipment_id', fields: ['name', 'type', 'branch_id'] },
    { name: 'locker', route: 'lockers', title: 'Lockers', table: 'Locker', id: 'locker_id', fields: ['status', 'branch_id', 'member_id'] },
    { name: 'payment', route: 'payments', title: 'Payments', table: 'Payment', id: 'payment_id', fields: ['amount', 'payment_method', 'status', 'member_id'] },
    { name: 'invoice', route: 'invoices', title: 'Invoices', table: 'Invoice', id: 'invoice_id', fields: ['issue_date', 'total_amount', 'status', 'member_id', 'payment_id'] },
    { name: 'workout', route: 'workouts', title: 'Workout Plans 🏋️', table: 'Workout_Plan', id: 'workout_id', fields: ['plan_details', 'start_date', 'end_date', 'member_id', 'trainer_id'] },
    { name: 'diet', route: 'diets', title: 'Diet Plans 🥗', table: 'Diet_Plan', id: 'diet_id', fields: ['diet_details', 'start_date', 'end_date', 'member_id', 'trainer_id'] },
    { name: 'schedule', route: 'schedules', title: 'Class Schedules', table: 'Class_Schedule', id: 'schedule_id', fields: ['date', 'start_time', 'end_time', 'class_id'] },
    { name: 'booking', route: 'bookings', title: 'Bookings', table: 'Booking', id: 'booking_id', fields: ['status', 'member_id', 'schedule_id'] },
    { name: 'attendance', route: 'attendance', title: 'Attendance', table: 'Attendance', id: 'attendance_id', fields: ['date', 'status', 'member_id', 'schedule_id'] },
    { name: 'feedback', route: 'feedback', title: 'Feedback', table: 'Feedback', id: 'feedback_id', fields: ['rating', 'comments', 'member_id', 'trainer_id'] }
];

const publicDir = path.join(__dirname, '../public');
const jsDir = path.join(publicDir, 'js');

if (!fs.existsSync(jsDir)) fs.mkdirSync(jsDir, { recursive: true });

const sidebarHtml = `
    <nav class="sidebar">
        <div class="sidebar-header">
            <ion-icon name="barbell-outline"></ion-icon>
            Fitness 360
        </div>
        <ul class="nav-links">
            <li><a href="index.html"><ion-icon name="grid-outline"></ion-icon> Dashboard</a></li>
            <li><a href="member.html"><ion-icon name="people-outline"></ion-icon> Members</a></li>
            <li><a href="trainer.html"><ion-icon name="body-outline"></ion-icon> Trainers</a></li>
            <li><a href="class.html"><ion-icon name="calendar-outline"></ion-icon> Classes</a></li>
            <li><a href="invoice.html"><ion-icon name="card-outline"></ion-icon> Invoices</a></li>
            <li><a href="workout.html"><ion-icon name="barbell-outline"></ion-icon> Workouts</a></li>
            <li><a href="diet.html"><ion-icon name="nutrition-outline"></ion-icon> Diet Plans</a></li>
            <li><a href="equipment.html"><ion-icon name="bicycle-outline"></ion-icon> Equipment</a></li>
            <li><a href="locker.html"><ion-icon name="lock-closed-outline"></ion-icon> Lockers</a></li>
        </ul>
    </nav>
`;

entities.forEach(entity => {
    let formFieldsHtml = '';
    let tableHeadersHtml = `<th>ID</th>`;
    
    const tableFields = entity.fields.slice(0, 4);
    tableFields.forEach(field => {
        tableHeadersHtml += `<th>${field.replace('_', ' ').toUpperCase()}</th>`;
    });

    const fkeys = []; // Track foreign keys for dynamic fetching

    entity.fields.forEach(field => {
        let inputHtml = '';
        
        if (field === 'branch_id') {
            fkeys.push('branch');
            inputHtml = `<select id="${field}" required><option value="">Fetching Branches...</option></select>`;
        } else if (field === 'plan_id') {
            fkeys.push('plan');
            inputHtml = `<select id="${field}" required><option value="">Fetching Plans...</option></select>`;
        } else if (field === 'trainer_id') {
            fkeys.push('trainer');
            inputHtml = `<select id="${field}" required><option value="">Fetching Trainers...</option></select>`;
        } else if (field === 'member_id') {
            fkeys.push('member');
            inputHtml = `<select id="${field}" required><option value="">Fetching Members...</option></select>`;
        } else if (entity.name === 'locker' && field === 'status') {
            inputHtml = `
                <select id="${field}" required>
                    <option value="Available">Available</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                </select>`;
        } else if (entity.name === 'invoice' && field === 'status') {
            inputHtml = `
                <select id="${field}" required>
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                </select>`;
        } else if (entity.name === 'payment' && field === 'status') {
            inputHtml = `
                <select id="${field}" required>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                </select>`;
        } else {
            let placeholder = `Enter ${field}`;
            if (field.includes('email')) placeholder = 'e.g. john@example.com';
            else if (field.includes('phone')) placeholder = 'e.g. +1 234-567-8900';
            else if (field.includes('name')) placeholder = 'e.g. John Doe';
            else if (field.includes('date')) placeholder = 'e.g. 2023-12-31';
            else if (field.includes('gender')) placeholder = 'e.g. Male/Female';
            else if (field.includes('amount') || field.includes('price')) placeholder = 'e.g. 5000';
            else if (field.includes('details')) placeholder = 'e.g. 3 sets of 15 pushups 🥑 🍗';
            
            inputHtml = `<input type="text" id="${field}" required placeholder="${placeholder}">`;
        }

        formFieldsHtml += `
                <div class="form-group">
                    <label>${field.replace('_', ' ').toUpperCase()}</label>
                    ${inputHtml}
                </div>`;
    });

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${entity.title} - Fitness 360</title>
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path fill='none' stroke='%233b82f6' stroke-linecap='round' stroke-linejoin='round' stroke-width='48' d='M48 256h416M384 128v256M128 128v256M48 160v192M464 160v192'/></svg>">
    <link rel="stylesheet" href="css/style.css">
    <script type="module" src="https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.esm.js"></script>
    <script nomodule src="https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.js"></script>
</head>
<body>
    ${sidebarHtml}
    
    <main class="main-content">
        <header>
            <h1>Manage ${entity.title}</h1>
            <div class="header-actions">
                <button class="btn btn-primary" id="openAddModalBtn"><ion-icon name="add-outline"></ion-icon> Add New</button>
            </div>
        </header>

        <div class="recent-section">
            <h2>All ${entity.title}</h2>
            <table>
                <thead>
                    <tr>
                        ${tableHeadersHtml}
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="data-body">
                    <tr><td colspan="10" style="text-align: center; color: var(--text-muted);">Loading data...</td></tr>
                </tbody>
            </table>
        </div>
    </main>

    <!-- Add/Edit Modal -->
    <div class="modal" id="addModal">
        <div class="modal-content">
            <button class="close-btn" id="closeModalBtn">&times;</button>
            <h2 id="modalTitle">Add New ${entity.title}</h2>
            <form id="addForm">
                ${formFieldsHtml}
                <button type="submit" class="btn btn-primary" style="width: 100%;">Save</button>
            </form>
        </div>
    </div>

    <script src="js/${entity.name}.js"></script>
</body>
</html>`;

    fs.writeFileSync(path.join(publicDir, `${entity.name}.html`), htmlContent);

    // 2. Generate JS
    let gatherDataJS = 'const newData = {\n';
    entity.fields.forEach(field => {
        gatherDataJS += `            ${field}: document.getElementById('${field}').value,\n`;
    });
    gatherDataJS += '        };';

    let rowDataJS = `<td>#\${item.${entity.id}}</td>\n`;
    tableFields.forEach(field => {
        // Add food icons if it's diet details
        if (field === 'diet_details') {
            rowDataJS += `                <td>🥗 \${item.${field} || '-'} 🍎</td>\n`;
        } else if (field === 'plan_details') {
            rowDataJS += `                <td>🏋️ \${item.${field} || '-'} 💪</td>\n`;
        } else {
            rowDataJS += `                <td>\${item.${field} || '-'}</td>\n`;
        }
    });
    rowDataJS += `                <td>
                    <button class="btn btn-primary" onclick="editRecord(\${item.${entity.id}})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; background: var(--secondary); margin-right: 5px;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteRecord(\${item.${entity.id}})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">Delete</button>
                </td>`;

    let fillDataJS = '';
    entity.fields.forEach(field => {
        fillDataJS += `    document.getElementById('${field}').value = item.${field};\n`;
    });

    // Dynamic Foreign Key Fetching JS
    let fkFetchJS = '';
    if (fkeys.includes('branch')) {
        fkFetchJS += `
    fetch('/api/branches').then(r=>r.json()).then(data => {
        const sel = document.getElementById('branch_id');
        sel.innerHTML = '<option value="">Select Branch</option>' + data.map(d => \`<option value="\${d.branch_id}">\${d.branch_name} (ID: \${d.branch_id})</option>\`).join('');
    }).catch(e=>console.error(e));`;
    }
    if (fkeys.includes('plan')) {
        fkFetchJS += `
    fetch('/api/plans').then(r=>r.json()).then(data => {
        const sel = document.getElementById('plan_id');
        sel.innerHTML = '<option value="">Select Plan</option>' + data.map(d => \`<option value="\${d.plan_id}">\${d.plan_name} (ID: \${d.plan_id})</option>\`).join('');
    }).catch(e=>console.error(e));`;
    }
    if (fkeys.includes('trainer')) {
        fkFetchJS += `
    fetch('/api/trainers').then(r=>r.json()).then(data => {
        const sel = document.getElementById('trainer_id');
        sel.innerHTML = '<option value="">Select Trainer</option>' + data.map(d => \`<option value="\${d.trainer_id}">\${d.name} (ID: \${d.trainer_id})</option>\`).join('');
    }).catch(e=>console.error(e));`;
    }
    if (fkeys.includes('member')) {
        fkFetchJS += `
    fetch('/api/members').then(r=>r.json()).then(data => {
        const sel = document.getElementById('member_id');
        sel.innerHTML = '<option value="">Select Member</option>' + data.map(d => \`<option value="\${d.member_id}">\${d.name} (ID: \${d.member_id})</option>\`).join('');
    }).catch(e=>console.error(e));`;
    }

    const jsContent = `let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    ${fkFetchJS}
    
    const modal = document.getElementById('addModal');
    const openBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const form = document.getElementById('addForm');
    const modalTitle = document.getElementById('modalTitle');
    
    openBtn.addEventListener('click', () => {
        currentEditId = null;
        form.reset();
        modalTitle.innerText = 'Add New ${entity.title.replace(/[^\w\s]/gi, '')}';
        modal.classList.add('active');
    });
    
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        ${gatherDataJS}
        
        const method = currentEditId ? 'PUT' : 'POST';
        const url = currentEditId ? \`/api/${entity.route}/\${currentEditId}\` : '/api/${entity.route}';
        
        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newData)
            });
            
            if (res.ok) {
                alert(currentEditId ? 'Successfully updated!' : 'Successfully added!');
                modal.classList.remove('active');
                form.reset();
                currentEditId = null;
                fetchData();
            } else {
                const error = await res.json();
                alert('Error saving record: ' + error.error);
            }
        } catch (err) {
            console.error('Failed to save', err);
            alert('Failed to save. Check console for details.');
        }
    });
});

async function fetchData() {
    try {
        const res = await fetch('/api/${entity.route}');
        const data = await res.json();
        const tbody = document.getElementById('data-body');
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; color: var(--text-muted);">No records found.</td></tr>';
            return;
        }

        data.sort((a, b) => b.${entity.id} - a.${entity.id}).forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = \`
                ${rowDataJS}
            \`;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error fetching data:", error);
        document.getElementById('data-body').innerHTML = '<tr><td colspan="10" style="text-align: center; color: #ef4444;">Failed to load data.</td></tr>';
    }
}

window.deleteRecord = async function(id) {
    if(!confirm("Are you sure you want to delete this record?")) return;
    try {
        const res = await fetch(\`/api/${entity.route}/\${id}\`, { method: 'DELETE' });
        if(res.ok) {
            alert('Deleted successfully');
            fetchData();
        } else {
            alert('Failed to delete');
        }
    } catch(err) {
        console.error(err);
    }
};

window.editRecord = async function(id) {
    try {
        const res = await fetch(\`/api/${entity.route}/\${id}\`);
        if(res.ok) {
            const item = await res.json();
            currentEditId = id;
            document.getElementById('modalTitle').innerText = 'Edit ${entity.title.replace(/[^\w\s]/gi, '')}';
            
${fillDataJS}
            
            document.getElementById('addModal').classList.add('active');
        } else {
            alert('Failed to fetch record data');
        }
    } catch (err) {
        console.error(err);
    }
};
`;

    fs.writeFileSync(path.join(jsDir, `${entity.name}.js`), jsContent);
});

console.log("All Frontend HTML and JS files generated successfully with Dropdowns.");
