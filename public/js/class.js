let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    
    // Fetch Trainers for Add/Edit Form
    fetch('/api/trainers').then(r=>r.json()).then(data => {
        const sel = document.getElementById('trainer_id');
        sel.innerHTML = '<option value="">Select Trainer</option>' + data.map(d => `<option value="${d.trainer_id}">${d.name} (ID: ${d.trainer_id})</option>`).join('');
    }).catch(e=>console.error(e));

    // Fetch Members for Book Form
    fetch('/api/members').then(r=>r.json()).then(data => {
        const sel = document.getElementById('book_member_id');
        sel.innerHTML = '<option value="">Select Member</option>' + data.map(d => `<option value="${d.member_id}">${d.name} (ID: ${d.member_id})</option>`).join('');
    }).catch(e=>console.error(e));
    
    // --- Add/Edit Class Logic ---
    const addModal = document.getElementById('addModal');
    const openAddBtn = document.getElementById('openAddModalBtn');
    const closeAddBtn = document.getElementById('closeModalBtn');
    const addForm = document.getElementById('addForm');
    const modalTitle = document.getElementById('modalTitle');
    
    openAddBtn.addEventListener('click', () => {
        currentEditId = null;
        addForm.reset();
        modalTitle.innerText = 'Add New Class';
        addModal.classList.add('active');
    });
    
    closeAddBtn.addEventListener('click', () => addModal.classList.remove('active'));
    
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newData = {
            class_name: document.getElementById('class_name').value,
            type: document.getElementById('type').value,
            trainer_id: document.getElementById('trainer_id').value,
        };
        
        const method = currentEditId ? 'PUT' : 'POST';
        const url = currentEditId ? `/api/classes/${currentEditId}` : '/api/classes';
        
        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newData)
            });
            
            if (res.ok) {
                alert(currentEditId ? 'Successfully updated!' : 'Successfully added!');
                addModal.classList.remove('active');
                addForm.reset();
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

    // --- Book Class Logic ---
    const bookModal = document.getElementById('bookModal');
    const closeBookBtn = document.getElementById('closeBookModalBtn');
    const bookForm = document.getElementById('bookForm');

    closeBookBtn.addEventListener('click', () => bookModal.classList.remove('active'));

    bookForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const bookingData = {
            status: 'Confirmed',
            booking_date: new Date().toISOString(),
            member_id: document.getElementById('book_member_id').value,
            schedule_id: document.getElementById('book_schedule_id').value
        };

        if (!bookingData.schedule_id) {
            alert('Cannot book without an available schedule!');
            return;
        }

        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData)
            });
            
            if (res.ok) {
                alert('Class Successfully Booked!');
                bookModal.classList.remove('active');
                bookForm.reset();
            } else {
                const error = await res.json();
                alert('Error booking class: ' + error.error);
            }
        } catch (err) {
            console.error('Failed to book', err);
            alert('Failed to book. Check console.');
        }
    });
});

async function fetchData() {
    try {
        const res = await fetch('/api/classes');
        const data = await res.json();
        const tbody = document.getElementById('data-body');
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No records found.</td></tr>';
            return;
        }

        data.sort((a, b) => b.class_id - a.class_id).forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${item.class_id}</td>
                <td style="font-weight: 500;">${item.class_name || '-'}</td>
                <td><span class="status active">${item.type || '-'}</span></td>
                <td>Trainer #${item.trainer_id || '-'}</td>
                <td>
                    <button class="btn btn-primary" onclick="openBookModal(${item.class_id}, ${item.trainer_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; background: var(--accent); margin-right: 5px;">Book Class</button>
                    <button class="btn btn-primary" onclick="editRecord(${item.class_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; background: var(--secondary); margin-right: 5px;">Edit</button>
                    <button class="btn btn-danger" onclick="deleteRecord(${item.class_id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error fetching data:", error);
        document.getElementById('data-body').innerHTML = '<tr><td colspan="5" style="text-align: center; color: #ef4444;">Failed to load data.</td></tr>';
    }
}

window.deleteRecord = async function(id) {
    if(!confirm("Are you sure you want to delete this record?")) return;
    try {
        const res = await fetch(`/api/classes/${id}`, { method: 'DELETE' });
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
        const res = await fetch(`/api/classes/${id}`);
        if(res.ok) {
            const item = await res.json();
            currentEditId = id;
            document.getElementById('modalTitle').innerText = 'Edit Class';
            
            document.getElementById('class_name').value = item.class_name;
            document.getElementById('type').value = item.type;
            document.getElementById('trainer_id').value = item.trainer_id;
            
            document.getElementById('addModal').classList.add('active');
        } else {
            alert('Failed to fetch record data');
        }
    } catch (err) {
        console.error(err);
    }
};

// Open the Booking Modal, fetch trainer info, and latest schedule
window.openBookModal = async function(class_id, trainer_id) {
    document.getElementById('book_class_id').value = class_id;
    const trainerSelect = document.getElementById('book_trainer_id');
    const scheduleSelect = document.getElementById('book_schedule_id');
    
    // Reset dropdowns
    trainerSelect.innerHTML = '<option value="">Fetching...</option>';
    scheduleSelect.innerHTML = '<option value="">Fetching...</option>';
    
    document.getElementById('bookModal').classList.add('active');

    try {
        // Fetch Trainer Details
        const tRes = await fetch(`/api/trainers/${trainer_id}`);
        if (tRes.ok) {
            const trainer = await tRes.json();
            trainerSelect.innerHTML = `<option value="${trainer.trainer_id}">${trainer.name} (${trainer.specialization})</option>`;
        } else {
            trainerSelect.innerHTML = `<option value="">Trainer not found</option>`;
        }

        // Fetch Schedules for this class
        const sRes = await fetch('/api/schedules');
        if (sRes.ok) {
            const allSchedules = await sRes.json();
                // Filter schedules that belong to this class
                const classSchedules = allSchedules.filter(s => s.class_id === class_id);
                
                if (classSchedules.length > 0) {
                    // Sort to get the most recent/upcoming schedule
                    classSchedules.sort((a, b) => b.schedule_id - a.schedule_id);
                    const top3 = classSchedules.slice(0, 3); // Get up to 3 schedules
                    
                    scheduleSelect.innerHTML = top3.map(latest => {
                        const dateStr = new Date(latest.date).toLocaleDateString();
                        return `<option value="${latest.schedule_id}">Schedule #${latest.schedule_id}: ${dateStr} at ${latest.start_time}</option>`;
                    }).join('');
                } else {
                    scheduleSelect.innerHTML = `<option value="">No schedules available</option>`;
                }
        }
    } catch (err) {
        console.error("Error loading booking details", err);
    }
};
