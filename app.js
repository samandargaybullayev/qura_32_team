const teams = [
  "Eagles", "Elegant", "Bozorchi City", "AL Bilal",
  "Avlod Dent", "Nurobod", "Legion", "El Classico",
  "DrDilmurod Dental", "Rayxon Cafe", "Ibo Toys", "Usta Tom Markazi",
  "Al Amr Fc", "G’uncha", "Kosonsoy Fc", "Rayxon Savdo",
  "Chin Tech", "FC Umid", "Ravnaq", "Marjon Iplari",
  "Partsez", "FC Yoshlik", "Zarbdor City", "Xoji Ota Mebel",
  "Almashriq", "Mubosher Avto", "Arsenal", "Ali Brend",
  "Al-Nasr", "Abdulloxon Logist", "Neo FC", "Jiket"
];

const groups = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const groupContainer = document.getElementById('groups');
const teamSearch = document.getElementById('teamSearch');
const teamList = document.getElementById('teamList');
const logo = document.getElementById('logo');

// Data resets on refresh
let state = {
  remaining: [...teams],
  groups: Object.fromEntries(groups.map(g => [g, [null, null, null, null]]))
};

let selectedTeam = null;
let autoDownloaded = false;
let isDrawing = false;

function renderTeams(filter = '') {
  teamList.innerHTML = '';
  state.remaining.filter(t => t.toLowerCase().includes(filter.toLowerCase()))
    .forEach(t => {
      const li = document.createElement('li');
      li.textContent = t;
      if (t === selectedTeam) li.classList.add('selected');
      li.addEventListener('click', () => { selectedTeam = t; renderTeams(); });
      teamList.appendChild(li);
    });
}

function renderGroups() {
  if (groupContainer.children.length === 0) {
    for (const g of groups) {
      const div = document.createElement('div'); div.className = 'group';
      
      const headerDiv = document.createElement('div');
      headerDiv.className = 'group-header';
      const title = document.createElement('h3'); title.textContent = `Guruh ${g}`;
      headerDiv.appendChild(title);
      
      const drawBtn = document.createElement('button');
      drawBtn.innerHTML = '<i class="fas fa-dice"></i> Qur\'a';
      drawBtn.className = 'draw-btn';
      drawBtn.id = `draw-btn-${g}`;
      drawBtn.addEventListener('click', () => handleRandomDraw(g));
      headerDiv.appendChild(drawBtn);
      
      div.appendChild(headerDiv);

      const slotsContainer = document.createElement('div');
      slotsContainer.className = 'slots-container';
      state.groups[g].forEach((team, i) => {
        const slot = document.createElement('div');
        slot.className = 'slot';
        slot.id = `slot-${g}-${i}`;
        slot.addEventListener('click', () => handleSlotClick(g, i));
        slotsContainer.appendChild(slot);
      });
      div.appendChild(slotsContainer);
      groupContainer.appendChild(div);
    }
  }

  for (const g of groups) {
    const drawBtn = document.getElementById(`draw-btn-${g}`);
    if (drawBtn) {
      const full = state.groups[g].every(t => t !== null);
      drawBtn.disabled = isDrawing || full || state.remaining.length === 0;
    }
  }

  if (isDrawing) return;

  for (const g of groups) {
    state.groups[g].forEach((team, i) => {
      const slot = document.getElementById(`slot-${g}-${i}`);
      if (slot) {
        slot.textContent = team || '...';
        if (team) slot.classList.add('filled');
        else slot.classList.remove('filled');
      }
    });
  }

  checkAutoDownload();
}

function handleSlotClick(group, index) {
  if (isDrawing) return;
  const current = state.groups[group][index];
  if (current) {
    state.groups[group][index] = null;
    state.remaining.push(current);
    state.remaining.sort();
  } else if (selectedTeam) {
    state.groups[group][index] = selectedTeam;
    state.remaining = state.remaining.filter(t => t !== selectedTeam);
    selectedTeam = null;
  }
  renderTeams(teamSearch.value); renderGroups();
}

function handleRandomDraw(group) {
  if (isDrawing) return;
  const emptyIndex = state.groups[group].indexOf(null);
  if (emptyIndex === -1) return; // Full
  if (state.remaining.length === 0) return; // No teams left

  isDrawing = true;
  renderGroups(); // Update buttons state to disabled

  const randomIndex = Math.floor(Math.random() * state.remaining.length);
  const pickedTeam = state.remaining[randomIndex];
  
  const slot = document.getElementById(`slot-${group}-${emptyIndex}`);
  slot.classList.add('filled');
  
  let ticks = 0;
  const maxTicks = 20;
  let intervalTime = 50;

  function tick() {
    const randomDisplay = teams[Math.floor(Math.random() * teams.length)];
    slot.textContent = randomDisplay;
    
    ticks++;
    if (ticks < maxTicks) {
      intervalTime += Math.floor(ticks * 1.5);
      setTimeout(tick, intervalTime);
    } else {
      state.groups[group][emptyIndex] = pickedTeam;
      state.remaining.splice(randomIndex, 1);
      
      selectedTeam = null; 
      isDrawing = false;
      renderTeams(teamSearch.value);
      renderGroups();
    }
  }
  
  tick();
}

function checkAutoDownload() {
  const allFilled = groups.every(g => state.groups[g].every(team => team !== null));
  if (allFilled && !autoDownloaded) {
    autoDownloaded = true;
    setTimeout(exportExcel, 1000);
  }
}

function exportExcel() {
  let html = "<table border='1'><tr><th>Group</th><th>Teams</th></tr>";
  for (const g of groups) {
    const members = state.groups[g].filter(Boolean).join('<br>');
    html += `<tr><td>${g}</td><td>${members}</td></tr>`;
  }
  html += "</table>";
  const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'qura_natijalari.xls';
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function resetAll() {
  if (isDrawing) return;
  if (confirm("Barchasini tozalash?")) {
    state = { remaining: [...teams], groups: Object.fromEntries(groups.map(g => [g, [null, null, null, null]])) };
    autoDownloaded = false;
    renderTeams(); renderGroups();
  }
}

teamSearch.addEventListener('input', e => renderTeams(e.target.value));
logo.addEventListener('click', resetAll);

renderTeams();
renderGroups();
