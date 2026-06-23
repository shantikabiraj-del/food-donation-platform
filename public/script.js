// 1. User Registration
async function register() {
    const username = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPass').value;
    const role = document.getElementById('regRole').value;

    if (!username || !email || !password || !role) {
        return alert("Please fill all fields");
    }

    const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, role })
    });

    const data = await res.json();

    if (res.ok) {
        alert("Registration Successful! Please login.");
        window.location.href = `login-${role}.html`;
    } else {
        alert(data.error || "Registration failed");
    }
}

// 2. User Login
async function login(role) {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
        return alert("Please enter credentials");
    }

    const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
    });

    const data = await res.json();

    if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data));
        window.location.href = 'dashboard.html';
    } else {
        alert(data.error || "Login Failed");
    }
}

// 3. Dashboard Initialization
function initDashboard() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('welcomeText').innerText =
        `Welcome, ${user.username} (${user.role.toUpperCase()})`;

    if (user.role === 'donor') {
        document.getElementById('donorSection').classList.remove('hidden');
    }

    loadDonations();
}

// 4. Post New Donation
async function postDonation() {
    const data = {
        food_item: document.getElementById('foodItem').value,
        quantity: document.getElementById('qty').value,
        food_type: document.getElementById('foodType').value,
        expiry_date: document.getElementById('expiry').value,
        contact: document.getElementById('contact').value,
        pickup_time: document.getElementById('pickupTime').value,
        address: document.getElementById('addr').value
    };

    if (
        !data.food_item ||
        !data.quantity ||
        !data.food_type ||
        !data.expiry_date ||
        !data.contact ||
        !data.pickup_time ||
        !data.address
    ) {
        return alert("Please fill all donation details");
    }

    const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    const result = await res.json();

    if (res.ok) {
        alert("Food Donation Posted Successfully!");
        loadDonations();

        document.getElementById('foodItem').value = "";
        document.getElementById('qty').value = "";
        document.getElementById('foodType').value = "";
        document.getElementById('expiry').value = "";
        document.getElementById('contact').value = "";
        document.getElementById('pickupTime').value = "";
        document.getElementById('addr').value = "";
    } else {
        alert(result.error || "Donation failed");
    }
}

// 5. Load Donations
async function loadDonations() {
    const res = await fetch('/api/donations');
    const items = await res.json();

    const user = JSON.parse(localStorage.getItem('user'));
    const listDiv = document.getElementById('donationList');

    const searchValue = document.getElementById('searchFood')?.value.toLowerCase() || "";
    const statusValue = document.getElementById('statusFilter')?.value || "";

    let filteredItems = items.filter(i => {
        const foodMatch =
            i.food_item.toLowerCase().includes(searchValue) ||
            i.address.toLowerCase().includes(searchValue);

        const statusMatch = statusValue === "" || i.status === statusValue;

        return foodMatch && statusMatch;
    });

    document.getElementById('totalDonations').innerText = items.length;
    document.getElementById('availableDonations').innerText =
        items.filter(i => i.status === 'Available').length;
    document.getElementById('claimedDonations').innerText =
        items.filter(i => i.status === 'Claimed').length;

    if (filteredItems.length === 0) {
        listDiv.innerHTML = `<p>No donations found</p>`;
        return;
    }

    listDiv.innerHTML = filteredItems.map(i => `
        <div class="card">
            <h4>${i.food_item} (${i.quantity})</h4>

            <p><strong>Donor:</strong> ${i.donor_name}</p>
            <p><strong>Food Type:</strong> ${i.food_type || 'Not added'}</p>
            <p><strong>Expiry:</strong> ${new Date(i.expiry_date).toLocaleDateString()}</p>
            <p><strong>Pickup Time:</strong> ${i.pickup_time || 'Not added'}</p>
            <p><strong>Contact:</strong> ${i.contact || 'Not added'}</p>
            <p><strong>Location:</strong> ${i.address}</p>

            <p>
                <strong>Status:</strong>
                <span style="color: ${i.status === 'Available' ? 'green' : 'red'}">
                    ${i.status}
                </span>
            </p>

            ${
                (user.role === 'ngo' && i.status === 'Available')
                    ? `<button onclick="claim(${i.id})">Claim for NGO</button>`
                    : ''
            }

            ${
                (user.role === 'volunteer' && i.status === 'Claimed')
                    ? `<button style="background:#3498db;" onclick="alert('Pickup scheduled!')">Help Deliver</button>`
                    : ''
            }

            ${
                (user.role === 'admin')
                    ? `<button style="background:#dc2626;" onclick="deleteDonation(${i.id})">Delete</button>`
                    : ''
            }
        </div>
    `).join('');
}

// 6. Claim Donation
async function claim(id) {
    if (!confirm("Claim this food for your NGO?")) return;

    const res = await fetch(`/api/donations/claim/${id}`, {
        method: 'PATCH'
    });

    if (res.ok) {
        alert("Item Claimed! You can now arrange for pickup.");
        loadDonations();
    }
}

// 7. Delete Donation - Admin
async function deleteDonation(id) {
    if (!confirm("Delete this donation?")) return;

    const res = await fetch(`/api/donations/${id}`, {
        method: 'DELETE'
    });

    if (res.ok) {
        alert("Donation deleted");
        loadDonations();
    } else {
        alert("Delete failed");
    }
}