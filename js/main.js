/**
 * Wrestling Manager - Scenario Creator v2.0
 * Système interactif avec réactions et fin de match
 */

// ============================================
// ÉTAT GLOBAL DE L'APPLICATION
// ============================================

const AppState = {
    matchType: '1v1',
    redTeamCount: 1,
    blueTeamCount: 1,
    wrestlers: {
        red: [],
        blue: []
    },
    selectedWrestler: null,
    currentAction: null,
    currentTarget: null,
    scenario: [],
    matchOptions: {
        noDQ: false,
        cage: false,
        ladder: false,
        tables: false,
        ironman: false,
        lastMan: false
    },
    matchState: {
        isOver: false,
        winner: null,
        method: null,
        pinCount: 0,
        lastAction: null,
        momentum: {} // Suivi du momentum par catcheur
    }
};

// Templates de catcheurs par défaut
const defaultWrestlers = {
    red: [
        { id: 'r1', name: 'El Titan Rojo', nickname: 'Le Champion', type: 'face', photo: '', finisher: 'Titan Bomb', stats: { strength: 85, speed: 75, technique: 80, charisma: 90 }, health: 100, energy: 100, momentum: 50 },
        { id: 'r2', name: 'Thunder Hawk', nickname: 'L\'Éclair', type: 'face', photo: '', finisher: 'Sky Dive', stats: { strength: 70, speed: 95, technique: 85, charisma: 75 }, health: 100, energy: 100, momentum: 50 },
        { id: 'r3', name: 'Iron Crusher', nickname: 'La Machine', type: 'tweener', photo: '', finisher: 'Iron Slam', stats: { strength: 95, speed: 60, technique: 70, charisma: 65 }, health: 100, energy: 100, momentum: 50 }
    ],
    blue: [
        { id: 'b1', name: 'The Destroyer', nickname: 'L\'Impitoyable', type: 'heel', photo: '', finisher: 'Destruction Driver', stats: { strength: 90, speed: 65, technique: 75, charisma: 85 }, health: 100, energy: 100, momentum: 50 },
        { id: 'b2', name: 'Shadow Master', nickname: 'L\'Ombre', type: 'heel', photo: '', finisher: 'Shadow Lock', stats: { strength: 75, speed: 80, technique: 90, charisma: 70 }, health: 100, energy: 100, momentum: 50 },
        { id: 'b3', name: 'King Venom', nickname: 'Le Venimeux', type: 'heel', photo: '', finisher: 'Venom Strike', stats: { strength: 80, speed: 85, technique: 75, charisma: 80 }, health: 100, energy: 100, momentum: 50 }
    ]
};

// Textes d'actions
const actionTexts = {
    'punch': 'envoie un coup de poing à',
    'kick': 'donne un coup de pied à',
    'chop': 'assène un chop à',
    'elbow': 'frappe avec le coude',
    'knee': 'place un coup de genou à',
    'headbutt': 'donne un headbutt à',
    'clothesline': 'fauche avec une clothesline',
    'uppercut': 'place un uppercut à',
    'suplex': 'exécute un suplex sur',
    'ddt': 'place un DDT sur',
    'powerbomb': 'réalise un powerbomb sur',
    'slam': 'effectue un body slam sur',
    'backbreaker': 'brise le dos de',
    'piledriver': 'exécute un piledriver sur',
    'neckbreaker': 'place un neckbreaker sur',
    'spinebuster': 'écrase avec un spinebuster',
    'armbar': 'applique un armbar sur',
    'sleeper': 'met un sleeper hold sur',
    'sharpshooter': 'place le sharpshooter sur',
    'figure4': 'applique le figure four sur',
    'crossface': 'met le crossface sur',
    'anklelock': 'verrouille la cheville de',
    'bostonCrab': 'applique le boston crab sur',
    'chokehold': 'étrangle',
    'dropkick': 'réalise un dropkick sur',
    'moonsault': 'exécute un moonsault sur',
    'frog-splash': 'atterrit avec un frog splash sur',
    'elbow-drop': 'place un elbow drop sur',
    'leg-drop': 'fait un leg drop sur',
    'diving-headbutt': 'plonge avec un headbutt sur',
    'crossbody': 'percute avec un crossbody',
    'senton': 'écrase avec un senton',
    'finisher': 'EXÉCUTE SON FINISHER SUR',
    'signature': 'place son signature move sur',
    'pin': 'tente le tombé sur',
    'taunt': 'provoque',
    'pose': 'prend la pose',
    'crowd': 'harangue la foule',
    'celebrate': 'célèbre',
    'irish-whip': 'envoie dans les cordes',
    'corner': 'va dans le coin du ring',
    'top-rope': 'monte sur la 3ème corde',
    'outside': 'sort du ring',
    'run': 'court',
    'chair': 'frappe avec une chaise',
    'table': 'envoie à travers une table',
    'ladder': 'utilise une échelle sur',
    // Promos
    'promo-challenge': 'lance un défi à',
    'promo-insult': 'insulte',
    'promo-threat': 'menace',
    'promo-brag': 'se vante devant',
    'promo-respect': 'montre du respect envers',
    'promo-emotional': 'parle avec émotion à',
    'promo-funny': 'se moque de',
    'promo-heel-turn': 'effectue un HEEL TURN sur',
    'promo-face-turn': 'effectue un FACE TURN vers',
    'promo-catchphrase': 'crie sa catchphrase',
    // Attaques spéciales
    'sneak-attack': 'attaque par surprise',
    'interference': 'interfère dans le match de',
    'betray': 'TRAHIT',
    // Battle Royal
    'elimination': 'tente d\'éliminer par-dessus la 3ème corde'
};

// Templates de promos
const promoTemplates = {
    'promo-challenge': [
        "Tu veux te battre ? Viens ici, je t'attends !",
        "Tu te crois le meilleur ? Prouve-le !",
        "Ce soir, je te défie pour un vrai combat !",
        "Tu as peur de m'affronter ? Je le savais !",
        "Montre-moi ce que tu as dans le ventre !"
    ],
    'promo-insult': [
        "Tu n'es qu'un minable, une honte pour ce sport !",
        "Regarde-toi... pathétique !",
        "Tu ne m'arrives même pas à la cheville !",
        "La seule chose que tu sais faire, c'est perdre !",
        "Tu me fais pitié, vraiment..."
    ],
    'promo-threat': [
        "Je vais te faire regretter d'être monté sur ce ring !",
        "Tu vas souffrir comme jamais tu n'as souffert !",
        "Prépare-toi à l'enfer sur terre !",
        "Après ce que je vais te faire, tu ne marcheras plus jamais !",
        "Tes jours sont comptés..."
    ],
    'promo-brag': [
        "Je suis le meilleur et tout le monde le sait !",
        "Personne ne peut m'arrêter, PERSONNE !",
        "Regardez-moi ! JE suis la perfection incarnée !",
        "Champion hier, champion aujourd'hui, champion demain !",
        "Je suis une légende vivante !"
    ],
    'promo-respect': [
        "Tu es un adversaire de valeur, je te respecte.",
        "Ce combat sera légendaire entre nous.",
        "Je salue ton courage et ta détermination.",
        "Que le meilleur gagne ce soir !",
        "C'est un honneur de combattre contre toi."
    ],
    'promo-emotional': [
        "J'ai tout sacrifié pour être ici ce soir !",
        "Vous êtes ma famille, les fans !",
        "Ce combat... c'est pour vous tous !",
        "J'ai traversé l'enfer pour revenir !",
        "Les larmes aux yeux, mais le cœur vaillant !"
    ],
    'promo-funny': [
        "Tu ressembles à une serpillière usagée !",
        "Oh regardez, il essaie d'être intimidant ! Adorable.",
        "Ta technique de combat ? Comparable à un bébé pingouin.",
        "Je t'aurais bien pris au sérieux, mais... non.",
        "Ton finisher fait moins mal qu'une caresse !"
    ],
    'promo-heel-turn': [
        "ASSEZ ! Je suis fatigué de jouer les gentils !",
        "Vous m'avez tous déçu... C'est fini !",
        "Je n'ai plus besoin de vous, chers fans !",
        "La vérité ? Je vous ai TOUJOURS méprisés !",
        "Adieu l'ancien moi... place au vrai guerrier !"
    ],
    'promo-face-turn': [
        "J'ai ouvert les yeux... Je me suis trompé !",
        "Je choisis le bon côté aujourd'hui !",
        "Fans, pardonnez-moi... Je reviens vers vous !",
        "C'est fini de faire le mal. Nouvelle vie !",
        "Je me battrai désormais pour vous tous !"
    ],
    'promo-catchphrase': [
        "🎤 CATCHPHRASE LÉGENDAIRE !",
        "🎤 Le public reprend en chœur !",
        "🎤 L'arène explose !",
        "🎤 Un moment iconique !",
        "🎤 L'histoire se répète !"
    ]
};

// Descriptions pour les attaques spéciales
const attackDescriptions = {
    'sneak-attack': [
        "sort de nulle part et frappe par derrière !",
        "attaque alors que l'adversaire a le dos tourné !",
        "profite d'un moment d'inattention pour frapper !",
        "surgit des coulisses et attaque sauvagement !"
    ],
    'interference': [
        "descend sur le ring pour interférer !",
        "distrait l'arbitre pendant qu'un coup bas est porté !",
        "entre sur le ring et sème le chaos !",
        "intervient de façon illégale dans le match !"
    ],
    'betray': [
        "RETOURNE SA VESTE ET FRAPPE SON PARTENAIRE !",
        "révèle sa vraie nature et attaque son allié !",
        "TRAHIT de la façon la plus cruelle qui soit !",
        "choque l'arène entière avec cette trahison !"
    ]
};

// Descriptions pour les taunts
const tauntDescriptions = {
    'taunt': [
        "fait signe à son adversaire de venir se battre !",
        "provoque avec un geste moqueur !",
        "nargue son adversaire avec arrogance !",
        "lance un regard plein de défi !"
    ],
    'pose': [
        "prend sa pose signature emblématique !",
        "se met en valeur devant les caméras !",
        "frappe sa pose légendaire !",
        "exhibe ses muscles devant la foule !"
    ],
    'crowd': [
        "demande le soutien du public !",
        "fait lever l'arène entière !",
        "électrise la foule avec son charisme !",
        "fait applaudir les fans à l'unisson !"
    ],
    'celebrate': [
        "célèbre en grand style !",
        "savoure le moment avec jubilation !",
        "danse et célèbre sa victoire !",
        "montre sa joie de façon exubérante !"
    ]
};

// ============================================
// INITIALISATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initMatchTypeSelection();
    initCustomOptions();
    initTeamSetup();
    initMatchOptions();
    initStartMatch();
    initMatchScreen();
    initWrestlerModal();
    initScenarioPanel();
    initActionTabs();
    initInteractiveModals();
    initPromoModals();
    initTauntModals();
    initAttackModals();
});

// ============================================
// CONFIGURATION DU TYPE DE MATCH
// ============================================

function initMatchTypeSelection() {
    document.querySelectorAll('.match-type-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.match-type-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            AppState.matchType = this.dataset.type;
            updateTeamCounts();
            document.getElementById('customOptions').style.display = 
                AppState.matchType === 'custom' ? 'block' : 'none';
        });
    });
}

