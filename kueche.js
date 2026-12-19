// === TAGESUHR, KUNDEN, ZEITUNGSFRITZE, KÜCHE & FEIERABEND-ABRECHNUNG ===

let currentCustomer = null;
let customerTimer = null;
let clockTimer = null;
let currentMinutes = 600; // Startet bei 10:00 Uhr

let dayStats = {
    einnahmen: 0,
    ausgaben: 0,
    kundenBedient: 0,
    kommentare: []
};

let kitchenState = {
    selectedSlot: 0,
    slots: [
        { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null },
        { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null }
    ],
    oven: { active: false, fromSlot: 0, pizzaData: null, stage: 'off', timer: null }
};

// --- 1. TAGESUHR (10:00 BIS 22:00 UHR) ---
function formatClock(totalMins) {
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} Uhr`;
}

function updateClockHUD() {
    const t = formatClock(currentMinutes);
    const c1 = document.getElementById('in-hud-clock');
    const c2 = document.getElementById('k-hud-clock');
    if (c1) c1.textContent = t;
    if (c2) c2.textContent = t;
}

function startDayClock() {
    if (clockTimer) clearInterval(clockTimer);
    updateClockHUD();

    clockTimer = setInterval(() => {
        if (!istOffen) return;
        currentMinutes += 10;
        updateClockHUD();

        if (currentMinutes >= 1320) {
            clearInterval(clockTimer);
            triggerFeierabend();
        }
    }, 1500);
}

// --- 2. KUNDEN & ZEITUNGSFRITZE ---
const KUNDEN_NAMEN = ['Lukas', 'Sarah', 'Mehmet', 'Anna', 'Tim', 'Elena', 'Jonas', 'Fatima', 'Kevin', 'Laura'];
const KUNDEN_FARBEN = ['#2980b9', '#8e44ad', '#16a085', '#d35400', '#c0392b', '#2c3e50'];

function scheduleNextCustomer() {
    if (customerTimer) clearTimeout(customerTimer);
    if (!istOffen || currentMinutes >= 1320) return;

    customerTimer = setTimeout(() => {
        if (istOffen && !currentCustomer && currentMinutes < 1320 && document.getElementById('interior-screen').style.display === 'flex') {
            spawnCustomer();
        }
    }, 1000);
}

function spawnCustomer() {
    if (currentMinutes >= 1320) return;

    if (saveData.neueLizenzGekauft && dayStats.kundenBedient === 0) {
        saveData.neueLizenzGekauft = false;
        speichereLokal();

        const lizenzName = saveData.letzteLizenzName || 'neue Spezialität';
        const reporterText = `„Guten Morgen! Ich bin vom Stadtanzeiger. In der ganzen Stadt spricht man schon über deinen Imbiss – aktuell stehst du auf Platz #${saveData.ranking}! Dass du dir jetzt die Lizenz für ‚${lizenzName}‘ geholt hast, war längst überfällig! Die Konkurrenz drüben kocht noch mit Standard-Ware, während die Leute hier sagen: ‚Endlich mal jemand, der auf echte Qualität setzt!‘ Das wird deinen Ruf gewaltig nach oben treiben!“`;

        currentCustomer = {
            isReporter: true,
            name: 'Zeitungsfritze (Stadtanzeiger)',
            color: '#7f8c8d',
            order: { title: 'Interview & Stadt-News', text: reporterText, price: 0 }
        };

        showCustomerDialog(true);
        return;
    }

    const name = KUNDEN_NAMEN[Math.floor(Math.random() * KUNDEN_NAMEN.length)];
    const color = KUNDEN_FARBEN[Math.floor(Math.random() * KUNDEN_FARBEN.length)];
    const qualitaetBonus = typeof berechneQualitaetsBonus === 'function' ? berechneQualitaetsBonus() : 0;

    const orders = [
        {
            title: 'Pizza Salami (normal gebacken)',
            text: '„Hallo! Ich hätte gerne eine Pizza Salami – bitte normal gebacken (grünes Licht).“',
            dish: 'pizza',
            bakeTarget: 'green',
            price: 8.50 + qualitaetBonus
        },
        {
            title: 'Pizza Salami (gut durchgebacken)',
            text: '„Hi! Für mich bitte eine Pizza Salami, schön kross und gut durchgebacken (gelbes Licht)!“',
            dish: 'pizza',
            bakeTarget: 'yellow',
            price: 9.00 + qualitaetBonus
        },
        {
            title: 'Döner Kebab mit Kräutersoße',
            text: '„Guten Tag! Einmal einen frischen Döner mit Kräutersoße bitte!“',
            dish: 'doener',
            bakeTarget: null,
            price: 7.00 + qualitaetBonus
        }
    ];

    currentCustomer = {
        isReporter: false,
        name: name,
        color: color,
        order: orders[Math.floor(Math.random() * orders.length)]
    };

    showCustomerDialog(false);
}

