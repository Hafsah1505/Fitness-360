document.addEventListener('DOMContentLoaded', () => {
    fetchDashboardStats();
    fetchRecentBookings();
});

async function fetchDashboardStats() {
    try {
        // Fetch Members
        const membersRes = await fetch('/api/members');
        const members = await membersRes.json();
        document.getElementById('total-members').innerText = members.length;

        // Fetch Trainers
        const trainersRes = await fetch('/api/trainers');
        const trainers = await trainersRes.json();
        document.getElementById('total-trainers').innerText = trainers.length;

        // Fetch Classes
        const classesRes = await fetch('/api/classes');
        const classes = await classesRes.json();
        document.getElementById('total-classes').innerText = classes.length;

        // Fetch Invoices to calculate total revenue
        const invoicesRes = await fetch('/api/invoices');
        const invoices = await invoicesRes.json();
        
        let totalRevenue = 0;
        invoices.forEach(invoice => {
            if (invoice.status === 'Paid') {
                totalRevenue += parseFloat(invoice.total_amount);
            }
        });
        
        // Format as PKR or standard currency
        document.getElementById('total-revenue').innerText = `Rs. ${totalRevenue.toLocaleString()}`;

    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
    }
}

async function fetchRecentBookings() {
    try {
        const res = await fetch('/api/bookings');
        const bookings = await res.json();
        
        const tbody = document.getElementById('recent-bookings-body');
        tbody.innerHTML = ''; // Clear loading text
        
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No recent bookings found.</td></tr>';
            return;
        }

        // Sort bookings by ID descending to get the newest first, and slice top 5
        const recentBookings = bookings.sort((a, b) => b.booking_id - a.booking_id).slice(0, 5);

        recentBookings.forEach(booking => {
            const tr = document.createElement('tr');
            
            // Format date nicely
            const dateStr = new Date(booking.booking_date).toLocaleString();
            
            // Format status with css class
            const statusClass = booking.status.toLowerCase() === 'confirmed' ? 'active' : 'pending';
            const statusHtml = `<span class="status ${statusClass}">${booking.status}</span>`;

            tr.innerHTML = `
                <td>#${booking.booking_id}</td>
                <td>${dateStr}</td>
                <td>Member ${booking.member_id}</td>
                <td>Schedule ${booking.schedule_id}</td>
                <td>${statusHtml}</td>
            `;
            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error("Error fetching recent bookings:", error);
        document.getElementById('recent-bookings-body').innerHTML = 
            '<tr><td colspan="5" style="text-align: center; color: #ef4444;">Failed to load data.</td></tr>';
    }
}
