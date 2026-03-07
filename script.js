/* ========================================
   Prize Spin Wheel - JavaScript
   ======================================== */

const DEFAULT_PRIZES = [
    { id: 1, name: 'Civil services', color: '#FF6B6B' },
    { id: 2, name: 'Automobile engineering', color: '#4ECDC4' },
    { id: 3, name: 'Software Engineer', color: '#45B7D1' },
    { id: 4, name: 'Collector', color: '#96CEB4' },
    { id: 5, name: 'Politician', color: '#FFEAA7' },
    { id: 6, name: 'Police', color: '#DDA0DD' },
    { id: 7, name: 'Teacher', color: '#98D8C8' },
    { id: 8, name: 'Fashion designer', color: '#F7DC6F' },
    { id: 9, name: 'Contractor', color: '#BB8FCE' },
    { id: 10, name: 'Photographer', color: '#85C1E9' },
    { id: 11, name: 'Business', color: '#F8B500' },
    { id: 12, name: 'Loco pilot', color: '#00FFFF' },
    { id: 13, name: 'Any govt job', color: '#FF69B4' },
    { id: 14, name: 'House wife', color: '#32CD32' },
    { id: 15, name: 'Modeling', color: '#FF4500' },
    { id: 16, name: 'Driver', color: '#9370DB' },
    { id: 17, name: 'Transport officer', color: '#20B2AA' },
    { id: 18, name: 'Chartered accountant', color: '#FF6347' },
    { id: 19, name: 'Civil engineering', color: '#7B68EE' },
    { id: 20, name: 'Influencer', color: '#FFD700' }
];

const STORAGE_KEY = 'prizeWheelConfig';
let prizes = [];
let isSpinning = false;
let currentRotation = 0;
let confettiActive = false;

// ========================================
// Audio
// ========================================

let audioContext = null;
function initAudio() {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    return audioContext;
}
function playTickSound() {
    try {
        const ctx = initAudio(), osc = ctx.createOscillator(), g = ctx.createGain();
        osc.connect(g); g.connect(ctx.destination);
        osc.frequency.value = 800 + Math.random() * 400; osc.type = 'sine';
        g.gain.setValueAtTime(0.1, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.05);
    } catch(e) {}
}
function playWinSound() {
    try {
        const ctx = initAudio();
        [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.connect(g); g.connect(ctx.destination);
            osc.frequency.value = f; osc.type = 'sine';
            const t = ctx.currentTime + i * 0.1;
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2, t + 0.05);
            g.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
            osc.start(t); osc.stop(t + 0.4);
        });
    } catch(e) {}
}

// ========================================
// Storage
// ========================================
function savePrizes() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prizes)); } catch(e) {} }
function loadPrizes() { localStorage.removeItem(STORAGE_KEY); prizes = [...DEFAULT_PRIZES]; savePrizes(); }

// ========================================
// Wheel Drawing
// ========================================
const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');

function drawWheel(rotation = 0) {
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const radius = Math.min(cx, cy) - 20;
    const seg = (2 * Math.PI) / prizes.length;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rotation);
    prizes.forEach((prize, i) => {
        const sa = i * seg, ea = sa + seg;
        ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,radius,sa,ea); ctx.closePath();
        const g = ctx.createRadialGradient(0,0,0,0,0,radius);
        g.addColorStop(0, shadeColor(prize.color, 20)); g.addColorStop(1, prize.color);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); ctx.rotate(sa + seg/2); ctx.textAlign = 'right';
        ctx.fillStyle = getContrastColor(prize.color);
        ctx.font = `bold ${getFontSize()}px Outfit`;
        ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 4; ctx.shadowOffsetX = 1; ctx.shadowOffsetY = 1;
        const text = prizes.length > 8 ? (prize.name.length > 10 ? prize.name.substring(0,8)+'...' : prize.name) : prize.name;
        ctx.fillText(text, radius - 30, 5); ctx.restore();
    });
    ctx.restore();
    const hr = 60, hg = ctx.createRadialGradient(cx,cy,0,cx,cy,hr);
    hg.addColorStop(0,'#4a4a6a'); hg.addColorStop(0.5,'#2a2a4a'); hg.addColorStop(1,'#1a1a3a');
    ctx.beginPath(); ctx.arc(cx,cy,hr,0,Math.PI*2); ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx,cy,hr-15,0,Math.PI*2); ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 2; ctx.stroke();
}
function getFontSize() { if(prizes.length<=4)return 24; if(prizes.length<=6)return 20; if(prizes.length<=8)return 16; return 14; }
function shadeColor(color, p) { const n=parseInt(color.replace('#',''),16),a=Math.round(2.55*p),R=(n>>16)+a,G=(n>>8&0xFF)+a,B=(n&0xFF)+a; return '#'+(0x1000000+(R<255?R<1?0:R:255)*0x10000+(G<255?G<1?0:G:255)*0x100+(B<255?B<1?0:B:255)).toString(16).slice(1); }
function getContrastColor(hex) { const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16); return (0.299*r+0.587*g+0.114*b)/255>0.5?'#1a1a2e':'#ffffff'; }