function showCustomerDialog(isReporter) {
    const layer = document.getElementById('customer-layer');
    if (!layer) return;
    document.getElementById('cust-coat').setAttribute('fill', currentCustomer.color);
    document.getElementById('cust-name').textContent = isReporter ? currentCustomer.name : `${currentCustomer.name} bestellt:`;
    document.getElementById('cust-text').textContent = currentCustomer.order.text;

    const btn = document.getElementById('cust-action-btn');
    if (isReporter) {
        btn.textContent = 'Danke für den Bericht!';
        btn.onclick = dismissReporter;
    } else {
        btn.textContent = 'Bestellung annehmen';
        btn.onclick = acceptCustomerOrder;
    }
    layer.style.display = 'flex';
}

function dismissReporter() {
    document.getElementById('customer-layer').style.display = 'none';
    currentCustomer = null;
    scheduleNextCustomer();
}

function acceptCustomerOrder() {
    if (!currentCustomer || currentCustomer.isReporter || isTransitioning) return;
    isTransitioning = true;

    const curtain = document.getElementById('fade-curtain');
    curtain.classList.add('active');

    setTimeout(() => {
        document.getElementById('interior-screen').style.display = 'none';
        document.getElementById('kitchen-screen').style.display = 'flex';
        resetKitchenSlots();
        renderKitchenUI();

        setTimeout(() => {
            curtain.classList.remove('active');
            isTransitioning = false;
        }, 150);
    }, 800);
}

// --- 3. FEIERABEND UM 22:00 UHR ---
function triggerFeierabend() {
    if (customerTimer) clearTimeout(customerTimer);
    istOffen = false;
    currentCustomer = null;

    document.getElementById('kitchen-screen').style.display = 'none';
    document.getElementById('customer-layer').style.display = 'none';
    document.getElementById('interior-screen').style.display = 'flex';

    const lightsOut = document.getElementById('lights-out-overlay');
    lightsOut.classList.add('active');

    setTimeout(() => {
        document.getElementById('interior-screen').style.display = 'none';
        renderFeierabendSummary();
        document.getElementById('summary-screen').style.display = 'flex';

        setTimeout(() => {
            lightsOut.classList.remove('active');
        }, 200);
    }, 2200);
}

function renderFeierabendSummary() {
    const gewinn = dayStats.einnahmen - dayStats.ausgaben;
    document.getElementById('sum-day').textContent = saveData.tag;
    document.getElementById('sum-customers').textContent = dayStats.kundenBedient;
    document.getElementById('sum-income').textContent = dayStats.einnahmen.toFixed(2).replace('.', ',') + ' €';
    document.getElementById('sum-expenses').textContent = dayStats.ausgaben.toFixed(2).replace('.', ',') + ' €';

    const profitEl = document.getElementById('sum-profit');
    profitEl.textContent = (gewinn >= 0 ? '+' : '') + gewinn.toFixed(2).replace('.', ',') + ' €';
    profitEl.style.color = gewinn >= 0 ? '#27ae60' : '#c0392b';

    document.getElementById('sum-rank').textContent = '#' + saveData.ranking;
    document.getElementById('sum-money').textContent = saveData.geld.toFixed(2).replace('.', ',') + ' €';

    const list = document.getElementById('sum-comments-list');
    list.innerHTML = '';
    if (dayStats.kommentare.length === 0) {
        list.innerHTML = '<div class="comment-card">Heute wurden noch keine Gästekommentare abgegeben.</div>';
    } else {
        dayStats.kommentare.forEach(k => {
            const div = document.createElement('div');
            div.className = 'comment-card';
            div.innerHTML = `<strong>${k.name}:</strong> „${k.text}“`;
            list.appendChild(div);
        });
    }
}