function updateTeamCounts() {
    const counts = {
        '1v1': { red: 1, blue: 1 },
        '2v2': { red: 2, blue: 2 },
        '3v3': { red: 3, blue: 3 },
        'triple': { red: 1, blue: 2 },
        'fatal4': { red: 2, blue: 2 },
        'royale': { red: 4, blue: 4 },
        'handicap21': { red: 2, blue: 1 },
        'custom': { red: AppState.redTeamCount, blue: AppState.blueTeamCount }
    };
    const config = counts[AppState.matchType] || { red: 1, blue: 1 };
    AppState.redTeamCount = config.red;
    AppState.blueTeamCount = config.blue;
    generateTeamWrestlers();
}

function initCustomOptions() {
    document.getElementById('redTeamCount').addEventListener('change', function() {
        AppState.redTeamCount = parseInt(this.value) || 1;
        generateTeamWrestlers();
    });
    document.getElementById('blueTeamCount').addEventListener('change', function() {
        AppState.blueTeamCount = parseInt(this.value) || 1;
        generateTeamWrestlers();
    });
}

// ============================================
// CONFIGURATION DES ÉQUIPES
// ============================================

function initTeamSetup() {
    updateTeamCounts();
}

function generateTeamWrestlers() {
    AppState.wrestlers.red = [];
    AppState.wrestlers.blue = [];
    
    for (let i = 0; i < AppState.redTeamCount; i++) {
        AppState.wrestlers.red.push(defaultWrestlers.red[i] 
            ? { ...defaultWrestlers.red[i] } 
            : createDefaultWrestler('r' + (i + 1), 'Catcheur Rouge ' + (i + 1), 'red'));
    }
    for (let i = 0; i < AppState.blueTeamCount; i++) {
        AppState.wrestlers.blue.push(defaultWrestlers.blue[i] 
            ? { ...defaultWrestlers.blue[i] } 
            : createDefaultWrestler('b' + (i + 1), 'Catcheur Bleu ' + (i + 1), 'blue'));
    }
    renderSetupTeams();
}

function createDefaultWrestler(id, name, team) {
    return {
        id, name,
        nickname: 'Nouveau Catcheur',
        type: team === 'red' ? 'face' : 'heel',
        photo: '',
        finisher: 'Finisher',
        stats: { strength: 75, speed: 75, technique: 75, charisma: 75 },
        health: 100, energy: 100, momentum: 50
    };
}

function renderSetupTeams() {
    document.getElementById('redTeam').innerHTML = AppState.wrestlers.red.map(w => createSetupWrestlerCard(w, 'red')).join('');
    document.getElementById('blueTeam').innerHTML = AppState.wrestlers.blue.map(w => createSetupWrestlerCard(w, 'blue')).join('');
    
    // Bouton Éditer
    document.querySelectorAll('.edit-wrestler-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const card = this.closest('.wrestler-setup-card');
            openWrestlerModal(card.dataset.team, card.dataset.id);
        });
    });
    
    // Bouton Choisir du Roster
    document.querySelectorAll('.choose-roster-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const team = this.dataset.team;
            const wrestlerId = this.dataset.id;
            showRosterSelectForMatch(team, wrestlerId);
        });
    });
}

function createSetupWrestlerCard(wrestler, team) {
    return `
        <div class="wrestler-setup-card" data-team="${team}" data-id="${wrestler.id}">
            <div class="wrestler-photo-small">
                ${wrestler.photo ? `<img src="${wrestler.photo}" alt="${wrestler.name}">` : '<i class="fas fa-user"></i>'}
            </div>
            <div class="wrestler-setup-info">
                <h4>${wrestler.name}</h4>
                <p>${wrestler.nickname}</p>
            </div>
            <div class="wrestler-setup-actions">
                <button type="button" class="choose-roster-btn" data-team="${team}" data-id="${wrestler.id}">
                    <i class="fas fa-users"></i> Roster
                </button>
                <button type="button" class="edit-wrestler-btn">
                    <i class="fas fa-edit"></i> Éditer
                </button>
            </div>
        </div>
    `;
}

// ============================================
// MODAL D'ÉDITION DE CATCHEUR
// ============================================

let currentEditingWrestler = null;

function initWrestlerModal() {
    const modal = document.getElementById('wrestlerModal');
    const modalContent = modal.querySelector('.modal-content');
    
    // Empêcher la propagation du clic sur le contenu
    if (modalContent) {
        modalContent.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
    
    document.getElementById('closeWrestlerModal').addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        modal.classList.remove('active');
    });
    
    // Fermer UNIQUEMENT si on clique sur l'overlay
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
    
    // Bouton Importer du Roster
    document.getElementById('importFromRoster')?.addEventListener('click', (e) => {
        e.stopPropagation();
        showRosterSelectModal();
    });
    
    document.getElementById('photoPreview').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('photoInput').click();
    });
    
    document.getElementById('photoInput').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => updatePhotoPreview(event.target.result);
            reader.readAsDataURL(file);
        }
    });
    
    document.getElementById('photoUrl').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            loadImageFromUrl();
        }
    });
    
    // Bouton pour charger URL
    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'load-url-btn';
    loadBtn.innerHTML = '<i class="fas fa-check"></i>';
    loadBtn.addEventListener('click', (e) => { e.stopPropagation(); loadImageFromUrl(); });
    document.getElementById('photoUrl').parentNode.appendChild(loadBtn);
    
    ['Strength', 'Speed', 'Technique', 'Charisma'].forEach(stat => {
        const slider = document.getElementById('stat' + stat);
        const valueSpan = document.getElementById(stat.toLowerCase().substring(0, 3) + 'Value');
        slider.addEventListener('input', function() { valueSpan.textContent = this.value; });
    });
    
    document.getElementById('saveWrestler').addEventListener('click', (e) => {
        e.stopPropagation();
        saveWrestler();
    });
}

function loadImageFromUrl() {
    const url = document.getElementById('photoUrl').value.trim();
    if (!url) return;
    const img = new Image();
    img.onload = () => updatePhotoPreview(url);
    img.onerror = () => alert('Impossible de charger l\'image.');
    img.src = url;
}

function updatePhotoPreview(src) {
    const preview = document.getElementById('photoPreview');
    const img = new Image();
    img.onload = () => {
        preview.innerHTML = '';
        preview.appendChild(img);
        preview.classList.add('has-image');
    };
    img.src = src;
    img.alt = 'Photo';
}

function openWrestlerModal(team, id) {
    const wrestler = AppState.wrestlers[team].find(w => w.id === id);
    if (!wrestler) return;
    
    currentEditingWrestler = { team, id };
    const modal = document.getElementById('wrestlerModal');
    const preview = document.getElementById('photoPreview');
    
    document.getElementById('photoInput').value = '';
    document.getElementById('wrestlerName').value = wrestler.name;
    document.getElementById('wrestlerNickname').value = wrestler.nickname;
    document.getElementById('wrestlerType').value = wrestler.type;
    document.getElementById('wrestlerFinisher').value = wrestler.finisher;
    document.getElementById('photoUrl').value = wrestler.photo || '';
    
    if (wrestler.photo) {
        const img = new Image();
        img.onload = () => { preview.innerHTML = ''; preview.appendChild(img); preview.classList.add('has-image'); };
        img.onerror = () => { preview.innerHTML = '<i class="fas fa-camera"></i><span>Cliquez pour ajouter une photo</span>'; preview.classList.remove('has-image'); };
        img.src = wrestler.photo;
        img.alt = 'Photo';
    } else {
        preview.innerHTML = '<i class="fas fa-camera"></i><span>Cliquez pour ajouter une photo</span>';
        preview.classList.remove('has-image');
    }
    
    document.getElementById('statStrength').value = wrestler.stats.strength;
    document.getElementById('statSpeed').value = wrestler.stats.speed;
    document.getElementById('statTechnique').value = wrestler.stats.technique;
    document.getElementById('statCharisma').value = wrestler.stats.charisma;
    document.getElementById('strValue').textContent = wrestler.stats.strength;
    document.getElementById('spdValue').textContent = wrestler.stats.speed;
    document.getElementById('tecValue').textContent = wrestler.stats.technique;
    document.getElementById('chaValue').textContent = wrestler.stats.charisma;
    
    modal.classList.add('active');
}

function saveWrestler() {
    if (!currentEditingWrestler) return;
    const { team, id } = currentEditingWrestler;
    const wrestler = AppState.wrestlers[team].find(w => w.id === id);
    if (!wrestler) return;
    
    wrestler.name = document.getElementById('wrestlerName').value.trim() || 'Catcheur';
    wrestler.nickname = document.getElementById('wrestlerNickname').value.trim();
    wrestler.type = document.getElementById('wrestlerType').value;
    wrestler.finisher = document.getElementById('wrestlerFinisher').value.trim() || 'Finisher';
    
    const img = document.getElementById('photoPreview').querySelector('img');
    wrestler.photo = img ? img.src : document.getElementById('photoUrl').value.trim();
    
    wrestler.stats = {
        strength: parseInt(document.getElementById('statStrength').value) || 75,
        speed: parseInt(document.getElementById('statSpeed').value) || 75,
        technique: parseInt(document.getElementById('statTechnique').value) || 75,
        charisma: parseInt(document.getElementById('statCharisma').value) || 75
    };
    
    document.getElementById('wrestlerModal').classList.remove('active');
    renderSetupTeams();
    if (document.getElementById('match-screen').classList.contains('active')) renderMatchTeams();
}

// ============================================
// OPTIONS DU MATCH
// ============================================

function initMatchOptions() {
    ['optNoDQ', 'optCage', 'optLadder', 'optTables', 'optIronman', 'optLastMan'].forEach(opt => {
        document.getElementById(opt).addEventListener('change', function() {
            const keyMap = { 'nodq': 'noDQ', 'cage': 'cage', 'ladder': 'ladder', 'tables': 'tables', 'ironman': 'ironman', 'lastman': 'lastMan' };
            AppState.matchOptions[keyMap[opt.replace('opt', '').toLowerCase()]] = this.checked;
        });
    });
}

// ============================================
// LANCEMENT DU MATCH
// ============================================

function initStartMatch() {
    document.getElementById('startMatchBtn').addEventListener('click', startMatch);
}

function startMatch() {
    document.getElementById('setup-screen').classList.remove('active');
    document.getElementById('match-screen').classList.add('active');
    
    // Reset match state
    AppState.matchState = {
        isOver: false,
        winner: null,
        method: null,
        pinCount: 0,
        lastAction: null,
        momentum: {}
    };
    AppState.scenario = [];
    AppState.selectedWrestler = null;
    
    // Reset health/energy/momentum
    [...AppState.wrestlers.red, ...AppState.wrestlers.blue].forEach(w => {
        w.health = 100;
        w.energy = 100;
        w.momentum = 50;
        AppState.matchState.momentum[w.id] = 50;
    });
    
    updateMatchDisplay();
    renderMatchTeams();
    renderScenario();
    updateSelectedWrestlerDisplay();
    updateContextualSuggestions();
    addCommentary("🔔 Le match commence ! " + getMatchTypeDescription());
    initParticles();
}

function getMatchTypeDescription() {
    const descriptions = {
        '1v1': 'Combat en simple !',
        '2v2': 'Match par équipe !',
        '3v3': 'Match à 6 !',
        'triple': 'Triple Threat !',
        'fatal4': 'Fatal 4-Way !',
        'royale': 'Battle Royal !',
        'handicap21': 'Handicap 2v1 !',
        'custom': 'Match personnalisé !'
    };
    return descriptions[AppState.matchType] || '';
}

