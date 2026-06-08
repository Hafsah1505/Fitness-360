document.addEventListener('DOMContentLoaded', () => {
    fetchMembers();
    
    // Modal Logic
    const modal = document.getElementById('addMemberModal');
    const openBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    
    openBtn.addEventListener('click', () => {
        modal.classList.add('active');
    });
    
    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });
    
    // Form Submit Logic
    const form = document.getElementById('addMemberForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Gather data from form
        const newMember = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            gender: document.getElementById('gender').value,
            date_of_birth: document.getElementById('dob').value || null,
            join_date: new Date().toISOString().split('T')[0], // Today's date
            branch_id: document.getElementById('branch_id').value,
            plan_id: document.getElementById('plan_id').value
        };
        
        try {
            const res = await fetch('/api/members', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newMember)
            });
            
            if (res.ok) {
                alert('Member successfully added!');
                modal.classList.remove('active');
                form.reset();
                // Refresh the table
                fetchMembers();
            } else {
                const error = await res.json();
                alert('Error adding member: ' + error.error);
            }
        } catch (err) {
            console.error('Failed to save member', err);
            alert('Failed to save member. Check console for details.');
        }
    });
});

async function fetchMembers() {
    try {
        const res = await fetch('/api/members');
        const members = await res.json();
        
        const tbody = document.getElementById('members-body');
        tbody.innerHTML = '';
        
        if (members.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No members found.</td></tr>';
            return;
        }

        // Sort descending to see newest members first
        members.sort((a, b) => b.member_id - a.member_id).forEach(member => {
            const tr = document.createElement('tr');
            
            const joinDate = new Date(member.join_date).toLocaleDateString();
            
            tr.innerHTML = \`
                <td>#\${member.member_id}</td>
                <td style="font-weight: 500; color: var(--text-main);">\${member.name}</td>
                <td>\${member.email}</td>
                <td>\${member.phone || '-'}</td>
                <td><span class="status \${member.gender === 'Female' ? 'active' : 'pending'}">\${member.gender}</span></td>
                <td>\${joinDate}</td>
            \`;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error fetching members:", error);
        document.getElementById('members-body').innerHTML = 
            '<tr><td colspan="6" style="text-align: center; color: #ef4444;">Failed to load data.</td></tr>';
    }
}
