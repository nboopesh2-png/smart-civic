document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.includes('admin.html')) {
    checkAuth('admin');
  }

  const adminComplaintsList = document.getElementById('adminComplaintsList');
  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  
  function renderComplaints() {
    if (!adminComplaintsList) return;
    
    let complaints = JSON.parse(localStorage.getItem('complaints')) || [];
    
    // Filters
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const statusVal = statusFilter ? statusFilter.value : 'All';
    
    complaints = complaints.filter(c => {
      const matchSearch = c.id.toLowerCase().includes(searchTerm) || c.category.toLowerCase().includes(searchTerm);
      const matchStatus = statusVal === 'All' || c.status === statusVal;
      return matchSearch && matchStatus;
    });
    
    // Sort descending by date
    complaints.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    adminComplaintsList.innerHTML = '';
    
    if (complaints.length === 0) {
      adminComplaintsList.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No complaints found.</td></tr>`;
      return;
    }
    
    complaints.forEach(complaint => {
      const tr = document.createElement('tr');
      const date = new Date(complaint.timestamp).toLocaleDateString();
      
      let statusClass = 'pending';
      if (complaint.status === 'In Progress') statusClass = 'in-progress';
      if (complaint.status === 'Resolved') statusClass = 'resolved';
      
      tr.innerHTML = `
        <td><strong>${complaint.id}</strong></td>
        <td>${complaint.userName}</td>
        <td>${complaint.category}</td>
        <td>${date}</td>
        <td>
          <select class="form-control status-select" data-id="${complaint.id}" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
            <option value="Pending" ${complaint.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="In Progress" ${complaint.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Resolved" ${complaint.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
          </select>
        </td>
        <td>
          <button class="btn btn-secondary view-btn" data-id="${complaint.id}" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;">View</button>
        </td>
      `;
      adminComplaintsList.appendChild(tr);
    });

    // Add event listeners for status updates
    document.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', function() {
        updateStatus(this.dataset.id, this.value);
        renderComplaints(); // re-render to update any styling if needed
      });
    });

    // View button logic (simplified: alert description)
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const id = this.dataset.id;
        const allComplaints = JSON.parse(localStorage.getItem('complaints')) || [];
        const comp = allComplaints.find(c => c.id === id);
        if (comp) {
          alert(`Description for ${comp.id}:\n\n${comp.description}`);
        }
      });
    });
  }

  function updateStatus(id, newStatus) {
    let complaints = JSON.parse(localStorage.getItem('complaints')) || [];
    const index = complaints.findIndex(c => c.id === id);
    if (index !== -1) {
      complaints[index].status = newStatus;
      localStorage.setItem('complaints', JSON.stringify(complaints));
    }
  }

  // Bind filters
  if (searchInput) searchInput.addEventListener('input', renderComplaints);
  if (statusFilter) statusFilter.addEventListener('change', renderComplaints);
  
  // Initial render
  renderComplaints();
});
