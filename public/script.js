// Dark mode toggle
function toggleDarkMode() {
    document.body.classList.toggle('dark');
    let btn = document.getElementById('darkModeToggle');
    // btn.textContent = document.body.classList.contains('dark') ? "☀️ Light Mode" : "🌙 Dark Mode"; // Icon only now
}

// Icon mapping
const icons = {
    "Phone": "📱",
    "Laptop": "💻",
    "Smartwatch": "⌚",
    "Tablet": "📟",
    "Accessory": "🎧",
    "Other": "🔧"
};

// Gadget functions
async function add() {
    let name = document.getElementById("name").value.trim();
    let category = document.getElementById("category").value;

    if (name === "") {
        alert("Please enter a gadget name!");
        return;
    }

    await fetch('/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, category, time: Date.now() })
    });

    document.getElementById("name").value = "";
    loadList();
}

async function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this gadget?")) return;
    await fetch(`/delete?id=${id}`, { method: 'DELETE' });
    loadList();
}

async function editItem(id) {
    let newName = prompt("Enter new name:");
    if (!newName) return;

    await fetch(`/edit?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName })
    });

    loadList();
}

async function loadList() {
    try {
        let r = await fetch('/list');
        let data = await r.json();

        let search = document.getElementById("search").value.toLowerCase();
        let sortType = document.getElementById("sort").value;

        // filter
        data = data.filter(g => g.name.toLowerCase().includes(search));

        // sorting
        if (sortType === "az") data.sort((a, b) => a.name.localeCompare(b.name));
        if (sortType === "za") data.sort((a, b) => b.name.localeCompare(a.name));
        if (sortType === "new") data.sort((a, b) => b.time - a.time);
        if (sortType === "old") data.sort((a, b) => a.time - b.time);

        let list = document.getElementById("list");
        list.innerHTML = "";

        if (data.length === 0) {
            list.innerHTML = '<div class="empty-state">No gadgets found. Add one above!</div>';
            return;
        }

        data.forEach((g, i) => {
            let card = document.createElement("div");
            card.className = "gadget-card";

            let iconChar = icons[g.category] || "📦";

            card.innerHTML = `
                <div class="gadget-info">
                    <div class="gadget-icon">${iconChar}</div>
                    <div class="gadget-details">
                        <h3>${g.name}</h3>
                        <span class="category-badge">${g.category}</span>
                    </div>
                </div>
                <div class="gadget-actions">
                    <button class="action-btn edit-btn" onclick="editItem(${i})" title="Edit" aria-label="Edit">
                        <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Edit
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteItem(${i})" title="Delete" aria-label="Delete">
                        <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                        Delete
                    </button>
                </div>
            `;
            list.appendChild(card);
        });
    } catch (e) {
        console.error("Error loading list:", e);
    }
}

// Initial load
document.addEventListener('DOMContentLoaded', loadList);
