const backendUrlInput = document.getElementById("backendUrl");
const cardsContainer = document.getElementById("cards");
const dailyTableBody = document.querySelector("#dailyTable tbody");
const chatBox = document.getElementById("chatBox");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

function formatCurrency(value) {
  return "₹" + value.toLocaleString("en-IN");
}

function appendChat(role, text) {
  const div = document.createElement("div");
  div.className = "chat-message " + role;
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = role === "user" ? "You" : "AI Assistant";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  div.appendChild(meta);
  div.appendChild(bubble);
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function loadAnalytics() {
  const base = backendUrlInput.value.replace(/\/$/, "");

  try {
    const [summaryRes, dailyRes] = await Promise.all([
      fetch(base + "/analytics/summary"),
      fetch(base + "/analytics/daily"),
    ]);

    const summary = await summaryRes.json();
    const daily = await dailyRes.json();

    cardsContainer.innerHTML = "";

    const cards = [
      {
        label: "Total Revenue",
        value: formatCurrency(summary.total_revenue || 0),
        sub: "All time",
      },
      {
        label: "Total Orders",
        value: (summary.total_orders || 0).toLocaleString("en-IN"),
        sub: "All time",
      },
      {
        label: "Active Users",
        value: (summary.active_users || 0).toLocaleString("en-IN"),
        sub: "Current",
      },
      {
        label: "Conversion Rate",
        value: (summary.conversion_rate || 0) + " %",
        sub: "Overall",
      },
    ];

    cards.forEach((c) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div class="card-title">${c.label}</div>
        <div class="card-value">${c.value}</div>
        <div class="card-sub">${c.sub}</div>
      `;
      cardsContainer.appendChild(card);
    });

    dailyTableBody.innerHTML = "";
    daily.forEach((row) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${row.date}</td>
        <td>${formatCurrency(row.revenue)}</td>
        <td>${row.orders}</td>
        <td>${row.active_users}</td>
      `;
      dailyTableBody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
  }
}

backendUrlInput.addEventListener("change", loadAnalytics);

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";
  appendChat("user", text);
  appendChat("bot", "Thinking...");

  const base = backendUrlInput.value.replace(/\/$/, "");

  try {
    const res = await fetch(base + "/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: text }),
    });
    const data = await res.json();

    const msgs = chatBox.querySelectorAll(".chat-message.bot");
    msgs[msgs.length - 1].remove();

    appendChat("bot", data.answer);
  } catch (err) {
    console.error(err);
    appendChat("bot", "Error calling backend. Check console.");
  }
});

loadAnalytics();
