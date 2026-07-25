document.addEventListener('DOMContentLoaded', () => {
  // Protect routes - only 'user' should access these pages naturally
  // (Admins can too, but ideally we checkauth to make sure someone is logged in)
  if (window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('complaint.html')) {
    checkAuth('user');
  }

  const user = getCurrentUser();
  if (!user) return; // Safely exit if not logged in to avoid null errors

  if (user) {
    const nameDisplay = document.getElementById('userNameDisplay');
    if (nameDisplay) {
      nameDisplay.textContent = `Welcome, ${user.name}`;
    }
  }

  // Handle image preview
  const imageInput = document.getElementById('image');
  const imagePreview = document.getElementById('imagePreview');
  let imageDataUrl = null;

  if (imageInput && imagePreview) {
    imageInput.addEventListener('change', function() {
      const file = this.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
          const img = new Image();
          img.onload = function() {
            // Resize image to prevent LocalStorage QuotaExceededError (5MB limit)
            const canvas = document.createElement('canvas');
            const MAX_SIZE = 800;
            let width = img.width;
            let height = img.height;

            if (width > height && width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            } else if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            // Compress to JPEG with 0.7 quality
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
            
            imagePreview.src = compressedDataUrl;
            imagePreview.style.display = 'block';
            imageDataUrl = compressedDataUrl; // Save compressed version
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      } else {
        imagePreview.style.display = 'none';
        imageDataUrl = null;
      }
    });
  }

  // Handle complaint submission
  const complaintForm = document.getElementById('complaintForm');
  if (complaintForm) {
    complaintForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const category = document.getElementById('category').value;
      const description = document.getElementById('description').value;
      
      let complaints = JSON.parse(localStorage.getItem('complaints')) || [];
      
      const newComplaint = {
        id: 'C-' + generateId().toUpperCase(),
        userId: user.id,
        userName: user.name,
        category,
        description,
        image: imageDataUrl,
        status: 'Pending', // Pending, In Progress, Resolved
        timestamp: new Date().toISOString()
      };
      
      complaints.push(newComplaint);
      localStorage.setItem('complaints', JSON.stringify(complaints));
      
      // Redirect to dashboard
      window.location.href = 'dashboard.html';
    });
  }

  // Load complaints for user dashboard
  const complaintsList = document.getElementById('complaintsList');
  if (complaintsList) {
    const allComplaints = JSON.parse(localStorage.getItem('complaints')) || [];
    const userComplaints = allComplaints.filter(c => c.userId === user.id);
    
    // Sort descending by date
    userComplaints.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    if (userComplaints.length === 0) {
      document.getElementById('noComplaintsMessage').style.display = 'block';
      document.getElementById('complaintsTable').style.display = 'none';
    } else {
      userComplaints.forEach(complaint => {
        const tr = document.createElement('tr');
        
        const date = new Date(complaint.timestamp).toLocaleDateString();
        let statusClass = 'pending';
        if (complaint.status === 'In Progress') statusClass = 'in-progress';
        if (complaint.status === 'Resolved') statusClass = 'resolved';
        
        tr.innerHTML = `
          <td><strong>${complaint.id}</strong></td>
          <td>${complaint.category}</td>
          <td>${date}</td>
          <td><span class="badge ${statusClass}">${complaint.status}</span></td>
        `;
        complaintsList.appendChild(tr);
      });
    }
  }
});