// ========================================
// Spin
// ========================================
let winningPrizeIndex = -1;

function getWinningPrize() {
    if (winningPrizeIndex >= 0 && winningPrizeIndex < prizes.length) return winningPrizeIndex;
    return Math.floor(Math.random() * prizes.length);
}

function spinWheel() {
    if (isSpinning) return;
    initAudio(); isSpinning = true;
    document.getElementById('spinBtn').disabled = true;
    document.getElementById('statusMessage').textContent = 'Spinning... 🎰';

    // Reset winning prize index to get a fresh random prize each spin
    winningPrizeIndex = -1;
    
    const winIndex = getWinningPrize();
    const segDeg = 360 / prizes.length;
    const fullRots = 5 + Math.floor(Math.random() * 3);
    const target = fullRots * 360 + 270 - (winIndex * segDeg + segDeg / 2);
    const finalTarget = target + (Math.random() - 0.5) * segDeg * 0.8;
    // Start from 0 each time to ensure consistent fast spin
    const startRot = 0;
    const totalRot = finalTarget - startRot;
    const duration = 6000, startTime = performance.now();
    let lastTick = startRot;

    function animate(now) {
        const elapsed = now - startTime, progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 4);
        currentRotation = startRot + totalRot * ease;
        drawWheel((currentRotation * Math.PI) / 180);
        const cur  = Math.floor(((currentRotation % 360 + 360) % 360 / 360) * prizes.length);
        const last = Math.floor(((lastTick % 360 + 360) % 360 / 360) * prizes.length);
        if (cur !== last && progress < 0.9) playTickSound();
        lastTick = currentRotation;
        if (progress < 1) { requestAnimationFrame(animate); return; }
        const fa = (currentRotation % 360 + 360) % 360;
        const winner = Math.floor(((270 - fa + 360) % 360) / segDeg) % prizes.length;
        // Save the final rotation for the next spin
        currentRotation = currentRotation % 360;
        isSpinning = false;
        document.getElementById('spinBtn').disabled = false;
        showWinner(winner);
    }
    requestAnimationFrame(animate);
}

function showWinner(i) {
    const prize = prizes[i];
    document.getElementById('statusMessage').textContent = `You won: ${prize.name}! 🎉`;
    document.getElementById('winnerPrizeText').textContent = prize.name;
    document.getElementById('winnerPrizeText').style.color = prize.color;
    document.getElementById('winnerModal').classList.add('active');
    playWinSound(); startConfetti();
}

// ========================================
// Confetti
// ========================================
const confettiCanvas = document.getElementById('confettiCanvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiParticles = [], confettiAnimId = null;

function resizeConfettiCanvas() { confettiCanvas.width = window.innerWidth; confettiCanvas.height = window.innerHeight; }
function createConfetti() {
    const cols = ['#FF6B6B','#4ECDC4','#45B7D1','#96CEB4','#FFEAA7','#DDA0DD','#FFD700','#00d9ff'];
    const shapes = ['circle','square','triangle'];
    return { x: Math.random()*confettiCanvas.width, y:-20, size:Math.random()*10+5, color:cols[Math.floor(Math.random()*cols.length)], shape:shapes[Math.floor(Math.random()*shapes.length)], speed:Math.random()*3+2, angle:Math.random()*360, opacity:1 };
}
function updateConfetti() {
    confettiCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
    confettiParticles.forEach((p,i) => {
        p.y+=p.speed; p.x+=Math.sin(p.angle*Math.PI/180)*2; p.angle+=2;
        if(p.y>confettiCanvas.height-100) p.opacity-=0.02;
        if(p.opacity<=0||p.y>confettiCanvas.height){confettiParticles.splice(i,1);return;}
        confettiCtx.save(); confettiCtx.globalAlpha=p.opacity; confettiCtx.translate(p.x,p.y); confettiCtx.rotate(p.angle*Math.PI/180); confettiCtx.fillStyle=p.color;
        if(p.shape==='circle'){confettiCtx.beginPath();confettiCtx.arc(0,0,p.size/2,0,Math.PI*2);confettiCtx.fill();}
        else if(p.shape==='square') confettiCtx.fillRect(-p.size/2,-p.size/2,p.size,p.size);
        else{confettiCtx.beginPath();confettiCtx.moveTo(0,-p.size/2);confettiCtx.lineTo(p.size/2,p.size/2);confettiCtx.lineTo(-p.size/2,p.size/2);confettiCtx.closePath();confettiCtx.fill();}
        confettiCtx.restore();
    });
    if(confettiParticles.length<150&&confettiActive) for(let i=0;i<5;i++) confettiParticles.push(createConfetti());
    if(confettiParticles.length>0||confettiActive) confettiAnimId = requestAnimationFrame(updateConfetti);
}
function startConfetti() {
    confettiActive=true; resizeConfettiCanvas(); confettiParticles=[];
    for(let i=0;i<100;i++){const p=createConfetti();p.y=Math.random()*confettiCanvas.height;p.x=Math.random()*confettiCanvas.width;confettiParticles.push(p);}
    updateConfetti();
    setTimeout(()=>{confettiActive=false;setTimeout(()=>{if(confettiAnimId){cancelAnimationFrame(confettiAnimId);confettiAnimId=null;}confettiCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);},3000);},5000);
}

