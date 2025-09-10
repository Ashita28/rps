window.addEventListener('DOMContentLoaded', () => {

  if (!document.getElementById('winnerCss')) {
    const style = document.createElement('style');
    style.id = 'winnerCss';
    style.textContent = `
      .resContainer .badgeWrap {
        position: relative;
        border-radius: 50%;
        overflow: visible;
        z-index: 0;
      }

      :root { --pulse-rgb: 46,154,37; }

      @keyframes rpsWinnerPulse {
        0% {
          box-shadow:
            0 0 0 0   rgba(var(--pulse-rgb), 0.45),
            0 0 0 24px rgba(var(--pulse-rgb), 0.25),
            0 0 0 48px rgba(var(--pulse-rgb), 0.15);
        }
        60% {
          box-shadow:
            0 0 0 24px rgba(var(--pulse-rgb), 0.00),
            0 0 0 48px rgba(var(--pulse-rgb), 0.20),
            0 0 0 72px rgba(var(--pulse-rgb), 0.10);
        }
        100% {
          box-shadow:
            0 0 0 36px rgba(var(--pulse-rgb), 0.00),
            0 0 0 72px rgba(var(--pulse-rgb), 0.00),
            0 0 0 100px rgba(var(--pulse-rgb), 0.00);
        }
      }
      .winner-effect { animation: rpsWinnerPulse 2s ease-out infinite; }

      .hidden { display: none !important; }
    `;
    document.head.appendChild(style);
  }

  const choicesContainer = document.querySelector('.choicesContainer');
  const triangle        = document.querySelector('.triangle');
  const rulesSection    = document.querySelector('.rulesBtn');
  const rulesPanel      = document.querySelector('.ruleDetails');
  const rulesClose      = document.querySelector('.ruleDetails .close');

  if (rulesPanel) rulesPanel.style.display = 'none';

  function findRulesBtn(section) {
    if (!section) return null;
    let btn = section.querySelector('.rulesToggleBtn');
    if (btn) return btn;
    const candidates = section.querySelectorAll('button');
    for (const b of candidates) {
      if (/^\s*rules\s*$/i.test(b.textContent)) return b;
    }
    return null;
  }

  let btnRow = rulesSection && rulesSection.querySelector('.btnRow');
  if (rulesSection && !btnRow) {
    btnRow = document.createElement('div');
    btnRow.className = 'btnRow';
    rulesSection.appendChild(btnRow);
  }

  let rulesBtn = findRulesBtn(rulesSection);
  if (!rulesBtn) {
    rulesBtn = document.createElement('button');
    rulesBtn.type = 'button';
    rulesBtn.textContent = 'RULES';
  }
  rulesBtn.classList.add('rulesToggleBtn');

  let nextBtn = rulesSection && rulesSection.querySelector('.nextBtn');
  if (!nextBtn) {
    nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'nextBtn hidden';
    nextBtn.textContent = 'NEXT';
  }

  if (btnRow) {
    btnRow.appendChild(rulesBtn);
    btnRow.appendChild(nextBtn);
  }

  const scoreBoxes = document.querySelectorAll('.scoreBox');
  const computerScoreEl =
    document.getElementById('computerScore') ||
    (scoreBoxes[0] && scoreBoxes[0].querySelector(':scope > p'));
  const playerScoreEl =
    document.getElementById('playerScore') ||
    (scoreBoxes[1] && scoreBoxes[1].querySelector(':scope > p'));

  let resContainer = document.querySelector('.resContainer');
  if (!resContainer) {
    resContainer = document.createElement('section');
    resContainer.className = 'resContainer';
    resContainer.style.display = 'none';
    resContainer.style.marginTop = '3rem';
    resContainer.style.width = '100%';
    resContainer.style.background = 'transparent';
    resContainer.style.color = '#fff';
    resContainer.style.textAlign = 'center';

    resContainer.innerHTML = `
      <div style="display:flex; justify-content:center; align-items:flex-start; gap:4rem; flex-wrap:wrap;">
        <div class="youPicked" style="min-width:200px;">
          <p style="font-weight: bold;">YOU PICKED</p>
          <div class="youBadge" style="margin-top: 2rem;"></div>
        </div>
        <div class="roundResult" style="min-width:220px;">
          <div class="tieStyles">
            <h2 class="resultTitle" style="font-size:2rem; margin-bottom:0.5rem;"></h2>
            <p class="resultSub" style="margin-bottom:1.25rem; font-weight: bold; font-size:1.3rem;">AGAINST PC</p>
            <button type="button" class="playAgainBtn" style="
              width: 10rem;
              border: 1.5px solid white; color: #6B6B6B; font-size: small; font-weight: bold;
              padding: 0.6rem 2rem; border-radius: .5rem; cursor: pointer; background-color: white;">
              PLAY AGAIN
            </button>
          </div>
        </div>
        <div class="cpuPicked" style="min-width:200px;">
          <p style="font-weight: bold;">COMPUTER PICKED</p>
          <div class="cpuBadge" style="margin-top: 2rem;"></div>
        </div>
      </div>
    `;

    const mountTarget =
      document.querySelector('.gameContainer') ||
      document.querySelector('main') ||
      document.body;

    mountTarget.appendChild(resContainer);
  }

  const youBadge      = resContainer.querySelector('.youBadge');
  const cpuBadge      = resContainer.querySelector('.cpuBadge');
  const resultTitle   = resContainer.querySelector('.resultTitle');
  const resultSub     = resContainer.querySelector('.resultSub');
  const playAgainBtn  = resContainer.querySelector('.playAgainBtn');
  const tieStyles     = resContainer.querySelector('.tieStyles');
  const roundResult   = resContainer.querySelector('.roundResult');

  const CHOICES = ['rock', 'paper', 'scissors'];

  function getStoredScore(key, fallback = 0) {
    const raw = localStorage.getItem(key);
    const num = Number(raw);
    return Number.isFinite(num) ? num : fallback;
  }

  let playerScore   = getStoredScore('rps_player', 0);
  let computerScore = getStoredScore('rps_computer', 0);

  function syncScoresToUI() {
    if (playerScoreEl)   playerScoreEl.textContent   = String(playerScore);
    if (computerScoreEl) computerScoreEl.textContent = String(computerScore);
  }
  function persistScores() {
    localStorage.setItem('rps_player',   String(playerScore));
    localStorage.setItem('rps_computer', String(computerScore));
  }

  function computerPick() {
    const idx = Math.floor(Math.random() * CHOICES.length);
    return CHOICES[idx];
  }

  function decideResult(player, cpu) {
    if (player === cpu) return 'tie';
    if (
      (player === 'rock'     && cpu === 'scissors') ||
      (player === 'paper'    && cpu === 'rock')     ||
      (player === 'scissors' && cpu === 'paper')
    ) return 'win';
    return 'lose';
  }

  function badgeHTML(choice) {
    const borderColor =
      choice === 'rock'     ? '#0074B6' :
      choice === 'scissors' ? '#BD00FF' : '#FFA943'; 
    const src = `./assets/${choice}.png`;
    return `
      <div class="badgeWrap" style="
        background:#fff; border-radius:50%; padding:1rem; width:7.5rem; height:7.5rem;
        box-shadow: inset 0px 2px 9px 1px rgba(0, 0, 0, 0.3);
        display:flex; align-items:center; justify-content:center; border:1rem solid ${borderColor};
        margin:auto;">
        <img class="badgeImg" src="${src}" alt="${choice}" style="background:#fff; border-radius:1rem; height:3rem;" />
      </div>
    `;
  }

  function clearWinnerEffects() {
    youBadge.querySelectorAll('.badgeWrap.winner-effect').forEach(el => el.classList.remove('winner-effect'));
    cpuBadge.querySelectorAll('.badgeWrap.winner-effect').forEach(el => el.classList.remove('winner-effect'));
  }

  function setNextVisible(visible) {
    if (!nextBtn) return;
    if (visible) nextBtn.classList.remove('hidden');
    else nextBtn.classList.add('hidden');
  }

  function showResultView(playerChoice, cpuChoice, outcome) {
    if (choicesContainer) choicesContainer.style.display = 'none';
    if (triangle) triangle.style.display = 'none';

    youBadge.innerHTML = badgeHTML(playerChoice);
    cpuBadge.innerHTML = badgeHTML(cpuChoice);

    if (resultSub) resultSub.style.display = '';
    if (tieStyles) tieStyles.style.marginTop = '';
    else if (roundResult) roundResult.style.marginTop = '';

    if (outcome === 'win') {
      if (resultTitle) resultTitle.textContent = 'YOU WIN';
      if (resultSub)   resultSub.textContent   = 'AGAINST PC';
      playerScore += 1;
    } else if (outcome === 'lose') {
      if (resultTitle) resultTitle.textContent = 'YOU LOST';
      if (resultSub)   resultSub.textContent   = 'AGAINST PC';
      computerScore += 1;
    } else {
      if (resultTitle) resultTitle.textContent = 'TIE UP';
      if (resultSub)   resultSub.style.display = 'none';
      if (tieStyles)   tieStyles.style.marginTop = '3.5rem';
      else if (roundResult) roundResult.style.marginTop = '5rem';
    }

    if (playAgainBtn) {
      playAgainBtn.textContent = (outcome === 'tie') ? 'REPLAY' : 'PLAY AGAIN';
    }

    clearWinnerEffects();
    const youWrap = youBadge.querySelector('.badgeWrap');
    const cpuWrap = cpuBadge.querySelector('.badgeWrap');

    if (outcome === 'win') {
      if (youWrap) youWrap.classList.add('winner-effect');
    } else if (outcome === 'lose') {
      if (cpuWrap) cpuWrap.classList.add('winner-effect');
    }

    setNextVisible(outcome === 'win');

    persistScores();
    syncScoresToUI();

    resContainer.style.display = 'block';
  }

  function showPickView() {
    resContainer.style.display = 'none';
    if (choicesContainer) choicesContainer.style.display = 'flex';
    if (triangle) triangle.style.display = 'block';
    clearWinnerEffects();
    setNextVisible(false);
    if (rulesPanel) rulesPanel.style.display = 'none';
  }

  function normalizeAlt(alt) {
    if (!alt) return null;
    const s = alt.toLowerCase().trim();
    if (CHOICES.includes(s)) return s;
    if (s === 'scissor') return 'scissors';
    return null;
  }

  document.querySelectorAll('.choicesContainer img').forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => {
      const playerChoice = normalizeAlt(img.alt);
      if (!playerChoice) return;
      const cpuChoice = computerPick();
      const outcome = decideResult(playerChoice, cpuChoice);
      showResultView(playerChoice, cpuChoice, outcome);
    });
  });

  if (rulesBtn && rulesPanel) {
    rulesBtn.addEventListener('click', () => {
      rulesPanel.style.display = rulesPanel.style.display === 'none' ? 'block' : 'none';
    });
  }
  if (rulesClose && rulesPanel) {
    rulesClose.addEventListener('click', () => { rulesPanel.style.display = 'none'; });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      window.location.href = './pages/hurray.html';
    });
  }

  resContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.playAgainBtn');
    if (btn) showPickView();
  });

  syncScoresToUI();
  setNextVisible(false);
});
