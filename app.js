const API_URL = 'http://localhost:5000/api/employees';
let employees = [];
let editingId = null;

// Fetch all employees
async function fetchEmployees() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    employees = data.data || [];
    renderTable(employees);
    updateStats(employees);
  } catch (err) {
    document.getElementById('employeeTableBody').innerHTML =
      '<tr><td colspan="8" style="text-align:center;padding:40px;color:#e94560;">⚠️ Could not connect to server. Make sure backend is running.</td></tr>';
  }
}

// Update stats cards
function updateStats(data) {
  document.getElementById('totalCount').textContent = data.length;
  document.getElementById('activeCount').textContent = data.filter(e => e.status === 'Active').length;
  document.getElementById('leaveCount').textContent = data.filter(e => e.status === 'On Leave').length;
  document.getElementById('inactiveCount').textContent = data.filter(e => e.status === 'Inactive').length;
}

// Render table
function renderTable(data) {
  const tbody = document.getElementById('employeeTableBody');
  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:#94a3b8;">No employees found.</td></tr>';
    return;
  }
  tbody.innerHTML = data.map((emp, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${emp.firstName} ${emp.lastName}</strong></td>
      <td>${emp.email}</td>
      <td>${emp.department}</td>
      <td>${emp.designation}</td>
      <td>₹${Number(emp.salary).toLocaleString('en-IN')}</td>
      <td><span class="badge ${getBadgeClass(emp.status)}">${emp.status}</span></td>
      <td>
        <div class="action-btns">
          <button class="btn-edit" onclick="editEmployee('${emp._id}')">✏️ Edit</button>
          <button class="btn-delete" onclick="deleteEmployee('${emp._id}')">🗑️ Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function getBadgeClass(status) {
  if (status === 'Active') return 'badge-active';
  if (status === 'Inactive') return 'badge-inactive';
  return 'badge-leave';
}

// Filter
function filterEmployees() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const dept = document.getElementById('deptFilter').value;
  const status = document.getElementById('statusFilter').value;

  const filtered = employees.filter(emp => {
    const matchSearch = !search ||
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search) ||
      emp.email.toLowerCase().includes(search) ||
      emp.designation.toLowerCase().includes(search);
    const matchDept = !dept || emp.department === dept;
    const matchStatus = !status || emp.status === status;
    return matchSearch && matchDept && matchStatus;
  });

  renderTable(filtered);
}

// Modal
function openModal() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Add New Employee';
  document.getElementById('submitBtn').textContent = 'Save Employee';
  document.getElementById('employeeForm').reset();
  document.getElementById('modalOverlay').classList.add('active');
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modalOverlay')) return;
  document.getElementById('modalOverlay').classList.remove('active');
  editingId = null;
}

// Edit employee
async function editEmployee(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    const data = await res.json();
    const emp = data.data;

    editingId = id;
    document.getElementById('modalTitle').textContent = 'Edit Employee';
    document.getElementById('submitBtn').textContent = 'Update Employee';
    document.getElementById('firstName').value = emp.firstName;
    document.getElementById('lastName').value = emp.lastName;
    document.getElementById('email').value = emp.email;
    document.getElementById('phone').value = emp.phone;
    document.getElementById('department').value = emp.department;
    document.getElementById('designation').value = emp.designation;
    document.getElementById('salary').value = emp.salary;
    document.getElementById('joiningDate').value = emp.joiningDate?.split('T')[0];
    document.getElementById('status').value = emp.status;
    document.getElementById('modalOverlay').classList.add('active');
  } catch (err) {
    alert('Failed to fetch employee details');
  }
}

// Submit form
async function submitForm(e) {
  e.preventDefault();
  const payload = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    department: document.getElementById('department').value,
    designation: document.getElementById('designation').value,
    salary: document.getElementById('salary').value,
    joiningDate: document.getElementById('joiningDate').value,
    status: document.getElementById('status').value,
  };

  try {
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById('modalOverlay').classList.remove('active');
      fetchEmployees();
    } else {
      alert('Error: ' + data.message);
    }
  } catch (err) {
    alert('Server error. Please try again.');
  }
}

// Delete employee
async function deleteEmployee(id) {
  if (!confirm('Are you sure you want to delete this employee?')) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) fetchEmployees();
    else alert('Error: ' + data.message);
  } catch (err) {
    alert('Server error. Please try again.');
  }
}

// Init
fetchEmployees();