function startNextDayFromSummary() {
    if (isTransitioning) return;
    isTransitioning = true;
    const curtain = document.getElementById('fade-curtain');
    curtain.classList.add('active');

    setTimeout(() => {
        saveData.tag += 1;
        currentMinutes = 600;
        dayStats = { einnahmen: 0, ausgaben: 0, kundenBedient: 0, kommentare: [] };
        speichereLokal();

        document.getElementById('summary-screen').style.display = 'none';
        document.getElementById('street-screen').style.display = 'flex';
        updateAllUI();

        setTimeout(() => {
            curtain.classList.remove('active');
            isTransitioning = false;
        }, 150);
    }, 900);
}

// --- 4. KÜCHEN-LOGIK ---
function resetKitchenSlots() {
    if (kitchenState.oven.timer) clearTimeout(kitchenState.oven.timer);
    kitchenState.selectedSlot = 0;
    kitchenState.slots = [
        { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null },
        { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null }
    ];
    kitchenState.oven = { active: false, fromSlot: 0, pizzaData: null, stage: 'off', timer: null };
}

function clickWorkSlot(idx) {
    kitchenState.selectedSlot = idx;
    const slot = kitchenState.slots[idx];
    if (slot.type === 'pizza' && !slot.rolled) slot.rolled = true;
    renderKitchenUI();
}

function takeDoughBall() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== null) { alert('Diese Arbeitsfläche ist schon belegt!'); return; }
    slot.type = 'pizza'; slot.rolled = false; slot.sauce = null; slot.cheese = false; slot.toppings = []; slot.baked = null;
    renderKitchenUI();
}

function takeFlatbread() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== null) { alert('Diese Arbeitsfläche ist schon belegt!'); return; }
    slot.type = 'doener'; slot.rolled = true; slot.sauce = null; slot.toppings = [];
    renderKitchenUI();
}

function addPizzaSauce() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== 'pizza' || !slot.rolled) { alert('Lege erst einen Teigball auf die Fläche und tippe ihn zum Ausrollen an!'); return; }
    slot.sauce = 'tomate'; slot.cheese = true;
    renderKitchenUI();
}

function addHerbSauce() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== 'doener') { alert('Kräutersoße kommt auf das Fladenbrot für den Döner!'); return; }
    slot.sauce = 'kraeuter';
    renderKitchenUI();
}

function addSpitMeat(spitType) {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== 'doener') { alert('Nimm zuerst ein Fladenbrot aus dem Kasten links!'); return; }
    if (!slot.toppings.includes(spitType)) slot.toppings.push(spitType);
    renderKitchenUI();
}

function addIngredientBox(ingId) {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (!slot.type || (slot.type === 'pizza' && !slot.rolled)) { alert('Rolle zuerst den Teig aus oder nimm ein Fladenbrot!'); return; }
    if (!slot.toppings.includes(ingId)) slot.toppings.push(ingId);
    renderKitchenUI();
}

function clearWorkSlot(idx) {
    kitchenState.slots[idx] = { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null };
    renderKitchenUI();
}

function sendPizzaToOven() {
    const idx = kitchenState.selectedSlot;
    const slot = kitchenState.slots[idx];
    if (slot.type !== 'pizza' || !slot.rolled || !slot.sauce) { alert('Belege die Pizza zuerst mit Pizzasoße!'); return; }
    if (kitchenState.oven.active) { alert('Im Ofen backt schon eine Pizza!'); return; }

    kitchenState.oven.active = true;
    kitchenState.oven.fromSlot = idx;
    kitchenState.oven.pizzaData = JSON.parse(JSON.stringify(slot));
    kitchenState.oven.stage = 'heating';
    kitchenState.slots[idx] = { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null };
    renderKitchenUI();

    kitchenState.oven.timer = setTimeout(() => {
        if (!kitchenState.oven.active) return;
        kitchenState.oven.stage = 'green';
        renderKitchenUI();

        kitchenState.oven.timer = setTimeout(() => {
            if (!kitchenState.oven.active) return;
            kitchenState.oven.stage = 'yellow';
            renderKitchenUI();

            kitchenState.oven.timer = setTimeout(() => {
                if (!kitchenState.oven.active) return;
                kitchenState.oven.stage = 'red';
                renderKitchenUI();
            }, 3500);
        }, 3500);
    }, 3000);
}