function updateMatchDisplay() {
    const typeNames = {
        '1v1': 'SINGLES MATCH', '2v2': 'TAG TEAM', '3v3': '6-MAN TAG',
        'triple': 'TRIPLE THREAT', 'fatal4': 'FATAL 4-WAY', 'royale': 'BATTLE ROYAL',
        'handicap21': 'HANDICAP', 'custom': 'CUSTOM MATCH'
    };
    document.getElementById('matchTypeDisplay').textContent = typeNames[AppState.matchType] || 'MATCH';
    
    const stips = [];
    if (AppState.matchOptions.noDQ) stips.push('No DQ');
    if (AppState.matchOptions.cage) stips.push('Cage');
    if (AppState.matchOptions.ladder) stips.push('Ladder');
    if (AppState.matchOptions.tables) stips.push('Tables');
    document.getElementById('matchStipulation').textContent = stips.join(' • ');
    
    document.querySelectorAll('.action-card.weapon').forEach(card => {
        card.disabled = !AppState.matchOptions.noDQ;
        card.style.opacity = AppState.matchOptions.noDQ ? '1' : '0.3';
    });
    
    // Afficher le bouton d'élimination UNIQUEMENT en Battle Royale
    document.querySelectorAll('.action-card.elimination-card').forEach(card => {
        if (AppState.matchType === 'royale') {
            card.style.display = 'flex';
            card.disabled = false;
        } else {
            card.style.display = 'none';
            card.disabled = true;
        }
    });
}

// ============================================
// ÉCRAN DE MATCH
// ============================================

function initMatchScreen() {
    document.getElementById('backToSetup').addEventListener('click', () => {
        document.getElementById('match-screen').classList.remove('active');
        document.getElementById('setup-screen').classList.add('active');
    });
    
    document.getElementById('toggleScenarioPanel').addEventListener('click', () => {
        document.getElementById('scenarioPanel').classList.toggle('open');
    });
    
    document.getElementById('closeScenario').addEventListener('click', () => {
        document.getElementById('scenarioPanel').classList.remove('open');
    });
    
    initActionButtons();
}

function initActionTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            document.querySelector(`.tab-content[data-tab="${this.dataset.tab}"]`).classList.add('active');
        });
    });
}

function renderMatchTeams() {
    document.getElementById('teamPanelRed').innerHTML = AppState.wrestlers.red.map(w => createMatchWrestlerCard(w, 'red')).join('');
    document.getElementById('teamPanelBlue').innerHTML = AppState.wrestlers.blue.map(w => createMatchWrestlerCard(w, 'blue')).join('');
    
    document.querySelectorAll('.wrestler-card').forEach(card => {
        card.addEventListener('click', function() {
            selectWrestler(this.dataset.team, this.dataset.id);
        });
    });
}

function createMatchWrestlerCard(wrestler, team) {
    const selectedClass = AppState.selectedWrestler?.id === wrestler.id ? 'selected' : '';
    const eliminatedClass = wrestler.eliminated ? 'eliminated' : '';
    return `
        <div class="wrestler-card ${team}-team ${selectedClass} ${eliminatedClass}" data-team="${team}" data-id="${wrestler.id}">
            <div class="wrestler-card-header">
                <div class="wrestler-photo">
                    ${wrestler.photo ? `<img src="${wrestler.photo}" alt="${wrestler.name}">` : '<i class="fas fa-user"></i>'}
                </div>
                <div class="wrestler-card-info">
                    <h4>${wrestler.name}</h4>
                    <span class="nickname">${wrestler.nickname}</span>
                    <span class="wrestler-type-badge ${wrestler.type}">${wrestler.type}</span>
                </div>
            </div>
            <div class="wrestler-stats-mini">
                <div class="stat-mini health"><i class="fas fa-heart"></i><div class="stat-mini-bar"><div class="stat-mini-fill" style="width: ${wrestler.health}%"></div></div></div>
                <div class="stat-mini energy"><i class="fas fa-bolt"></i><div class="stat-mini-bar"><div class="stat-mini-fill" style="width: ${wrestler.energy}%"></div></div></div>
                <div class="stat-mini momentum"><i class="fas fa-fire"></i><div class="stat-mini-bar"><div class="stat-mini-fill" style="width: ${wrestler.momentum}%"></div></div></div>
            </div>
            ${wrestler.eliminated ? '<div class="eliminated-badge">ÉLIMINÉ</div>' : ''}
        </div>
    `;
}

function selectWrestler(team, id) {
    const wrestler = AppState.wrestlers[team].find(w => w.id === id);
    if (!wrestler) return;
    
    AppState.selectedWrestler = { ...wrestler, team };
    
    document.querySelectorAll('.wrestler-card').forEach(card => {
        card.classList.toggle('selected', card.dataset.id === id);
    });
    
    updateSelectedWrestlerDisplay();
    updateContextualSuggestions();
    addCommentary(`🎯 ${wrestler.name} est sélectionné !`);
}

function updateSelectedWrestlerDisplay() {
    const photo = document.getElementById('selectedPhoto');
    const placeholder = document.getElementById('selectedPhotoPlaceholder');
    const name = document.getElementById('selectedName');
    const team = document.getElementById('selectedTeam');
    
    if (!AppState.selectedWrestler) {
        photo.style.display = 'none';
        placeholder.style.display = 'block';
        name.textContent = 'Sélectionnez un catcheur';
        team.textContent = 'Cliquez sur un catcheur pour le contrôler';
        return;
    }
    
    const w = AppState.selectedWrestler;
    if (w.photo) {
        photo.src = w.photo;
        photo.style.display = 'block';
        placeholder.style.display = 'none';
    } else {
        photo.style.display = 'none';
        placeholder.style.display = 'block';
    }
    name.textContent = w.name;
    team.textContent = `${w.nickname} • ${w.team === 'red' ? 'Équipe Rouge' : 'Équipe Bleue'}`;
}

// ============================================
// SUGGESTIONS CONTEXTUELLES
// ============================================

function updateContextualSuggestions() {
    const grid = document.getElementById('suggestionsGrid');
    const container = document.getElementById('contextualSuggestions');
    
    if (!AppState.selectedWrestler) {
        container.style.display = 'none';
        return;
    }
    
    container.style.display = 'block';
    const suggestions = getContextualActions();
    
    grid.innerHTML = suggestions.map(s => `
        <button class="suggestion-btn ${s.type}" data-action="${s.action}" data-category="${s.category}">
            <i class="fas ${s.icon}"></i>
            <span>${s.label}</span>
        </button>
    `).join('');
    
    grid.querySelectorAll('.suggestion-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            handleAction(this.dataset.action, this.dataset.category);
        });
    });
}

function getContextualActions() {
    const suggestions = [];
    const lastAction = AppState.matchState.lastAction;
    const wrestler = AppState.selectedWrestler;
    
    // Actions de base toujours disponibles
    suggestions.push({ action: 'punch', category: 'strike', icon: 'fa-hand-rock', label: 'Coup de poing', type: 'strike' });
    suggestions.push({ action: 'kick', category: 'strike', icon: 'fa-shoe-prints', label: 'Coup de pied', type: 'strike' });
    
    // Si le momentum est élevé, suggérer le finisher
    if (wrestler.momentum >= 80) {
        suggestions.unshift({ action: 'finisher', category: 'special', icon: 'fa-bolt', label: '⚡ FINISHER !', type: 'special' });
    }
    
    // Après une grosse attaque, suggérer le tombé
    if (lastAction && ['powerbomb', 'finisher', 'signature', 'piledriver', 'ddt'].includes(lastAction.action)) {
        suggestions.unshift({ action: 'pin', category: 'pin', icon: 'fa-hand-point-down', label: '📌 Tenter le tombé', type: 'pin' });
    }
    
    // Suggérer des prises variées
    suggestions.push({ action: 'suplex', category: 'grapple', icon: 'fa-arrow-turn-up', label: 'Suplex', type: 'grapple' });
    suggestions.push({ action: 'ddt', category: 'grapple', icon: 'fa-arrow-down', label: 'DDT', type: 'grapple' });
    
    // Soumission si technique élevée
    if (wrestler.stats?.technique >= 80) {
        suggestions.push({ action: 'sharpshooter', category: 'submission', icon: 'fa-lock', label: 'Sharpshooter', type: 'submission' });
    }
    
    // Provocation si charisme élevé
    if (wrestler.stats?.charisma >= 85) {
        suggestions.push({ action: 'taunt', category: 'show', icon: 'fa-bullhorn', label: 'Provocation', type: 'show' });
    }
    
    return suggestions.slice(0, 6);
}

// ============================================
// SYSTÈME D'ACTIONS
// ============================================

function initActionButtons() {
    document.querySelectorAll('.action-card').forEach(card => {
        card.addEventListener('click', function() {
            if (this.disabled) return;
            handleAction(this.dataset.action, this.dataset.category);
        });
    });
}

function handleAction(action, category) {
    if (!AppState.selectedWrestler) {
        addCommentary("⚠️ Sélectionnez d'abord un catcheur !");
        return;
    }
    
    if (AppState.matchState.isOver) {
        addCommentary("⚠️ Le match est terminé !");
        return;
    }
    
    // Actions de promo interactives
    if (category === 'promo') {
        handlePromoAction(action);
        return;
    }
    
    // Actions de showmanship interactives (taunt, pose, crowd, celebrate)
    if (category === 'show') {
        handleTauntAction(action);
        return;
    }
    
    // Attaques spéciales (sneak-attack, interference, betray)
    if (category === 'attack') {
        handleSpecialAttack(action);
        return;
    }
    
    // Élimination Battle Royal
    if (category === 'elimination') {
        handleEliminationAttempt();
        return;
    }
    
    const soloActions = ['top-rope', 'outside', 'run', 'corner', 'dodge'];
    
    if (soloActions.includes(action)) {
        executeAction(action, category, null);
    } else {
        showTargetModal(action, category);
    }
}

function showTargetModal(action, category) {
    AppState.currentAction = { action, category };
    
    const modal = document.getElementById('targetModal');
    const list = document.getElementById('targetsList');
    const preview = document.getElementById('actionPreview').querySelector('.action-name');
    
    preview.textContent = actionTexts[action] ? action.toUpperCase() : action;
    
    const targets = [...AppState.wrestlers.red, ...AppState.wrestlers.blue]
        .filter(w => w.id !== AppState.selectedWrestler.id);
    
    list.innerHTML = targets.map(w => {
        const team = AppState.wrestlers.red.find(r => r.id === w.id) ? 'red' : 'blue';
        return `
            <div class="target-option ${team}" data-id="${w.id}" data-team="${team}">
                <div class="target-photo">
                    ${w.photo ? `<img src="${w.photo}" alt="${w.name}">` : '<i class="fas fa-user"></i>'}
                </div>
                <div class="target-info">
                    <span class="target-name">${w.name}</span>
                    <span class="target-health">❤️ ${w.health}%</span>
                </div>
            </div>
        `;
    }).join('');
    
    list.querySelectorAll('.target-option').forEach(opt => {
        opt.addEventListener('click', function() {
            const target = AppState.wrestlers[this.dataset.team].find(w => w.id === this.dataset.id);
            modal.classList.remove('active');
            AppState.currentTarget = target;
            executeAction(AppState.currentAction.action, AppState.currentAction.category, target);
        });
    });
    
    modal.classList.add('active');
    
    document.getElementById('closeTargetModal').onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
}

