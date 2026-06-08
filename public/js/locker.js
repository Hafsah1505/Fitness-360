let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    
    fetch('/api/branches').then(r=>r.json()).then(data => {
        const sel = document.getElementById('branch_id');
        sel.innerHTML = '<option value="">Select Branch</option>' + data.map(d => `<option value="${d.branch_id}">${d.branch_name} (ID: ${d.branch_id})</option>`).join('');
    }).catch(e=>console.error(e));
    fetch('/api/members').then(r=>r.json()).then(data => {
        const sel = document.getElementById('member_id');
        sel.innerHTML = '<option value="">Select Member</option>' + data.map(d => `<option value="${d.member_id}">${d.name} (ID: ${d.member_id})</option>`).join('');
    }).catch(e=>console.error(e));
    
    const modal = document.getElementById('addModal');
    const openBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const form = document.getElementById('addForm');
    const modalTitle = document.getElementById('modalTitle');
    
    openBtn.addEventListener('click', () => {
        currentEditId = null;
        form.reset();
        modalTitle.innerText = 'Add New Lockers';
        modal.classList.add('active');
    });
    
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newData = {
            status: document.getElementById('status').value,
            branch_id: document.getElementById('branch_id').value,
            member_id: document.getElementById('member_id').value,
        };
        
        const method = currentEditId ? 'PUT' : 'POST';
        const url = currentEditId ? `/api/lockers/${currentEditId}` : '/api/lockers';
        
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
        const res = await fetch('/api/lockers');
        const data = await res.json();
        const tbody = document.getElementById('data-body');
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; color: var(--text-muted);">No records found.</td></tr>';
            return;
        }

        data.sort((a, b) => b.locker_id - a.locker_id).forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${item.locker_id}</td>
                <td>${item.status || '-'}</td>
                <td>${item.branch_id || '-'}</td>
                <td>${item.member_id || '-'}</td>
                <td>
                    <button class="btn btn-primary" onclick="editRecord(${item.locker_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; background: var(--secondary); margin-right: 5px;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteRecord(${item.locker_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">Delete</button>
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
        const res = await fetch(`/api/lockers/${id}`, { method: 'DELETE' });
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
        const res = await fetch(`/api/lockers/${id}`);
        if(res.ok) {
            const item = await res.json();
            currentEditId = id;
            document.getElementById('modalTitle').innerText = 'Edit Lockers';
            
    document.getElementById('status').value = item.status;
    document.getElementById('branch_id').value = item.branch_id;
    document.getElementById('member_id').value = item.member_id;

            
            document.getElementById('addModal').classList.add('active');
        } else {
            alert('Failed to fetch record data');
        }
    } catch (err) {
        console.error(err);
    }
};
