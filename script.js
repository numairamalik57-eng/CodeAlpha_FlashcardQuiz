let cards = [
  { q: "What is a closure in JavaScript?", a: "A function that remembers the variables from the scope it was created in, even after that scope has closed." },
  { q: "What does CSS stand for?", a: "Cascading Style Sheets." },
  { q: "What is the time complexity of binary search?", a: "O(log n)." }
];

let current = 0;
let flipped = false;
let editingIndex = null;

const cardStage = document.getElementById('cardStage');
const controls = document.getElementById('controls');
const counter = document.getElementById('counter');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const showBtn = document.getElementById('showBtn');
const manager = document.getElementById('manager');
const toggleManager = document.getElementById('toggleManager');
const cardList = document.getElementById('cardList');
const qInput = document.getElementById('qInput');
const aInput = document.getElementById('aInput');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const formLabel = document.getElementById('formLabel');

function renderStage(){
  if(cards.length === 0){
    cardStage.innerHTML = `
      <div class="empty-state">
        <div>No cards yet. Add your first flashcard to start studying.</div>
        <button class="btn btn-primary" onclick="openManager()">Add a card</button>
      </div>`;
    controls.style.display = 'none';
    counter.textContent = '';
    return;
  }
  controls.style.display = 'flex';
  const c = cards[current];
  cardStage.innerHTML = `
    <div class="card ${flipped ? 'flipped' : ''}" id="flipCard">
      <div class="face">
        <div class="holes"><span></span><span></span><span></span><span></span></div>
        <div class="rule-line"></div>
        <div class="face-label">Question</div>
        <div class="face-text">${escapeHtml(c.q)}</div>
        <div class="hint">Tap card or press Show answer</div>
      </div>
      <div class="face face-back">
        <div class="holes"><span></span><span></span><span></span><span></span></div>
        <div class="rule-line"></div>
        <div class="face-label">Answer</div>
        <div class="face-text">${escapeHtml(c.a)}</div>
        <div class="hint">Tap card to flip back</div>
      </div>
    </div>`;
  document.getElementById('flipCard').addEventListener('click', flipCard);
  counter.textContent = `Card ${current + 1} of ${cards.length}`;
  prevBtn.disabled = cards.length <= 1;
  nextBtn.disabled = cards.length <= 1;
  showBtn.textContent = flipped ? 'Show question' : 'Show answer';
}

function flipCard(){
  flipped = !flipped;
  renderStage();
}

function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

prevBtn.addEventListener('click', () => {
  if(cards.length === 0) return;
  current = (current - 1 + cards.length) % cards.length;
  flipped = false;
  renderStage();
});
nextBtn.addEventListener('click', () => {
  if(cards.length === 0) return;
  current = (current + 1) % cards.length;
  flipped = false;
  renderStage();
});
showBtn.addEventListener('click', flipCard);

function openManager(){
  manager.style.display = 'block';
  renderList();
}
toggleManager.addEventListener('click', () => {
  const isOpen = manager.style.display === 'block';
  manager.style.display = isOpen ? 'none' : 'block';
  toggleManager.textContent = isOpen ? 'Manage cards' : 'Hide manager';
  if(!isOpen) renderList();
});

function renderList(){
  if(cards.length === 0){
    cardList.innerHTML = `<div style="font-size:13px;color:var(--ink-soft);padding:8px 2px;">No cards yet.</div>`;
    return;
  }
  cardList.innerHTML = cards.map((c, i) => `
    <div class="list-item ${editingIndex === i ? 'editing' : ''}">
      <div class="li-content">
        <div class="li-q">${escapeHtml(c.q)}</div>
        <div class="li-a">${escapeHtml(c.a)}</div>
      </div>
      <div class="li-actions">
        <button class="icon-btn" title="Edit" onclick="startEdit(${i})">&#9998;</button>
        <button class="icon-btn danger" title="Delete" onclick="deleteCard(${i})">&#10005;</button>
      </div>
    </div>
  `).join('');
}

saveBtn.addEventListener('click', () => {
  const q = qInput.value.trim();
  const a = aInput.value.trim();
  if(!q || !a){
    alert('Please fill in both the question and the answer.');
    return;
  }
  if(editingIndex !== null){
    cards[editingIndex] = { q, a };
    editingIndex = null;
    formLabel.textContent = 'Add a new card';
    saveBtn.textContent = 'Add card';
    cancelBtn.style.display = 'none';
  } else {
    cards.push({ q, a });
    if(cards.length === 1){ current = 0; }
  }
  qInput.value = '';
  aInput.value = '';
  renderList();
  renderStage();
});

cancelBtn.addEventListener('click', resetForm);

function resetForm(){
  editingIndex = null;
  qInput.value = '';
  aInput.value = '';
  formLabel.textContent = 'Add a new card';
  saveBtn.textContent = 'Add card';
  cancelBtn.style.display = 'none';
  renderList();
}

function startEdit(i){
  editingIndex = i;
  qInput.value = cards[i].q;
  aInput.value = cards[i].a;
  formLabel.textContent = 'Edit card';
  saveBtn.textContent = 'Save changes';
  cancelBtn.style.display = 'inline-block';
  renderList();
  qInput.focus();
}

function deleteCard(i){
  if(!confirm('Delete this card?')) return;
  cards.splice(i, 1);
  if(editingIndex === i) resetForm();
  if(current >= cards.length) current = Math.max(0, cards.length - 1);
  flipped = false;
  renderList();
  renderStage();
}

renderStage();