function executeAction(action, category, target) {
    const attacker = AppState.selectedWrestler;
    const attackerReal = AppState.wrestlers[attacker.team].find(w => w.id === attacker.id);
    
    // Construire le texte
    const actionText = actionTexts[action] || action;
    let scenarioText = target 
        ? `<strong>${attacker.name}</strong> ${actionText} <strong>${target.name}</strong>`
        : `<strong>${attacker.name}</strong> ${actionText}`;
    
    // Ajouter au scénario
    AppState.scenario.push({
        attacker: attacker.name,
        action, category,
        target: target?.name,
        text: scenarioText,
        timestamp: new Date().toLocaleTimeString()
    });
    
    AppState.matchState.lastAction = { action, category, attacker, target };
    
    renderScenario();
    addCommentary(scenarioText.replace(/<[^>]*>/g, ''));
    
    // Mise à jour du momentum
    if (attackerReal) {
        attackerReal.momentum = Math.min(100, attackerReal.momentum + 10);
        AppState.selectedWrestler.momentum = attackerReal.momentum;
    }
    
    // Gestion spéciale selon le type d'action
    if (action === 'finisher' || action === 'signature') {
        showSpecialMove(attacker.name, attackerReal?.finisher || 'FINISHER!');
        // Pas de modal de réaction - action directe !
    } else if (category === 'pin') {
        // PIN = Modal pour déterminer si le match se termine
        if (target) showPinModal(attacker, target);
    } else if (category === 'submission') {
        // Soumission = Modal pour déterminer si le match se termine
        if (target) showSubmissionModal(attacker, target, action);
    }
    // Plus de modals de réaction pour les actions normales !
    
    triggerImpact();
    updateContextualSuggestions();
    renderMatchTeams();
}

// ============================================
// MODALS INTERACTIFS
// ============================================

function initInteractiveModals() {
    // Modal de réaction
    document.getElementById('reactionModal').addEventListener('click', function(e) {
        if (e.target === this) this.classList.remove('active');
    });
    
    // Modal Pin
    const pinModal = document.getElementById('pinModal');
    document.getElementById('kickoutBtn').addEventListener('click', () => handleKickout());
    document.getElementById('continueCountBtn').addEventListener('click', () => handleContinueCount());
    
    // Modal Soumission
    document.getElementById('resistBtn').addEventListener('click', () => handleResist());
    document.getElementById('tapoutBtn').addEventListener('click', () => handleTapout());
    
    // Modal Victoire
    document.getElementById('continueMatchBtn').addEventListener('click', () => {
        document.getElementById('victoryModal').classList.remove('active');
        AppState.matchState.isOver = false;
    });
    document.getElementById('newMatchBtn').addEventListener('click', () => {
        document.getElementById('victoryModal').classList.remove('active');
        document.getElementById('match-screen').classList.remove('active');
        document.getElementById('setup-screen').classList.add('active');
    });
}

function showReactionModal(attacker, defender, action, category) {
    const modal = document.getElementById('reactionModal');
    
    // Photos
    const attackerPhoto = document.getElementById('reactionAttackerPhoto');
    const defenderPhoto = document.getElementById('reactionDefenderPhoto');
    
    if (attacker.photo) attackerPhoto.src = attacker.photo;
    else attackerPhoto.src = '';
    
    if (defender.photo) defenderPhoto.src = defender.photo;
    else defenderPhoto.src = '';
    
    document.getElementById('reactionAttackerName').textContent = attacker.name;
    document.getElementById('reactionDefenderName').textContent = defender.name;
    document.getElementById('reactionAction').textContent = actionTexts[action] || action;
    document.getElementById('defenderNameReaction').textContent = defender.name;
    
    // Options de réaction
    const options = document.getElementById('reactionOptions');
    const reactions = getReactionOptions(action, category, defender);
    
    options.innerHTML = reactions.map(r => `
        <button class="reaction-btn ${r.type}" data-reaction="${r.id}">
            <i class="fas ${r.icon}"></i>
            <span>${r.label}</span>
            <small>${r.description}</small>
        </button>
    `).join('');
    
    options.querySelectorAll('.reaction-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            handleReaction(this.dataset.reaction, defender, attacker);
            modal.classList.remove('active');
        });
    });
    
    modal.classList.add('active');
}

function getReactionOptions(action, category, defender) {
    const options = [];
    
    // Option de dégât
    options.push({
        id: 'hurt',
        type: 'negative',
        icon: 'fa-dizzy',
        label: 'Encaisse le coup',
        description: `${defender.name} est sonné`
    });
    
    // Option de contre
    options.push({
        id: 'counter',
        type: 'positive',
        icon: 'fa-shield',
        label: 'Contre l\'attaque !',
        description: `${defender.name} bloque et contre`
    });
    
    // Option de chute
    options.push({
        id: 'down',
        type: 'negative',
        icon: 'fa-person-falling',
        label: 'Tombe au sol',
        description: `${defender.name} s'effondre`
    });
    
    // Option de résistance
    options.push({
        id: 'shrug',
        type: 'neutral',
        icon: 'fa-meh',
        label: 'Résiste',
        description: `${defender.name} absorbe l'impact`
    });
    
    return options;
}

