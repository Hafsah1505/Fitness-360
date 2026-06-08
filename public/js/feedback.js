let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    
    fetch('/api/trainers').then(r=>r.json()).then(data => {
        const sel = document.getElementById('trainer_id');
        sel.innerHTML = '<option value="">Select Trainer</option>' + data.map(d => `<option value="${d.trainer_id}">${d.name} (ID: ${d.trainer_id})</option>`).join('');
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
        modalTitle.innerText = 'Add New Feedback';
        modal.classList.add('active');
    });
    
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newData = {
            rating: document.getElementById('rating').value,
            comments: document.getElementById('comments').value,
            member_id: document.getElementById('member_id').value,
            trainer_id: document.getElementById('trainer_id').value,
        };
        
        const method = currentEditId ? 'PUT' : 'POST';
        const url = currentEditId ? `/api/feedback/${currentEditId}` : '/api/feedback';
        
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
        const res = await fetch('/api/feedback');
        const data = await res.json();
        const tbody = document.getElementById('data-body');
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; color: var(--text-muted);">No records found.</td></tr>';
            return;
        }

        data.sort((a, b) => b.feedback_id - a.feedback_id).forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${item.feedback_id}</td>
                <td>${item.rating || '-'}</td>
                <td>${item.comments || '-'}</td>
                <td>${item.member_id || '-'}</td>
                <td>${item.trainer_id || '-'}</td>
                <td>
                    <button class="btn btn-primary" onclick="editRecord(${item.feedback_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; background: var(--secondary); margin-right: 5px;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteRecord(${item.feedback_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">Delete</button>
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
        const res = await fetch(`/api/feedback/${id}`, { method: 'DELETE' });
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
        const res = await fetch(`/api/feedback/${id}`);
        if(res.ok) {
            const item = await res.json();
            currentEditId = id;
            document.getElementById('modalTitle').innerText = 'Edit Feedback';
            
    document.getElementById('rating').value = item.rating;
    document.getElementById('comments').value = item.comments;
    document.getElementById('member_id').value = item.member_id;
    document.getElementById('trainer_id').value = item.trainer_id;

            
            document.getElementById('addModal').classList.add('active');
        } else {
            alert('Failed to fetch record data');
        }
    } catch (err) {
        console.error(err);
    }
};
