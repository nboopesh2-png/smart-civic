document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.includes('reports.html')) {
    checkAuth('admin');
  }

  const complaints = JSON.parse(localStorage.getItem('complaints')) || [];

  // Update Summary Cards
  document.getElementById('totalComplaints').textContent = complaints.length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;
  document.getElementById('resolvedComplaints').textContent = resolvedCount;

  // Process data for charts
  const categories = {};
  const statuses = { 'Pending': 0, 'In Progress': 0, 'Resolved': 0 };

  complaints.forEach(c => {
    // Categories
    categories[c.category] = (categories[c.category] || 0) + 1;
    // Statuses
    if (statuses[c.status] !== undefined) {
      statuses[c.status]++;
    }
  });

  // Common chart styling for dark mode compatibility
  Chart.defaults.color = getComputedStyle(document.body).getPropertyValue('--text-main') || '#111827';
  Chart.defaults.font.family = "'Inter', sans-serif";

  // Category Chart (Doughnut)
  const ctxCategory = document.getElementById('categoryChart');
  if (ctxCategory) {
    new Chart(ctxCategory, {
      type: 'doughnut',
      data: {
        labels: Object.keys(categories),
        datasets: [{
          data: Object.values(categories),
          backgroundColor: [
            '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'
          ],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }

  // Status Chart (Bar)
  const ctxStatus = document.getElementById('statusChart');
  if (ctxStatus) {
    new Chart(ctxStatus, {
      type: 'bar',
      data: {
        labels: Object.keys(statuses),
        datasets: [{
          label: 'Number of Complaints',
          data: Object.values(statuses),
          backgroundColor: [
            '#f59e0b', // Pending
            '#4f46e5', // In Progress
            '#10b981'  // Resolved
          ],
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // Handle PDF Download
  const downloadBtn = document.getElementById('downloadPdf');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const element = document.getElementById('reportContainer');
      const opt = {
        margin:       0.5,
        filename:     'SmartCivic_Report.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
      };

      // Ensure chart animations are done, though html2pdf handles it reasonably well
      html2pdf().set(opt).from(element).save();
    });
  }
});