function handleReaction(reaction, defender, attacker) {
    const defenderReal = AppState.wrestlers.red.find(w => w.id === defender.id) 
        || AppState.wrestlers.blue.find(w => w.id === defender.id);
    
    let text = '';
    
    switch (reaction) {
        case 'hurt':
            defenderReal.health = Math.max(0, defenderReal.health - 15);
            defenderReal.momentum = Math.max(0, defenderReal.momentum - 10);
            text = `💥 ${defender.name} encaisse le coup et vacille !`;
            break;
        case 'counter':
            defenderReal.momentum = Math.min(100, defenderReal.momentum + 15);
            text = `🛡️ ${defender.name} CONTRE l'attaque de ${attacker.name} !`;
            break;
        case 'down':
            defenderReal.health = Math.max(0, defenderReal.health - 20);
            defenderReal.momentum = Math.max(0, defenderReal.momentum - 15);
            text = `⬇️ ${defender.name} s'effondre sur le ring !`;
            break;
        case 'shrug':
            defenderReal.health = Math.max(0, defenderReal.health - 5);
            text = `💪 ${defender.name} absorbe l'impact et reste debout !`;
            break;
    }
    
    AppState.scenario.push({
        attacker: defender.name,
        action: reaction,
        category: 'reaction',
        text: `<em>${text}</em>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(text);
    renderScenario();
    renderMatchTeams();
    updateContextualSuggestions();
}

// ============================================
// SYSTÈME DE TOMBÉ (PIN)
// ============================================

function showPinModal(attacker, defender) {
    const modal = document.getElementById('pinModal');
    AppState.matchState.pinCount = 0;
    
    document.getElementById('pinnerName').textContent = attacker.name;
    document.getElementById('pinnedName').textContent = defender.name;
    document.getElementById('countNumber').textContent = '1';
    
    document.querySelectorAll('.count-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === 0);
    });
    
    AppState.currentTarget = defender;
    modal.classList.add('active');
    
    // Animation du compte
    animatePinCount(1);
}

function animatePinCount(count) {
    const countEl = document.getElementById('countNumber');
    countEl.textContent = count;
    countEl.classList.add('pulse');
    setTimeout(() => countEl.classList.remove('pulse'), 300);
    
    document.querySelectorAll('.count-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i < count);
    });
    
    AppState.matchState.pinCount = count;
}

function handleKickout() {
    const modal = document.getElementById('pinModal');
    const defender = AppState.currentTarget;
    const count = AppState.matchState.pinCount;
    
    let text = '';
    if (count === 1) {
        text = `⬆️ ${defender.name} se relève immédiatement à 1 !`;
    } else if (count === 2) {
        text = `💪 ${defender.name} KICKOUT à 2 ! Il reste dans le match !`;
    } else {
        text = `🔥 ${defender.name} KICKOUT IN EXTREMIS à 2.9 !!!`;
    }
    
    AppState.scenario.push({
        attacker: defender.name,
        action: 'kickout',
        category: 'special',
        text: `<strong>${text}</strong>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(text);
    renderScenario();
    modal.classList.remove('active');
    
    // Boost de momentum pour le kickout
    const defenderReal = AppState.wrestlers.red.find(w => w.id === defender.id) 
        || AppState.wrestlers.blue.find(w => w.id === defender.id);
    if (defenderReal) {
        defenderReal.momentum = Math.min(100, defenderReal.momentum + (count * 10));
    }
    renderMatchTeams();
}

function handleContinueCount() {
    const count = AppState.matchState.pinCount + 1;
    
    if (count > 3) {
        // VICTOIRE !
        const attacker = AppState.selectedWrestler;
        const defender = AppState.currentTarget;
        document.getElementById('pinModal').classList.remove('active');
        declareVictory(attacker, 'pinfall', defender);
    } else {
        animatePinCount(count);
        addCommentary(`🔢 ${count}...`);
    }
}

// ============================================
// SYSTÈME DE SOUMISSION
// ============================================

function showSubmissionModal(attacker, defender, move) {
    const modal = document.getElementById('submissionModal');
    
    document.getElementById('submitterName').textContent = attacker.name;
    document.getElementById('submittedName').textContent = defender.name;
    document.getElementById('submittedNameQuestion').textContent = defender.name;
    
    const moveNames = {
        'armbar': 'l\'Armbar',
        'sleeper': 'le Sleeper Hold',
        'sharpshooter': 'le Sharpshooter',
        'figure4': 'le Figure Four',
        'crossface': 'le Crossface',
        'anklelock': 'l\'Ankle Lock',
        'bostonCrab': 'le Boston Crab',
        'chokehold': 'l\'étranglement'
    };
    document.getElementById('submissionMove').textContent = moveNames[move] || 'la prise';
    
    // Animation de la barre de douleur
    const painFill = document.getElementById('painFill');
    painFill.style.width = '0%';
    setTimeout(() => {
        painFill.style.width = (100 - defender.health) + '%';
    }, 100);
    
    AppState.currentTarget = defender;
    AppState.currentAction = { action: move, category: 'submission' };
    modal.classList.add('active');
}

function handleResist() {
    const modal = document.getElementById('submissionModal');
    const defender = AppState.currentTarget;
    const attacker = AppState.selectedWrestler;
    
    const text = `💪 ${defender.name} RÉSISTE et tente de se libérer de la prise de ${attacker.name} !`;
    
    AppState.scenario.push({
        attacker: defender.name,
        action: 'resist',
        category: 'special',
        text: `<strong>${text}</strong>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(text);
    renderScenario();
    modal.classList.remove('active');
    
    // Le défenseur perd un peu de santé mais gagne en momentum
    const defenderReal = AppState.wrestlers.red.find(w => w.id === defender.id) 
        || AppState.wrestlers.blue.find(w => w.id === defender.id);
    if (defenderReal) {
        defenderReal.health = Math.max(0, defenderReal.health - 5);
        defenderReal.momentum = Math.min(100, defenderReal.momentum + 15);
    }
    renderMatchTeams();
}

function handleTapout() {
    const defender = AppState.currentTarget;
    const attacker = AppState.selectedWrestler;
    
    document.getElementById('submissionModal').classList.remove('active');
    declareVictory(attacker, 'submission', defender);
}

// ============================================
// ÉLIMINATION BATTLE ROYAL
// ============================================

function handleEliminationAttempt() {
    if (!AppState.selectedWrestler) {
        addCommentary("⚠️ Sélectionnez d'abord un catcheur !");
        return;
    }
    
    // Obtenir les cibles possibles (non éliminés)
    const targets = [...AppState.wrestlers.red, ...AppState.wrestlers.blue]
        .filter(w => w.id !== AppState.selectedWrestler.id && !w.eliminated);
    
    if (targets.length === 0) {
        addCommentary("⚠️ Pas de cible disponible !");
        return;
    }
    
    // Si une seule cible, aller directement à l'élimination
    if (targets.length === 1) {
        showEliminationModal(AppState.selectedWrestler, targets[0]);
        return;
    }
    
    // Sinon montrer le modal de sélection de cible
    AppState.currentAction = { action: 'elimination', category: 'elimination' };
    
    const modal = document.getElementById('targetModal');
    const list = document.getElementById('targetsList');
    const preview = document.getElementById('actionPreview').querySelector('.action-name');
    
    preview.textContent = 'ÉLIMINATION';
    
    list.innerHTML = targets.map(w => {
        const team = AppState.wrestlers.red.find(r => r.id === w.id) ? 'red' : 'blue';
        return `
            <div class="target-option ${team}" data-id="${w.id}" data-team="${team}">
                <div class="target-photo">
                    ${w.photo ? `<img src="${w.photo}" alt="${w.name}">` : '<i class="fas fa-user"></i>'}
                </div>
                <div class="target-info">
                    <span class="target-name">${w.name}</span>
                    <span class="target-health">❤️ ${w.health}%</span>
                </div>
            </div>
        `;
    }).join('');
    
    list.querySelectorAll('.target-option').forEach(opt => {
        opt.addEventListener('click', function() {
            const target = AppState.wrestlers[this.dataset.team].find(w => w.id === this.dataset.id);
            modal.classList.remove('active');
            showEliminationModal(AppState.selectedWrestler, target);
        });
    });
    
    modal.classList.add('active');
    
    document.getElementById('closeTargetModal').onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
}

function showEliminationModal(attacker, defender) {
    const modal = document.getElementById('eliminationModal');
    if (!modal) {
        console.error('Modal élimination non trouvé');
        return;
    }
    
    AppState.currentTarget = defender;
    
    // Remplir les infos
    const attackerPhoto = document.getElementById('elimAttackerPhoto');
    const defenderPhoto = document.getElementById('elimDefenderPhoto');
    
    attackerPhoto.innerHTML = attacker.photo 
        ? `<img src="${attacker.photo}" alt="${attacker.name}">` 
        : '<i class="fas fa-user"></i>';
    defenderPhoto.innerHTML = defender.photo 
        ? `<img src="${defender.photo}" alt="${defender.name}">` 
        : '<i class="fas fa-user"></i>';
    
    document.getElementById('elimAttackerName').textContent = attacker.name;
    document.getElementById('elimDefenderName').textContent = defender.name;
    document.getElementById('elimTargetName').textContent = defender.name;
    document.getElementById('elimDefenderHealth').textContent = `❤️ ${defender.health}%`;
    
    // Ajouter l'action au scénario
    const scenarioText = `<strong>${attacker.name}</strong> tente d'éliminer <strong>${defender.name}</strong> par-dessus la 3ème corde !`;
    AppState.scenario.push({
        attacker: attacker.name,
        action: 'elimination',
        category: 'elimination',
        target: defender.name,
        text: scenarioText,
        timestamp: new Date().toLocaleTimeString()
    });
    renderScenario();
    addCommentary(`⚡ ${attacker.name} tente d'éliminer ${defender.name} !`);
    
    // Gérer les clics sur les options
    const options = document.getElementById('eliminationOptions');
    options.querySelectorAll('.elim-option').forEach(btn => {
        // Supprimer les anciens listeners
        btn.replaceWith(btn.cloneNode(true));
    });
    
    // Réattacher les listeners
    document.getElementById('eliminationOptions').querySelectorAll('.elim-option').forEach(btn => {
        btn.addEventListener('click', function() {
            handleEliminationResult(this.dataset.result, attacker, defender);
            modal.classList.remove('active');
        });
    });
    
    modal.classList.add('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
}

function handleEliminationResult(result, attacker, defender) {
    let scenarioText = '';
    const attackerReal = AppState.wrestlers[attacker.team].find(w => w.id === attacker.id);
    const defenderReal = [...AppState.wrestlers.red, ...AppState.wrestlers.blue].find(w => w.id === defender.id);
    const defenderTeam = AppState.wrestlers.red.find(w => w.id === defender.id) ? 'red' : 'blue';
    
    switch(result) {
        case 'eliminated':
            scenarioText = `🚨 <strong class="elimination-text">${defender.name} EST ÉLIMINÉ !</strong> Il passe par-dessus la 3ème corde et touche le sol !`;
            if (defenderReal) {
                defenderReal.eliminated = true;
                defenderReal.health = 0;
            }
            addCommentary(`🚨 ${defender.name} EST ÉLIMINÉ !`);
            triggerEliminationEffect();
            checkBattleRoyalWinner(attacker);
            break;
            
        case 'skin-the-cat':
            scenarioText = `🔥 <strong>${defender.name}</strong> réalise un SKIN THE CAT spectaculaire ! Il se rattrape aux cordes et remonte sur le ring !`;
            if (defenderReal) defenderReal.momentum = Math.min(100, defenderReal.momentum + 20);
            addCommentary(`🔥 ${defender.name} se sauve avec un Skin the Cat !`);
            break;
            
        case 'hangs-on':
            scenarioText = `💪 <strong>${defender.name}</strong> s'agrippe aux cordes ! Il refuse de lâcher !`;
            if (defenderReal) defenderReal.energy = Math.max(0, defenderReal.energy - 15);
            addCommentary(`💪 ${defender.name} s'accroche désespérément !`);
            break;
            
        case 'lands-apron':
            scenarioText = `😮 <strong>${defender.name}</strong> atterrit sur le tablier du ring ! Ses pieds n'ont pas touché le sol - il survit !`;
            if (defenderReal) defenderReal.momentum = Math.min(100, defenderReal.momentum + 10);
            addCommentary(`😮 ${defender.name} survit en atterrissant sur le tablier !`);
            break;
            
        case 'reversal':
            scenarioText = `⚡ RETOURNEMENT ! <strong>${defender.name}</strong> contre l'élimination et pousse <strong>${attacker.name}</strong> vers les cordes !`;
            if (attackerReal) attackerReal.momentum = Math.max(0, attackerReal.momentum - 15);
            if (defenderReal) defenderReal.momentum = Math.min(100, defenderReal.momentum + 15);
            addCommentary(`⚡ ${defender.name} retourne la situation !`);
            // Proposer l'élimination inversée
            setTimeout(() => {
                if (confirm(`${defender.name} tente d'éliminer ${attacker.name} ! Montrer le résultat ?`)) {
                    showEliminationModal(defender, attacker);
                }
            }, 500);
            break;
            
        case 'both-out':
            scenarioText = `😱 <strong class="elimination-text">DOUBLE ÉLIMINATION !</strong> ${attacker.name} ET ${defender.name} passent tous les deux par-dessus les cordes !`;
            if (defenderReal) {
                defenderReal.eliminated = true;
                defenderReal.health = 0;
            }
            if (attackerReal) {
                attackerReal.eliminated = true;
                attackerReal.health = 0;
            }
            addCommentary(`😱 DOUBLE ÉLIMINATION ! ${attacker.name} et ${defender.name} sont éliminés !`);
            triggerEliminationEffect();
            checkBattleRoyalWinner(null);
            break;
    }
    
    AppState.scenario.push({
        attacker: attacker.name,
        action: 'elimination-result',
        category: 'elimination',
        target: defender.name,
        result: result,
        text: scenarioText,
        timestamp: new Date().toLocaleTimeString()
    });
    
    renderScenario();
    renderMatchTeams();
}

function checkBattleRoyalWinner(lastEliminator) {
    // Compter les catcheurs non éliminés
    const remaining = [...AppState.wrestlers.red, ...AppState.wrestlers.blue].filter(w => !w.eliminated);
    
    if (remaining.length === 1) {
        // Un seul restant = vainqueur !
        const winner = remaining[0];
        winner.team = AppState.wrestlers.red.find(w => w.id === winner.id) ? 'red' : 'blue';
        
        setTimeout(() => {
            declareVictory(winner, 'battle-royale', { name: 'tous les autres' });
        }, 1000);
    } else if (remaining.length === 0) {
        // Personne ne reste (cas rare)
        addCommentary("😱 Tous les catcheurs sont éliminés ! Match nul ?");
    } else {
        // Afficher combien il reste
        addCommentary(`📊 Il reste ${remaining.length} catcheurs dans le Battle Royal !`);
    }
}

function triggerEliminationEffect() {
    // Flash rouge
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(231,76,60,0.5);pointer-events:none;z-index:9999;animation:elimFlash 0.5s ease-out forwards;';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 500);
    
    // Shake
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 300);
}

// ============================================
// VICTOIRE
// ============================================

function declareVictory(winner, method, loser) {
    AppState.matchState.isOver = true;
    AppState.matchState.winner = winner;
    AppState.matchState.method = method;
    
    const methodTexts = {
        'pinfall': `par TOMBÉ sur ${loser.name} !`,
        'submission': `par SOUMISSION ! ${loser.name} abandonne !`,
        'knockout': `par KO ! ${loser.name} ne peut plus continuer !`,
        'battle-royale': `en éliminant ${loser.name} ! Il est le dernier debout !`,
        'elimination': `par ÉLIMINATION de ${loser.name} !`
    };
    
    const text = `🏆 ${winner.name} REMPORTE LE MATCH ${methodTexts[method] || '!'}`;
    
    AppState.scenario.push({
        attacker: winner.name,
        action: 'victory',
        category: 'special',
        text: `<strong class="victory-text">${text}</strong>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(text);
    renderScenario();
    
    // Afficher le modal de victoire
    showVictoryModal(winner, method);
}

function showVictoryModal(winner, method) {
    const modal = document.getElementById('victoryModal');
    
    document.getElementById('winnerName').textContent = winner.name;
    document.getElementById('winnerTeam').textContent = winner.team === 'red' ? 'Équipe Rouge' : 'Équipe Bleue';
    
    const winnerPhoto = document.getElementById('winnerPhoto');
    if (winner.photo) {
        winnerPhoto.src = winner.photo;
        winnerPhoto.style.display = 'block';
    } else {
        winnerPhoto.style.display = 'none';
    }
    
    const methodTexts = {
        'pinfall': '📌 Par Tombé (Pinfall)',
        'submission': '🔒 Par Soumission',
        'knockout': '💥 Par KO',
        'battle-royale': '🏆 Dernier Survivant (Battle Royal)',
        'elimination': '⬆️ Par Élimination'
    };
    document.getElementById('victoryMethod').querySelector('span').textContent = methodTexts[method] || '🏆 Victoire';
    
    // Confettis
    createConfetti();
    
    modal.classList.add('active');
}

function createConfetti() {
    const container = document.getElementById('victoryConfetti');
    container.innerHTML = '';
    
    const colors = ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6'];
    
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.cssText = `
            left: ${Math.random() * 100}%;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            animation-delay: ${Math.random() * 2}s;
            animation-duration: ${2 + Math.random() * 2}s;
        `;
        container.appendChild(confetti);
    }
}

// ============================================
// SCÉNARIO
// ============================================

function initScenarioPanel() {
    document.getElementById('undoAction').addEventListener('click', () => {
        if (AppState.scenario.length > 0) {
            AppState.scenario.pop();
            renderScenario();
            addCommentary("↩️ Action annulée");
        }
    });
    
    document.getElementById('exportScenario').addEventListener('click', exportScenario);
    
    document.getElementById('clearScenario').addEventListener('click', () => {
        if (confirm('Effacer tout le scénario ?')) {
            AppState.scenario = [];
            renderScenario();
            addCommentary("🗑️ Scénario effacé");
        }
    });
}

function renderScenario() {
    const container = document.getElementById('scenarioContent');
    
    if (AppState.scenario.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted);">Le scénario s\'affichera ici...</p>';
        return;
    }
    
    container.innerHTML = AppState.scenario.map((item, index) => {
        const iconMap = {
            'strike': 'fa-fist-raised', 'grapple': 'fa-hands', 'submission': 'fa-lock',
            'aerial': 'fa-plane-up', 'special': 'fa-star', 'pin': 'fa-hand-point-down',
            'reaction': 'fa-comment', 'show': 'fa-theater-masks', 'movement': 'fa-arrows-alt'
        };
        return `
            <div class="scenario-item ${item.category}">
                <div class="action-icon"><i class="fas ${iconMap[item.category] || 'fa-circle'}"></i></div>
                <div class="scenario-item-text">
                    ${item.text}
                    <small>${item.timestamp}</small>
                </div>
            </div>
        `;
    }).join('');
    
    container.scrollTop = container.scrollHeight;
}

function exportScenario() {
    if (AppState.scenario.length === 0) {
        alert('Le scénario est vide !');
        return;
    }
    
    let text = '=== SCÉNARIO DU MATCH ===\n\n';
    text += `Type: ${AppState.matchType.toUpperCase()}\n`;
    text += `Équipe Rouge: ${AppState.wrestlers.red.map(w => w.name).join(', ')}\n`;
    text += `Équipe Bleue: ${AppState.wrestlers.blue.map(w => w.name).join(', ')}\n\n`;
    
    if (AppState.matchState.winner) {
        text += `🏆 VAINQUEUR: ${AppState.matchState.winner.name} (${AppState.matchState.method})\n\n`;
    }
    
    text += '--- DÉROULEMENT ---\n\n';
    AppState.scenario.forEach((item, i) => {
        text += `${i + 1}. [${item.timestamp}] ${item.text.replace(/<[^>]*>/g, '')}\n`;
    });
    
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'scenario_' + new Date().toISOString().split('T')[0] + '.txt';
    a.click();
}

// ============================================
// EFFETS VISUELS
// ============================================

function showSpecialMove(name, move) {
    const overlay = document.getElementById('specialMoveOverlay');
    document.getElementById('moveWrestler').textContent = name;
    document.getElementById('moveName').textContent = move;
    overlay.classList.add('active');
    setTimeout(() => overlay.classList.remove('active'), 2500);
}

function triggerImpact() {
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:white;opacity:0.15;pointer-events:none;z-index:9999;';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 80);
}

function addCommentary(text) {
    document.getElementById('commentaryText').textContent = text;
}

function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    container.innerHTML = '';
    
    for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.cssText = `position:absolute;width:${2+Math.random()*4}px;height:${2+Math.random()*4}px;background:${['#f1c40f','#e74c3c','#3498db'][Math.floor(Math.random()*3)]};border-radius:50%;left:${Math.random()*100}%;animation:particleFloat ${3+Math.random()*2}s ease-in-out infinite;animation-delay:${Math.random()*4}s;opacity:0;`;
        container.appendChild(p);
    }
    
    if (!document.getElementById('particleStyles')) {
        const style = document.createElement('style');
        style.id = 'particleStyles';
        style.textContent = '@keyframes particleFloat{0%{opacity:0;transform:translateY(100vh) scale(0)}20%{opacity:.8}80%{opacity:.8}100%{opacity:0;transform:translateY(-100px) scale(1)}}';
        document.head.appendChild(style);
    }
}

// ============================================
// SYSTÈME INTERACTIF DE PROMO
// ============================================

function initPromoModals() {
    // Modal Promo principal
    const promoModal = document.getElementById('promoModal');
    promoModal.addEventListener('click', (e) => {
        if (e.target === promoModal) promoModal.classList.remove('active');
    });
    
    // Modal Réponse à la Promo
    const responseModal = document.getElementById('promoResponseModal');
    responseModal.addEventListener('click', (e) => {
        if (e.target === responseModal) responseModal.classList.remove('active');
    });
}

function handlePromoAction(action) {
    const speaker = AppState.selectedWrestler;
    
    // Pour promo-catchphrase, pas besoin de cible
    if (action === 'promo-catchphrase') {
        showCatchphrasePromo(speaker);
        return;
    }
    
    // Montrer le modal de sélection de cible
    showPromoTargetSelection(action);
}

function showPromoTargetSelection(action) {
    AppState.currentAction = { action, category: 'promo' };
    
    const modal = document.getElementById('targetModal');
    const list = document.getElementById('targetsList');
    const preview = document.getElementById('actionPreview').querySelector('.action-name');
    
    const promoNames = {
        'promo-challenge': '🎤 DÉFI',
        'promo-insult': '🎤 INSULTE',
        'promo-threat': '🎤 MENACE',
        'promo-brag': '🎤 VANTARDISE',
        'promo-respect': '🎤 RESPECT',
        'promo-emotional': '🎤 ÉMOTION',
        'promo-funny': '🎤 HUMOUR',
        'promo-heel-turn': '🎭 HEEL TURN',
        'promo-face-turn': '☀️ FACE TURN'
    };
    
    preview.textContent = promoNames[action] || action;
    
    const targets = [...AppState.wrestlers.red, ...AppState.wrestlers.blue]
        .filter(w => w.id !== AppState.selectedWrestler.id);
    
    list.innerHTML = targets.map(w => {
        const team = AppState.wrestlers.red.find(r => r.id === w.id) ? 'red' : 'blue';
        return `
            <div class="target-option ${team}" data-id="${w.id}" data-team="${team}">
                <div class="target-photo">
                    ${w.photo ? `<img src="${w.photo}" alt="${w.name}">` : '<i class="fas fa-user"></i>'}
                </div>
                <div class="target-info">
                    <span class="target-name">${w.name}</span>
                    <span class="target-type">${w.type}</span>
                </div>
            </div>
        `;
    }).join('');
    
    list.querySelectorAll('.target-option').forEach(opt => {
        opt.addEventListener('click', function() {
            const target = AppState.wrestlers[this.dataset.team].find(w => w.id === this.dataset.id);
            modal.classList.remove('active');
            showPromoModal(AppState.currentAction.action, target);
        });
    });
    
    modal.classList.add('active');
    
    document.getElementById('closeTargetModal').onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
}

function showPromoModal(promoType, target) {
    const modal = document.getElementById('promoModal');
    const speaker = AppState.selectedWrestler;
    
    // Configurer le modal
    const speakerPhoto = document.getElementById('promoSpeakerPhoto');
    if (speaker.photo) {
        speakerPhoto.src = speaker.photo;
        speakerPhoto.style.display = 'block';
    } else {
        speakerPhoto.style.display = 'none';
    }
    
    document.getElementById('promoSpeakerName').textContent = speaker.name;
    
    const promoTypeNames = {
        'promo-challenge': '💥 Défi',
        'promo-insult': '😤 Insulte',
        'promo-threat': '⚠️ Menace',
        'promo-brag': '👑 Vantardise',
        'promo-respect': '🤝 Respect',
        'promo-emotional': '💔 Émotion',
        'promo-funny': '😂 Humour',
        'promo-heel-turn': '🎭 HEEL TURN!',
        'promo-face-turn': '☀️ FACE TURN!'
    };
    document.getElementById('promoType').textContent = promoTypeNames[promoType] || 'Promo';
    
    // Générer le texte de promo aléatoire
    const promoTexts = promoTemplates[promoType] || ['...'];
    const promoText = promoTexts[Math.floor(Math.random() * promoTexts.length)];
    document.getElementById('promoText').textContent = promoText;
    
    // Afficher la cible
    const targetSection = document.getElementById('promoTargetSection');
    const targetDiv = document.getElementById('promoTarget');
    
    if (target) {
        targetSection.style.display = 'block';
        targetDiv.innerHTML = `
            <div class="promo-target-card">
                <div class="target-photo-small">
                    ${target.photo ? `<img src="${target.photo}" alt="${target.name}">` : '<i class="fas fa-user"></i>'}
                </div>
                <span>${target.name}</span>
            </div>
        `;
    } else {
        targetSection.style.display = 'none';
    }
    
    // Options de réaction
    const reactionsDiv = document.getElementById('promoReactionOptions');
    reactionsDiv.innerHTML = getPromoReactionButtons(target, promoType);
    
    // Event listeners pour les réactions
    reactionsDiv.querySelectorAll('.promo-reaction-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            handlePromoReaction(this.dataset.reaction, speaker, target, promoType, promoText);
            modal.classList.remove('active');
        });
    });
    
    // Ajouter au scénario
    const scenarioText = target 
        ? `<strong>${speaker.name}</strong> ${actionTexts[promoType]} <strong>${target.name}</strong> : "${promoText}"`
        : `<strong>${speaker.name}</strong> : "${promoText}"`;
    
    AppState.scenario.push({
        attacker: speaker.name,
        action: promoType,
        category: 'promo',
        target: target?.name,
        text: scenarioText,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(`🎤 ${speaker.name} prend le micro !`);
    renderScenario();
    
    // Boost de charisme/momentum pour promo
    const speakerReal = AppState.wrestlers[speaker.team].find(w => w.id === speaker.id);
    if (speakerReal) {
        speakerReal.momentum = Math.min(100, speakerReal.momentum + 15);
    }
    renderMatchTeams();
    
    modal.classList.add('active');
}

function showCatchphrasePromo(speaker) {
    const modal = document.getElementById('promoModal');
    
    // Configurer le modal
    const speakerPhoto = document.getElementById('promoSpeakerPhoto');
    if (speaker.photo) {
        speakerPhoto.src = speaker.photo;
        speakerPhoto.style.display = 'block';
    } else {
        speakerPhoto.style.display = 'none';
    }
    
    document.getElementById('promoSpeakerName').textContent = speaker.name;
    document.getElementById('promoType').textContent = '🎤 CATCHPHRASE!';
    
    // Utiliser la catchphrase du catcheur ou un texte générique
    const speakerReal = AppState.wrestlers[speaker.team].find(w => w.id === speaker.id);
    const catchphrase = speakerReal?.catchphrase || promoTemplates['promo-catchphrase'][0];
    document.getElementById('promoText').textContent = catchphrase;
    
    document.getElementById('promoTargetSection').style.display = 'none';
    
    // Options de réaction simplifiées pour catchphrase
    const reactionsDiv = document.getElementById('promoReactionOptions');
    reactionsDiv.innerHTML = `
        <button class="promo-reaction-btn positive" data-reaction="pop">
            <i class="fas fa-users"></i>
            <span>La foule explose !</span>
        </button>
        <button class="promo-reaction-btn neutral" data-reaction="mixed">
            <i class="fas fa-meh"></i>
            <span>Réaction mitigée</span>
        </button>
        <button class="promo-reaction-btn negative" data-reaction="boo">
            <i class="fas fa-thumbs-down"></i>
            <span>Huées</span>
        </button>
    `;
    
    reactionsDiv.querySelectorAll('.promo-reaction-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            handleCatchphraseReaction(this.dataset.reaction, speaker, catchphrase);
            modal.classList.remove('active');
        });
    });
    
    // Ajouter au scénario
    AppState.scenario.push({
        attacker: speaker.name,
        action: 'promo-catchphrase',
        category: 'promo',
        text: `<strong>${speaker.name}</strong> crie sa catchphrase : "${catchphrase}"`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(`🎤 ${speaker.name} : "${catchphrase}"`);
    renderScenario();
    
    modal.classList.add('active');
}

function getPromoReactionButtons(target, promoType) {
    const buttons = [];
    
    // Réponse verbale
    if (target) {
        buttons.push(`
            <button class="promo-reaction-btn respond" data-reaction="respond">
                <i class="fas fa-reply"></i>
                <span>${target.name} répond</span>
            </button>
        `);
    }
    
    // Interruption physique
    if (target) {
        buttons.push(`
            <button class="promo-reaction-btn attack" data-reaction="interrupt-attack">
                <i class="fas fa-fist-raised"></i>
                <span>${target.name} attaque !</span>
            </button>
        `);
    }
    
    // Réaction de la foule
    buttons.push(`
        <button class="promo-reaction-btn positive" data-reaction="crowd-pop">
            <i class="fas fa-users"></i>
            <span>La foule ovationne</span>
        </button>
    `);
    
    buttons.push(`
        <button class="promo-reaction-btn negative" data-reaction="crowd-boo">
            <i class="fas fa-thumbs-down"></i>
            <span>La foule hue</span>
        </button>
    `);
    
    // Ignorer
    if (target) {
        buttons.push(`
            <button class="promo-reaction-btn neutral" data-reaction="ignore">
                <i class="fas fa-eye-slash"></i>
                <span>${target.name} ignore</span>
            </button>
        `);
    }
    
    // Tension dramatique
    buttons.push(`
        <button class="promo-reaction-btn dramatic" data-reaction="silence">
            <i class="fas fa-volume-mute"></i>
            <span>Silence tendu...</span>
        </button>
    `);
    
    return buttons.join('');
}

function handlePromoReaction(reaction, speaker, target, promoType, promoText) {
    let text = '';
    
    switch (reaction) {
        case 'respond':
            showPromoResponse(speaker, target);
            return;
            
        case 'interrupt-attack':
            text = `💥 ${target.name} EN A ASSEZ et attaque ${speaker.name} !`;
            // Dégâts au speaker
            const speakerReal = AppState.wrestlers[speaker.team].find(w => w.id === speaker.id);
            if (speakerReal) {
                speakerReal.health = Math.max(0, speakerReal.health - 10);
                speakerReal.momentum = Math.max(0, speakerReal.momentum - 20);
            }
            // Boost target
            const targetReal = [...AppState.wrestlers.red, ...AppState.wrestlers.blue].find(w => w.id === target.id);
            if (targetReal) {
                targetReal.momentum = Math.min(100, targetReal.momentum + 25);
            }
            triggerImpact();
            break;
            
        case 'crowd-pop':
            text = `🎉 La foule EXPLOSE et scande le nom de ${speaker.name} !`;
            const sw = AppState.wrestlers[speaker.team].find(w => w.id === speaker.id);
            if (sw) sw.momentum = Math.min(100, sw.momentum + 20);
            break;
            
        case 'crowd-boo':
            text = `👎 Des huées massives envahissent l'arène !`;
            break;
            
        case 'ignore':
            text = `😤 ${target.name} se contente de fixer ${speaker.name} avec mépris.`;
            break;
            
        case 'silence':
            text = `🤫 Un silence pesant s'installe... La tension est palpable !`;
            break;
    }
    
    AppState.scenario.push({
        attacker: target?.name || 'Foule',
        action: reaction,
        category: 'promo-reaction',
        text: `<em>${text}</em>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(text);
    renderScenario();
    renderMatchTeams();
    updateContextualSuggestions();
}

function handleCatchphraseReaction(reaction, speaker, catchphrase) {
    let text = '';
    const speakerReal = AppState.wrestlers[speaker.team].find(w => w.id === speaker.id);
    
    switch (reaction) {
        case 'pop':
            text = `🎉 L'arène EXPLOSE ! Les fans reprennent en chœur !`;
            if (speakerReal) speakerReal.momentum = Math.min(100, speakerReal.momentum + 25);
            break;
        case 'mixed':
            text = `😐 Réaction mitigée du public...`;
            if (speakerReal) speakerReal.momentum = Math.min(100, speakerReal.momentum + 5);
            break;
        case 'boo':
            text = `👎 Une pluie de huées accueille la catchphrase !`;
            if (speakerReal) speakerReal.momentum = Math.max(0, speakerReal.momentum - 10);
            break;
    }
    
    AppState.scenario.push({
        attacker: 'Foule',
        action: reaction,
        category: 'promo-reaction',
        text: `<em>${text}</em>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(text);
    renderScenario();
    renderMatchTeams();
}

function showPromoResponse(originalSpeaker, responder) {
    const modal = document.getElementById('promoResponseModal');
    
    document.getElementById('responderName').textContent = responder.name;
    
    const responsesDiv = document.getElementById('responseOptions');
    
    // Générer des options de réponse
    const responses = [
        { id: 'agree', icon: 'fa-handshake', label: 'Accord', text: `Tu as raison, ${originalSpeaker.name}...`, type: 'positive' },
        { id: 'disagree', icon: 'fa-times', label: 'Désaccord', text: 'Tu te trompes complètement !', type: 'negative' },
        { id: 'mock', icon: 'fa-face-laugh', label: 'Moquerie', text: `Ha ! ${originalSpeaker.name}, tu me fais rire !`, type: 'negative' },
        { id: 'threat', icon: 'fa-skull', label: 'Menace', text: 'Tu vas regretter ces mots...', type: 'threat' },
        { id: 'challenge', icon: 'fa-fist-raised', label: 'Défi', text: 'Prouve-le maintenant, dans ce ring !', type: 'challenge' },
        { id: 'emotional', icon: 'fa-heart-crack', label: 'Émotion', text: 'Ces mots... tu m\'as blessé.', type: 'emotional' },
        { id: 'silence', icon: 'fa-comment-slash', label: 'Silence', text: '...', type: 'neutral' }
    ];
    
    responsesDiv.innerHTML = responses.map(r => `
        <button class="response-btn ${r.type}" data-response="${r.id}" data-text="${r.text}">
            <i class="fas ${r.icon}"></i>
            <span>${r.label}</span>
            <small>"${r.text}"</small>
        </button>
    `).join('');
    
    responsesDiv.querySelectorAll('.response-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const responseText = this.dataset.text;
            
            const text = `🎤 ${responder.name} répond : "${responseText}"`;
            
            AppState.scenario.push({
                attacker: responder.name,
                action: 'promo-response',
                category: 'promo',
                target: originalSpeaker.name,
                text: `<strong>${responder.name}</strong> répond à <strong>${originalSpeaker.name}</strong> : "${responseText}"`,
                timestamp: new Date().toLocaleTimeString()
            });
            
            // Boost momentum du répondant
            const responderReal = [...AppState.wrestlers.red, ...AppState.wrestlers.blue].find(w => w.id === responder.id);
            if (responderReal) {
                responderReal.momentum = Math.min(100, responderReal.momentum + 10);
            }
            
            addCommentary(text);
            renderScenario();
            renderMatchTeams();
            modal.classList.remove('active');
        });
    });
    
    modal.classList.add('active');
}

// ============================================
// SYSTÈME INTERACTIF DE TAUNT/SHOWMANSHIP
// ============================================

function initTauntModals() {
    const tauntModal = document.getElementById('tauntModal');
    tauntModal.addEventListener('click', (e) => {
        if (e.target === tauntModal) tauntModal.classList.remove('active');
    });
}

function handleTauntAction(action) {
    const performer = AppState.selectedWrestler;
    const modal = document.getElementById('tauntModal');
    
    // Configurer le modal
    const performerPhoto = document.getElementById('tauntPerformerPhoto');
    if (performer.photo) {
        performerPhoto.src = performer.photo;
        performerPhoto.style.display = 'block';
    } else {
        performerPhoto.style.display = 'none';
    }
    
    document.getElementById('tauntPerformerName').textContent = performer.name;
    
    const actionNames = {
        'taunt': '😤 Provocation',
        'pose': '💪 Pose Signature',
        'crowd': '🎉 Appel à la foule',
        'celebrate': '🎊 Célébration'
    };
    document.getElementById('tauntAction').textContent = actionNames[action] || action;
    
    // Description aléatoire
    const descriptions = tauntDescriptions[action] || ['fait un geste !'];
    const description = descriptions[Math.floor(Math.random() * descriptions.length)];
    document.getElementById('tauntDescription').textContent = `${performer.name} ${description}`;
    
    // Options de réaction
    const reactionsDiv = document.getElementById('tauntReactionOptions');
    reactionsDiv.innerHTML = getTauntReactionButtons(performer, action);
    
    reactionsDiv.querySelectorAll('.taunt-reaction-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            handleTauntReaction(this.dataset.reaction, performer, action);
            modal.classList.remove('active');
        });
    });
    
    // Ajouter au scénario
    AppState.scenario.push({
        attacker: performer.name,
        action: action,
        category: 'show',
        text: `<strong>${performer.name}</strong> ${description}`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(`✨ ${performer.name} ${description}`);
    renderScenario();
    
    modal.classList.add('active');
}

function getTauntReactionButtons(performer, action) {
    const opponents = [...AppState.wrestlers.red, ...AppState.wrestlers.blue]
        .filter(w => w.id !== performer.id);
    
    let buttons = [];
    
    // Réaction positive de la foule
    buttons.push(`
        <button class="taunt-reaction-btn positive" data-reaction="crowd-love">
            <i class="fas fa-heart"></i>
            <span>La foule adore !</span>
        </button>
    `);
    
    // Réaction négative de la foule
    buttons.push(`
        <button class="taunt-reaction-btn negative" data-reaction="crowd-hate">
            <i class="fas fa-angry"></i>
            <span>La foule déteste !</span>
        </button>
    `);
    
    // Boost de momentum
    buttons.push(`
        <button class="taunt-reaction-btn momentum" data-reaction="momentum-boost">
            <i class="fas fa-fire"></i>
            <span>MOMENTUM BOOST !</span>
        </button>
    `);
    
    // Un adversaire attaque
    if (opponents.length > 0) {
        const randomOpponent = opponents[Math.floor(Math.random() * opponents.length)];
        buttons.push(`
            <button class="taunt-reaction-btn attack" data-reaction="opponent-attack" data-opponent="${randomOpponent.id}">
                <i class="fas fa-fist-raised"></i>
                <span>${randomOpponent.name} en profite pour attaquer !</span>
            </button>
        `);
    }
    
    // Rien ne se passe
    buttons.push(`
        <button class="taunt-reaction-btn neutral" data-reaction="nothing">
            <i class="fas fa-minus"></i>
            <span>Sans conséquence</span>
        </button>
    `);
    
    return buttons.join('');
}

function handleTauntReaction(reaction, performer, action) {
    let text = '';
    const performerReal = AppState.wrestlers[performer.team].find(w => w.id === performer.id);
    
    switch (reaction) {
        case 'crowd-love':
            text = `❤️ Le public scande le nom de ${performer.name} !`;
            if (performerReal) performerReal.momentum = Math.min(100, performerReal.momentum + 20);
            break;
            
        case 'crowd-hate':
            text = `😡 Des huées retentissent dans l'arène !`;
            if (performerReal) performerReal.momentum = Math.max(0, performerReal.momentum - 5);
            break;
            
        case 'momentum-boost':
            text = `🔥 ${performer.name} est ON FIRE ! MOMENTUM AU MAX !`;
            if (performerReal) performerReal.momentum = 100;
            showSpecialMove(performer.name, 'MOMENTUM MAX!');
            break;
            
        case 'opponent-attack':
            const opponentId = event.target.closest('.taunt-reaction-btn').dataset.opponent;
            const opponent = [...AppState.wrestlers.red, ...AppState.wrestlers.blue].find(w => w.id === opponentId);
            if (opponent) {
                text = `💥 ${opponent.name} attaque ${performer.name} par surprise !`;
                if (performerReal) {
                    performerReal.health = Math.max(0, performerReal.health - 15);
                    performerReal.momentum = Math.max(0, performerReal.momentum - 15);
                }
                triggerImpact();
            }
            break;
            
        case 'nothing':
            text = `La provocation reste sans effet...`;
            break;
    }
    
    AppState.scenario.push({
        attacker: 'Réaction',
        action: reaction,
        category: 'show-reaction',
        text: `<em>${text}</em>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(text);
    renderScenario();
    renderMatchTeams();
    updateContextualSuggestions();
}

// ============================================
// SYSTÈME D'ATTAQUES SPÉCIALES
// ============================================

function initAttackModals() {
    const attackModal = document.getElementById('attackModal');
    attackModal.addEventListener('click', (e) => {
        if (e.target === attackModal) attackModal.classList.remove('active');
    });
}

function handleSpecialAttack(action) {
    // Montrer le modal de sélection de cible
    AppState.currentAction = { action, category: 'attack' };
    
    const modal = document.getElementById('targetModal');
    const list = document.getElementById('targetsList');
    const preview = document.getElementById('actionPreview').querySelector('.action-name');
    
    const attackNames = {
        'sneak-attack': '🥷 ATTAQUE SURPRISE',
        'interference': '⚡ INTERFÉRENCE',
        'betray': '💔 TRAHISON'
    };
    
    preview.textContent = attackNames[action] || action;
    
    // Pour betray, montrer uniquement les coéquipiers
    let targets;
    if (action === 'betray') {
        targets = AppState.wrestlers[AppState.selectedWrestler.team]
            .filter(w => w.id !== AppState.selectedWrestler.id);
        
        if (targets.length === 0) {
            addCommentary("⚠️ Aucun coéquipier à trahir !");
            return;
        }
    } else {
        targets = [...AppState.wrestlers.red, ...AppState.wrestlers.blue]
            .filter(w => w.id !== AppState.selectedWrestler.id);
    }
    
    list.innerHTML = targets.map(w => {
        const team = AppState.wrestlers.red.find(r => r.id === w.id) ? 'red' : 'blue';
        return `
            <div class="target-option ${team}" data-id="${w.id}" data-team="${team}">
                <div class="target-photo">
                    ${w.photo ? `<img src="${w.photo}" alt="${w.name}">` : '<i class="fas fa-user"></i>'}
                </div>
                <div class="target-info">
                    <span class="target-name">${w.name}</span>
                    <span class="target-health">❤️ ${w.health}%</span>
                </div>
            </div>
        `;
    }).join('');
    
    list.querySelectorAll('.target-option').forEach(opt => {
        opt.addEventListener('click', function() {
            const target = AppState.wrestlers[this.dataset.team].find(w => w.id === this.dataset.id);
            modal.classList.remove('active');
            showAttackModal(AppState.currentAction.action, target);
        });
    });
    
    modal.classList.add('active');
    
    document.getElementById('closeTargetModal').onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('active'); };
}

function showAttackModal(action, victim) {
    const modal = document.getElementById('attackModal');
    const attacker = AppState.selectedWrestler;
    
    const attackTitles = {
        'sneak-attack': '🥷 ATTAQUE SURPRISE !',
        'interference': '⚡ INTERFÉRENCE !',
        'betray': '💔 TRAHISON !'
    };
    document.getElementById('attackTitle').textContent = attackTitles[action] || 'ATTAQUE !';
    
    // Photos
    const attackerPhoto = document.getElementById('attackerPhoto');
    if (attacker.photo) {
        attackerPhoto.src = attacker.photo;
        attackerPhoto.style.display = 'block';
    } else {
        attackerPhoto.style.display = 'none';
    }
    document.getElementById('attackerName').textContent = attacker.name;
    
    const victimPhoto = document.getElementById('victimPhoto');
    if (victim.photo) {
        victimPhoto.src = victim.photo;
        victimPhoto.style.display = 'block';
    } else {
        victimPhoto.style.display = 'none';
    }
    document.getElementById('victimName').textContent = victim.name;
    
    // Description
    const descriptions = attackDescriptions[action] || ['attaque !'];
    const description = `${attacker.name} ${descriptions[Math.floor(Math.random() * descriptions.length)]}`;
    document.getElementById('attackDescription').textContent = description;
    
    // Options de réaction
    const reactionsDiv = document.getElementById('attackReactionOptions');
    reactionsDiv.innerHTML = getAttackReactionButtons(attacker, victim, action);
    
    reactionsDiv.querySelectorAll('.attack-reaction-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            handleAttackReaction(this.dataset.reaction, attacker, victim, action);
            modal.classList.remove('active');
        });
    });
    
    // Ajouter au scénario
    AppState.scenario.push({
        attacker: attacker.name,
        action: action,
        category: 'attack',
        target: victim.name,
        text: `<strong class="attack-highlight">${description}</strong>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(`⚠️ ${description}`);
    renderScenario();
    triggerImpact();
    
    modal.classList.add('active');
}

function getAttackReactionButtons(attacker, victim, action) {
    let buttons = [];
    
    // Dégâts majeurs
    buttons.push(`
        <button class="attack-reaction-btn devastating" data-reaction="devastating">
            <i class="fas fa-skull"></i>
            <span>Dégâts dévastateurs !</span>
            <small>${victim.name} est sonné</small>
        </button>
    `);
    
    // Victime résiste
    buttons.push(`
        <button class="attack-reaction-btn resist" data-reaction="resist">
            <i class="fas fa-shield"></i>
            <span>${victim.name} résiste !</span>
            <small>L'attaque est partiellement bloquée</small>
        </button>
    `);
    
    // Contre-attaque
    buttons.push(`
        <button class="attack-reaction-btn counter" data-reaction="counter">
            <i class="fas fa-exchange-alt"></i>
            <span>Contre-attaque !</span>
            <small>${victim.name} retourne la situation</small>
        </button>
    `);
    
    // Pour trahison - réaction spéciale
    if (action === 'betray') {
        buttons.push(`
            <button class="attack-reaction-btn emotional" data-reaction="betrayal-shock">
                <i class="fas fa-heart-crack"></i>
                <span>Choc et stupeur !</span>
                <small>L'arène est sous le choc</small>
            </button>
        `);
    }
    
    // Intervention d'un tiers
    const others = [...AppState.wrestlers.red, ...AppState.wrestlers.blue]
        .filter(w => w.id !== attacker.id && w.id !== victim.id);
    
    if (others.length > 0) {
        const helper = others[0];
        buttons.push(`
            <button class="attack-reaction-btn help" data-reaction="help" data-helper="${helper.id}">
                <i class="fas fa-hands-helping"></i>
                <span>${helper.name} intervient !</span>
                <small>Un sauvetage inattendu</small>
            </button>
        `);
    }
    
    return buttons.join('');
}

function handleAttackReaction(reaction, attacker, victim, action) {
    let text = '';
    const victimReal = [...AppState.wrestlers.red, ...AppState.wrestlers.blue].find(w => w.id === victim.id);
    const attackerReal = AppState.wrestlers[attacker.team].find(w => w.id === attacker.id);
    
    switch (reaction) {
        case 'devastating':
            text = `💀 ${victim.name} est complètement DÉTRUIT par cette attaque !`;
            if (victimReal) {
                victimReal.health = Math.max(0, victimReal.health - 35);
                victimReal.momentum = Math.max(0, victimReal.momentum - 30);
            }
            if (attackerReal) {
                attackerReal.momentum = Math.min(100, attackerReal.momentum + 25);
            }
            break;
            
        case 'resist':
            text = `💪 ${victim.name} absorbe le coup et tient bon !`;
            if (victimReal) {
                victimReal.health = Math.max(0, victimReal.health - 10);
            }
            break;
            
        case 'counter':
            text = `🔄 ${victim.name} CONTRE et retourne l'attaque contre ${attacker.name} !`;
            if (attackerReal) {
                attackerReal.health = Math.max(0, attackerReal.health - 15);
                attackerReal.momentum = Math.max(0, attackerReal.momentum - 15);
            }
            if (victimReal) {
                victimReal.momentum = Math.min(100, victimReal.momentum + 20);
            }
            break;
            
        case 'betrayal-shock':
            text = `😱 L'ARÈNE EST SOUS LE CHOC ! Cette trahison restera dans les mémoires !`;
            if (victimReal) {
                victimReal.health = Math.max(0, victimReal.health - 25);
                victimReal.momentum = 0;
            }
            if (attackerReal) {
                // Change le type du traître en heel
                attackerReal.type = 'heel';
                attackerReal.momentum = Math.min(100, attackerReal.momentum + 30);
            }
            showSpecialMove(attacker.name, '💔 TRAHISON !');
            break;
            
        case 'help':
            const helperId = event.target.closest('.attack-reaction-btn').dataset.helper;
            const helper = [...AppState.wrestlers.red, ...AppState.wrestlers.blue].find(w => w.id === helperId);
            if (helper) {
                text = `🦸 ${helper.name} INTERVIENT pour sauver ${victim.name} !`;
                if (victimReal) {
                    victimReal.health = Math.max(0, victimReal.health - 10);
                }
            }
            break;
    }
    
    AppState.scenario.push({
        attacker: 'Conséquence',
        action: reaction,
        category: 'attack-reaction',
        text: `<em>${text}</em>`,
        timestamp: new Date().toLocaleTimeString()
    });
    
    addCommentary(text);
    renderScenario();
    renderMatchTeams();
    updateContextualSuggestions();
}

// ============================================
// AMÉLIORATION : Catchphrase dans saveWrestler
// ============================================

// Patch pour sauvegarder la catchphrase
const originalSaveWrestler = saveWrestler;
saveWrestler = function() {
    if (!currentEditingWrestler) return;
    const { team, id } = currentEditingWrestler;
    const wrestler = AppState.wrestlers[team].find(w => w.id === id);
    if (!wrestler) return;
    
    wrestler.name = document.getElementById('wrestlerName').value.trim() || 'Catcheur';
    wrestler.nickname = document.getElementById('wrestlerNickname').value.trim();
    wrestler.type = document.getElementById('wrestlerType').value;
    wrestler.finisher = document.getElementById('wrestlerFinisher').value.trim() || 'Finisher';
    wrestler.catchphrase = document.getElementById('wrestlerCatchphrase')?.value.trim() || '';
    
    const img = document.getElementById('photoPreview').querySelector('img');
    wrestler.photo = img ? img.src : document.getElementById('photoUrl').value.trim();
    
    wrestler.stats = {
        strength: parseInt(document.getElementById('statStrength').value) || 75,
        speed: parseInt(document.getElementById('statSpeed').value) || 75,
        technique: parseInt(document.getElementById('statTechnique').value) || 75,
        charisma: parseInt(document.getElementById('statCharisma').value) || 75
    };
    
    document.getElementById('wrestlerModal').classList.remove('active');
    renderSetupTeams();
    if (document.getElementById('match-screen').classList.contains('active')) renderMatchTeams();
};

console.log('🤼 Wrestling Manager v3.0 - Full Interactive System loaded!');