// ========================================
// Edit Modal
// ========================================
function openEditModal() { renderPrizesList(); document.getElementById('editModal').classList.add('active'); }
function closeEditModal() { document.getElementById('editModal').classList.remove('active'); }
function renderPrizesList() {
    const list = document.getElementById('prizesList');
    if (!prizes.length) { list.innerHTML=`<div class="prizes-empty"><p>No prizes yet. Add at least 2!</p></div>`; return; }
    list.innerHTML = prizes.map((p,i) => `<div class="prize-item" data-id="${p.id}"><input type="color" class="prize-color" value="${p.color}" data-index="${i}"><input type="text" class="prize-name" value="${p.name}" data-index="${i}" maxlength="30"><div class="prize-actions"><button class="move-up-btn" data-index="${i}" ${i===0?'disabled':''}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"></polyline></svg></button><button class="move-down-btn" data-index="${i}" ${i===prizes.length-1?'disabled':''}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg></button><button class="delete-btn" data-index="${i}" ${prizes.length<=2?'disabled':''}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button></div></div>`).join('');
    list.querySelectorAll('.prize-color').forEach(el=>el.addEventListener('change',e=>{prizes[+e.target.dataset.index].color=e.target.value;}));
    list.querySelectorAll('.prize-name').forEach(el=>el.addEventListener('change',e=>{prizes[+e.target.dataset.index].name=e.target.value.trim()||`Prize ${+e.target.dataset.index+1}`;}));
    list.querySelectorAll('.move-up-btn').forEach(el=>el.addEventListener('click',e=>{const i=+e.currentTarget.dataset.index;if(i>0){[prizes[i-1],prizes[i]]=[prizes[i],prizes[i-1]];renderPrizesList();}}));
    list.querySelectorAll('.move-down-btn').forEach(el=>el.addEventListener('click',e=>{const i=+e.currentTarget.dataset.index;if(i<prizes.length-1){[prizes[i],prizes[i+1]]=[prizes[i+1],prizes[i]];renderPrizesList();}}));
    list.querySelectorAll('.delete-btn').forEach(el=>el.addEventListener('click',e=>{const i=+e.currentTarget.dataset.index;if(prizes.length>2){prizes.splice(i,1);renderPrizesList();}}));
}
function addNewPrize() {
    const inp=document.getElementById('newPrizeInput'),col=document.getElementById('newPrizeColor');
    const name=inp.value.trim(); if(!name){inp.focus();return;}
    if(prizes.length>=20){alert('Max 20 prizes!');return;}
    prizes.push({id:Date.now(),name,color:col.value}); inp.value='';
    const rc=['#FF6B6B','#4ECDC4','#45B7D1','#96CEB4','#FFEAA7','#DDA0DD','#98D8C8','#F7DC6F'];
    col.value=rc[Math.floor(Math.random()*rc.length)]; renderPrizesList();
}
function savePrizesChanges() {
    prizes=prizes.filter(p=>p.name.trim().length>0);
    if(prizes.length<2){alert('Add at least 2 prizes!');return;}
    savePrizes(); drawWheel((currentRotation*Math.PI)/180); closeEditModal();
    document.getElementById('statusMessage').textContent=`Wheel updated! ${prizes.length} prizes ready.`;
}

// ========================================
// Init
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    loadPrizes(); drawWheel(0);
    window.addEventListener('resize', resizeConfettiCanvas);
    document.getElementById('spinBtn').addEventListener('click', spinWheel);
    document.getElementById('editBtn').addEventListener('click', openEditModal);
    document.getElementById('closeEditBtn').addEventListener('click', closeEditModal);
    document.getElementById('cancelEditBtn').addEventListener('click', closeEditModal);
    document.getElementById('addPrizeBtn').addEventListener('click', addNewPrize);
    document.getElementById('newPrizeInput').addEventListener('keypress', e => { if(e.key==='Enter') addNewPrize(); });
    document.getElementById('saveEditBtn').addEventListener('click', savePrizesChanges);
    document.getElementById('spinAgainBtn').onclick = () => {
        document.getElementById('winnerModal').classList.remove('active');
    };
    document.querySelectorAll('.modal-overlay').forEach(o => o.addEventListener('click', () => o.parentElement.classList.remove('active')));
    document.addEventListener('keydown', e => { if(e.key==='Escape') document.querySelectorAll('.modal.active').forEach(m=>m.classList.remove('active')); });
});

window.prizeWheel = { getPrizes:()=>prizes, setWinningPrize:i=>{winningPrizeIndex=i;}, spin:spinWheel, reload:()=>{loadPrizes();drawWheel(0);} };