function takePizzaFromOven() {
    if (!kitchenState.oven.active) return;
    if (kitchenState.oven.stage === 'heating') { alert('Die Pizza ist noch nicht fertig! Warte auf das grüne Licht.'); return; }
    if (kitchenState.oven.timer) clearTimeout(kitchenState.oven.timer);

    let targetIdx = kitchenState.oven.fromSlot;
    if (kitchenState.slots[targetIdx].type !== null) targetIdx = targetIdx === 0 ? 1 : 0;

    const finishedPizza = kitchenState.oven.pizzaData;
    finishedPizza.baked = kitchenState.oven.stage;
    kitchenState.slots[targetIdx] = finishedPizza;
    kitchenState.selectedSlot = targetIdx;
    kitchenState.oven = { active: false, fromSlot: 0, pizzaData: null, stage: 'off', timer: null };
    renderKitchenUI();
}

function serveOrderToCustomer() {
    if (!currentCustomer) return;
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    const order = currentCustomer.order;

    if (!slot.type) { alert('Auf der ausgewählten Arbeitsfläche liegt nichts!'); return; }

    let earned = order.price;
    let feedback = 'Super lecker, vielen Dank!';
    let rankChange = 0;

    if (order.dish === 'pizza') {
        if (slot.type !== 'pizza' || !slot.baked) { alert('Die Pizza muss erst in den Ofen!'); return; }
        if (slot.baked === 'red') {
            earned = 0;
            feedback = 'Oh nein, die Pizza ist komplett verbrannt! Nie wieder!';
            rankChange = 1;
        } else if (slot.baked !== order.bakeTarget) {
            earned = Math.round(order.price * 0.6 * 100) / 100;
            feedback = 'Schmeckt ganz okay, aber der Backgrad war nicht wie bestellt.';
        } else {
            earned += 1.50;
            feedback = 'Perfekt gebacken! Genau so liebe ich meine Pizza!';
            rankChange = -1;
        }
    } else if (order.dish === 'doener') {
        if (slot.type !== 'doener' || slot.toppings.length === 0 || !slot.sauce) { alert('Auf den Döner gehören noch Fleisch und Kräutersoße!'); return; }
        earned += 1.00;
        feedback = 'Richtig saftiger Döner, ich komme wieder!';
        rankChange = -1;
    }

    saveData.geld += earned;
    dayStats.einnahmen += earned;
    dayStats.kundenBedient += 1;
    dayStats.kommentare.unshift({ name: currentCustomer.name, text: feedback });

    saveData.ranking = Math.max(1, Math.min(15, saveData.ranking + rankChange));
    if (!saveData.alleKommentare) saveData.alleKommentare = [];
    saveData.alleKommentare.unshift({ name: currentCustomer.name, text: feedback });
    if (saveData.alleKommentare.length > 10) saveData.alleKommentare.pop();

    speichereLokal();

    isTransitioning = true;
    const curtain = document.getElementById('fade-curtain');
    curtain.classList.add('active');

    setTimeout(() => {
        document.getElementById('kitchen-screen').style.display = 'none';
        document.getElementById('interior-screen').style.display = 'flex';
        document.getElementById('customer-layer').style.display = 'none';
        currentCustomer = null;
        updateAllUI();

        setTimeout(() => {
            curtain.classList.remove('active');
            isTransitioning = false;
            if (currentMinutes < 1320) scheduleNextCustomer();
        }, 150);
    }, 800);
}

