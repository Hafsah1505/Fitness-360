let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    
    
    const modal = document.getElementById('addModal');
    const openBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const form = document.getElementById('addForm');
    const modalTitle = document.getElementById('modalTitle');
    
    openBtn.addEventListener('click', () => {
        currentEditId = null;
        form.reset();
        modalTitle.innerText = 'Add New Membership Plans';
        modal.classList.add('active');
    });
    
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newData = {
            plan_name: document.getElementById('plan_name').value,
            duration_months: document.getElementById('duration_months').value,
            price: document.getElementById('price').value,
            description: document.getElementById('description').value,
        };
        
        const method = currentEditId ? 'PUT' : 'POST';
        const url = currentEditId ? `/api/plans/${currentEditId}` : '/api/plans';
        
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
        const res = await fetch('/api/plans');
        const data = await res.json();
        const tbody = document.getElementById('data-body');
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; color: var(--text-muted);">No records found.</td></tr>';
            return;
        }

        data.sort((a, b) => b.plan_id - a.plan_id).forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${item.plan_id}</td>
                <td>${item.plan_name || '-'}</td>
                <td>${item.duration_months || '-'}</td>
                <td>${item.price || '-'}</td>
                <td>${item.description || '-'}</td>
                <td>
                    <button class="btn btn-primary" onclick="editRecord(${item.plan_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; background: var(--secondary); margin-right: 5px;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteRecord(${item.plan_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">Delete</button>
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
        const res = await fetch(`/api/plans/${id}`, { method: 'DELETE' });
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
        const res = await fetch(`/api/plans/${id}`);
        if(res.ok) {
            const item = await res.json();
            currentEditId = id;
            document.getElementById('modalTitle').innerText = 'Edit Membership Plans';
            
    document.getElementById('plan_name').value = item.plan_name;
    document.getElementById('duration_months').value = item.duration_months;
    document.getElementById('price').value = item.price;
    document.getElementById('description').value = item.description;

            
            document.getElementById('addModal').classList.add('active');
        } else {
            alert('Failed to fetch record data');
        }
    } catch (err) {
        console.error(err);
    }
};
