let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    
    fetch('/api/branches').then(r=>r.json()).then(data => {
        const sel = document.getElementById('branch_id');
        sel.innerHTML = '<option value="">Select Branch</option>' + data.map(d => `<option value="${d.branch_id}">${d.branch_name} (ID: ${d.branch_id})</option>`).join('');
    }).catch(e=>console.error(e));
    fetch('/api/plans').then(r=>r.json()).then(data => {
        const sel = document.getElementById('plan_id');
        sel.innerHTML = '<option value="">Select Plan</option>' + data.map(d => `<option value="${d.plan_id}">${d.plan_name} (ID: ${d.plan_id})</option>`).join('');
    }).catch(e=>console.error(e));
    
    const modal = document.getElementById('addModal');
    const openBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const form = document.getElementById('addForm');
    const modalTitle = document.getElementById('modalTitle');
    
    openBtn.addEventListener('click', () => {
        currentEditId = null;
        form.reset();
        modalTitle.innerText = 'Add New Members';
        modal.classList.add('active');
    });
    
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            gender: document.getElementById('gender').value,
            date_of_birth: document.getElementById('date_of_birth').value,
            join_date: document.getElementById('join_date').value,
            plan_id: document.getElementById('plan_id').value,
            branch_id: document.getElementById('branch_id').value,
        };
        
        const method = currentEditId ? 'PUT' : 'POST';
        const url = currentEditId ? `/api/members/${currentEditId}` : '/api/members';
        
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
        const res = await fetch('/api/members');
        const data = await res.json();
        const tbody = document.getElementById('data-body');
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; color: var(--text-muted);">No records found.</td></tr>';
            return;
        }

        data.sort((a, b) => b.member_id - a.member_id).forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${item.member_id}</td>
                <td>${item.name || '-'}</td>
                <td>${item.email || '-'}</td>
                <td>${item.phone || '-'}</td>
                <td>${item.gender || '-'}</td>
                <td>
                    <button class="btn btn-primary" onclick="editRecord(${item.member_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; background: var(--secondary); margin-right: 5px;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteRecord(${item.member_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">Delete</button>
                </td>
            `;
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
        const res = await fetch(`/api/members/${id}`, { method: 'DELETE' });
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
        const res = await fetch(`/api/members/${id}`);
        if(res.ok) {
            const item = await res.json();
            currentEditId = id;
            document.getElementById('modalTitle').innerText = 'Edit Members';
            
    document.getElementById('name').value = item.name;
    document.getElementById('email').value = item.email;
    document.getElementById('phone').value = item.phone;
    document.getElementById('gender').value = item.gender;
    document.getElementById('date_of_birth').value = item.date_of_birth;
    document.getElementById('join_date').value = item.join_date;
    document.getElementById('plan_id').value = item.plan_id;
    document.getElementById('branch_id').value = item.branch_id;

            
            document.getElementById('addModal').classList.add('active');
        } else {
            alert('Failed to fetch record data');
        }
    } catch (err) {
        console.error(err);
    }
};