function renderKitchenUI() {
    if (!currentCustomer) return;
    document.getElementById('k-order-badge').textContent = `${currentCustomer.name}: ${currentCustomer.order.title}`;
    document.getElementById('k-money').textContent = saveData.geld.toFixed(2).replace('.', ',') + ' €';
    updateClockHUD();

    const boxesContainer = document.getElementById('unlocked-ingredient-boxes');
    boxesContainer.innerHTML = '';
    KRAEUTER_BELAEGE.forEach(item => {
        if (saveData.lizenzen.includes(item.id)) {
            const box = document.createElement('div');
            box.className = 'ing-crate';
            box.onclick = () => addIngredientBox(item.id);
            box.innerHTML = `<span>🥩</span><small>${item.name}</small>`;
            boxesContainer.appendChild(box);
        }
    });

    [0, 1].forEach(idx => {
        const el = document.getElementById('work-slot-' + idx);
        const slot = kitchenState.slots[idx];
        el.classList.toggle('selected', kitchenState.selectedSlot === idx);

        if (!slot.type) {
            el.innerHTML = `<span class="slot-hint">Fläche ${idx + 1}<br>(Leer)</span>`;
        } else if (slot.type === 'pizza') {
            if (!slot.rolled) {
                el.innerHTML = `<div class="dough-ball"></div><span class="slot-label">Antippen zum Ausrollen</span>`;
            } else {
                let steamHtml = slot.baked ? `<div class="steam-lines">♨️ ♨️ ♨️</div>` : '';
                let brownSpots = '';
                if (slot.baked === 'green') brownSpots = `<div class="brown-spot s1"></div><div class="brown-spot s2"></div>`;
                else if (slot.baked === 'yellow') brownSpots = `<div class="brown-spot s1"></div><div class="brown-spot s2"></div><div class="brown-spot s3"></div><div class="brown-spot s4"></div>`;
                else if (slot.baked === 'red') brownSpots = `<div class="burnt-overlay">VERBRANNT</div>`;
                const toppingsHtml = slot.toppings.map(() => `<div class="salami-slice"></div>`).join('');
                el.innerHTML = `${steamHtml}<div class="pizza-base ${slot.sauce ? 'with-sauce' : ''}">${toppingsHtml}${brownSpots}</div><button class="slot-trash" onclick="event.stopPropagation(); clearWorkSlot(${idx})">✕</button>`;
            }
        } else if (slot.type === 'doener') {
            const hasMeat = slot.toppings.length > 0;
            const hasSauce = slot.sauce === 'kraeuter';
            el.innerHTML = `<div class="doener-bread">${hasMeat ? '<div class="doener-meat"></div>' : ''}${hasSauce ? '<div class="doener-sauce"></div>' : ''}</div><span class="slot-label">Döner (${hasMeat ? 'Fleisch ✓' : 'kein Fleisch'}, ${hasSauce ? 'Soße ✓' : 'keine Soße'})</span><button class="slot-trash" onclick="event.stopPropagation(); clearWorkSlot(${idx})">✕</button>`;
        }
    });

    const activeSlot = kitchenState.slots[kitchenState.selectedSlot];
    const ovenBtn = document.getElementById('to-oven-btn');
    ovenBtn.style.display = (activeSlot.type === 'pizza' && activeSlot.rolled && activeSlot.sauce && !activeSlot.baked && !kitchenState.oven.active) ? 'inline-block' : 'none';

    document.getElementById('light-green').classList.toggle('on', kitchenState.oven.stage === 'green');
    document.getElementById('light-yellow').classList.toggle('on', kitchenState.oven.stage === 'yellow');
    document.getElementById('light-red').classList.toggle('on', kitchenState.oven.stage === 'red');
    document.getElementById('oven-status-text').textContent =
        !kitchenState.oven.active ? 'Ofen frei' :
        kitchenState.oven.stage === 'heating' ? 'Backt...' :
        kitchenState.oven.stage === 'green' ? 'GRÜN: Fertig! (Antippen)' :
        kitchenState.oven.stage === 'yellow' ? 'GELB: Gut durch! (Antippen)' : 'ROT: Verbrannt!';
}
