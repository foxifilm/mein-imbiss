// === TAGESUHR, KUNDEN, ZEITUNGSFRITZE, CARTOON-KÜCHE & FEIERABEND ===

let currentCustomer = null;
let customerTimer = null;
let clockTimer = null;
let currentMinutes = 600; // 10:00 Uhr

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

// Cartoon-CSS automatisch in die Seite einfügen
(function injectCartoonKitchenStyles() {
    const style = document.createElement('style');
    style.textContent = `
        #kitchen-screen {
            background: linear-gradient(180deg, #f5f6fa 0%, #dcdde1 56%, #7f8c8d 56%) !important;
        }
        .cartoon-kitchen-stage {
            width: 100%;
            height: calc(100% - 34px);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            position: relative;
        }
        /* Obere Reihe: Steinofen links, Zutaten-Schalen Mitte, Fritteuse & Drehspieß rechts */
        .ck-top {
            width: 100%;
            height: 56%;
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            padding: 6px 10px 0 10px;
            gap: 8px;
        }
        /* Gemauerter Stein-Pizzaofen (Cartoon) */
        .ck-oven {
            width: 215px;
            height: 98%;
            background: linear-gradient(180deg, #e5b887 0%, #c89666 100%);
            border: 4px solid #2c1e16;
            border-bottom: none;
            border-radius: 95px 95px 6px 6px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            padding: 8px 10px 0 10px;
            cursor: pointer;
            box-shadow: inset -10px 0 18px rgba(0,0,0,0.25), 0 4px 10px rgba(0,0,0,0.3);
            position: relative;
        }
        .ck-oven-chimney {
            position: absolute;
            top: -12px;
            width: 54px;
            height: 16px;
            background: repeating-linear-gradient(90deg, #c0392b, #c0392b 16px, #a93226 16px, #a93226 32px);
            border: 3px solid #2c1e16;
            border-radius: 4px;
        }
        .ck-oven-lights {
            display: flex;
            gap: 8px;
            background: #2c1e16;
            padding: 4px 10px;
            border-radius: 14px;
            margin-top: 6px;
            z-index: 3;
        }
        .ck-oven-arch {
            width: 84%;
            height: 58%;
            background: radial-gradient(circle at 50% 80%, #ff9f43 0%, #ee5253 45%, #2c1e16 85%);
            border: 7px solid #b33939;
            border-bottom: none;
            border-radius: 75px 75px 0 0;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            align-items: center;
            padding-bottom: 6px;
            box-shadow: inset 0 8px 18px #000;
            position: relative;
            overflow: hidden;
        }
        .ck-oven-fire {
            position: absolute;
            bottom: 4px;
            width: 75%;
            height: 28px;
            background: radial-gradient(circle, #fff200 10%, #ff9f43 50%, transparent 75%);
            border-radius: 50%;
            animation: flickerFire 0.8s infinite alternate;
        }
        @keyframes flickerFire { from { transform: scale(0.95); opacity: 0.85; } to { transform: scale(1.06); opacity: 1; } }
        .ck-oven-label {
            background: rgba(0,0,0,0.75);
            color: #fff;
            font-size: 0.7rem;
            font-weight: bold;
            padding: 2px 8px;
            border-radius: 8px;
            z-index: 3;
        }

        /* Mitte oben: Soßen-Flaschen & Edelstahl-Zutatenschalen */
        .ck-center-supplies {
            flex: 1;
            height: 92%;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            gap: 6px;
        }
        .ck-bottles-bar {
            display: flex;
            gap: 8px;
            align-items: flex-end;
        }
        .ck-bottle {
            padding: 6px 12px;
            border: 3px solid #2c1e16;
            border-radius: 10px 10px 6px 6px;
            font-weight: 900;
            font-size: 0.75rem;
            color: #fff;
            cursor: pointer;
            box-shadow: 0 3px 0 #2c1e16;
        }
        .ck-trays-rack {
            background: linear-gradient(180deg, #bdc3c7 0%, #95a5a6 100%);
            border: 4px solid #2c3e50;
            border-radius: 8px;
            padding: 6px;
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            min-height: 54px;
            align-items: center;
        }
        .ck-tray {
            background: #ecf0f1;
            border: 3px solid #34495e;
            border-radius: 6px;
            padding: 4px 8px;
            font-size: 0.72rem;
            font-weight: bold;
            color: #2c3e50;
            cursor: pointer;
            box-shadow: inset 0 -3px 0 #bdc3c7;
        }
        .ck-tray:active { transform: scale(0.95); }

        /* Rechts oben: Doppel-Fritteuse & Glühender Drehspieß-Grill */
        .ck-right-machines {
            display: flex;
            align-items: flex-end;
            gap: 8px;
            height: 96%;
        }
        .ck-fryer {
            width: 118px;
            height: 76%;
            background: linear-gradient(180deg, #dcdde1 0%, #95a5a6 100%);
            border: 4px solid #2c3e50;
            border-bottom: none;
            border-radius: 8px 8px 0 0;
            padding: 5px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            align-items: center;
        }
        .ck-fryer-oil {
            width: 92%;
            height: 58%;
            background: repeating-linear-gradient(90deg, #f1c40f, #f1c40f 6px, #e67e22 6px, #e67e22 10px);
            border: 3px solid #2c3e50;
            border-radius: 4px;
            display: flex;
            align-items: flex-end;
            justify-content: center;
            font-size: 0.65rem;
            font-weight: 900;
            color: #2c1e16;
            padding-bottom: 2px;
        }
        .ck-spit-station {
            width: 155px;
            height: 98%;
            background: linear-gradient(180deg, #b2bec3 0%, #636e72 100%);
            border: 4px solid #2c3e50;
            border-bottom: none;
            border-radius: 10px 10px 0 0;
            padding: 6px;
            display: flex;
            justify-content: space-around;
            align-items: center;
            position: relative;
        }
        .ck-heater-glow {
            position: absolute;
            right: 8px;
            top: 14%;
            width: 22px;
            height: 68%;
            background: repeating-linear-gradient(0deg, #ff7675, #d63031 12px, #2d3436 12px, #2d3436 16px);
            border: 2px solid #2d3436;
            border-radius: 4px;
            box-shadow: -6px 0 14px rgba(255, 118, 117, 0.8);
        }
        .ck-spit-col {
            display: flex;
            flex-direction: column;
            align-items: center;
            cursor: pointer;
            z-index: 2;
        }
        .ck-spit-cone {
            width: 34px;
            height: 78px;
            border: 3px solid #2c1e16;
            border-radius: 12px 12px 16px 16px;
            animation: spinSpit 2s linear infinite;
        }

        /* Untere Edelstahl-Arbeitsplatte mit 2 weißen Schneidebrettern */
        .ck-counter {
            width: 100%;
            height: 44%;
            background: linear-gradient(180deg, #ecf0f1 0%, #bdc3c7 25%, #95a5a6 100%);
            border-top: 5px solid #2c3e50;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 6px 12px;
            gap: 10px;
        }
        .ck-left-boxes {
            display: flex;
            flex-direction: column;
            gap: 6px;
            width: 18%;
        }
        .ck-boards-area {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 18px;
            height: 94%;
        }
        .ck-cutting-board {
            width: 175px;
            height: 138px;
            background: #ffffff;
            border: 4px solid #7f8c8d;
            border-radius: 12px;
            box-shadow: 0 5px 0 #7f8c8d, inset 0 0 8px rgba(0,0,0,0.08);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            position: relative;
            cursor: pointer;
        }
        .ck-cutting-board.selected {
            border-color: #e67e22;
            box-shadow: 0 5px 0 #d35400, 0 0 12px rgba(230, 126, 34, 0.5);
        }
        .ck-actions {
            width: 20%;
            display: flex;
            flex-direction: column;
            gap: 8px;
            align-items: center;
        }
    `;
    document.head.appendChild(style);
})();

// --- 1. TAGESUHR (10:00 BIS 22:00 UHR - DOPPELT SO LANGSAM: 3000ms) ---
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
    }, 3000); // Doppelt so langsam (3 Sekunden pro 10 Spielminuten)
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

// --- 4. CARTOON-KÜCHE LOGIK & RENDERING ---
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
    if (slot.type !== null) { alert('Dieses Schneidebrett ist schon belegt!'); return; }
    slot.type = 'pizza'; slot.rolled = false; slot.sauce = null; slot.cheese = false; slot.toppings = []; slot.baked = null;
    renderKitchenUI();
}

function takeFlatbread() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== null) { alert('Dieses Schneidebrett ist schon belegt!'); return; }
    slot.type = 'doener'; slot.rolled = true; slot.sauce = null; slot.toppings = [];
    renderKitchenUI();
}

function addPizzaSauce() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== 'pizza' || !slot.rolled) { alert('Lege erst einen Teigball auf das Brett und tippe ihn zum Ausrollen an!'); return; }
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
    if (kitchenState.oven.active) { alert('Im Steinofen backt schon eine Pizza!'); return; }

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

    if (!slot.type) { alert('Auf dem ausgewählten Schneidebrett liegt nichts!'); return; }

    let earned = order.price;
    let feedback = 'Super lecker, vielen Dank!';
    let rankChange = 0;

    if (order.dish === 'pizza') {
        if (slot.type !== 'pizza' || !slot.baked) { alert('Die Pizza muss erst in den Steinofen!'); return; }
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

// Zeichnet die komplette Cartoon-Küche in den Container
function renderKitchenUI() {
    if (!currentCustomer) return;
    const screen = document.getElementById('kitchen-screen');

    const ovenText = !kitchenState.oven.active ? 'Ofen frei' :
        kitchenState.oven.stage === 'heating' ? 'Backt...' :
        kitchenState.oven.stage === 'green' ? 'GRÜN: Fertig!' :
        kitchenState.oven.stage === 'yellow' ? 'GELB: Gut durch!' : 'ROT: Verbrannt!';

    const traysHtml = KRAEUTER_BELAEGE.filter(item => saveData.lizenzen.includes(item.id))
        .map(item => `<div class="ck-tray" onclick="addIngredientBox('${item.id}')">🥩 ${item.name}</div>`).join('');

    const activeSlot = kitchenState.slots[kitchenState.selectedSlot];
    const showOvenBtn = (activeSlot.type === 'pizza' && activeSlot.rolled && activeSlot.sauce && !activeSlot.baked && !kitchenState.oven.active);

    screen.innerHTML = `
        <div class="top-hud">
            <span id="k-order-badge">${currentCustomer.name}: ${currentCustomer.order.title}</span>
            <span>Küche • <span id="k-hud-clock" style="color:#feca57;">${formatClock(currentMinutes)}</span></span>
            <span>Kasse: <span id="k-money">${saveData.geld.toFixed(2).replace('.', ',')} €</span></span>
        </div>

        <div class="cartoon-kitchen-stage">
            <div class="ck-top">
                <!-- Links: Gemauerter Stein-Pizzaofen mit Feuer & 3 Signallampen -->
                <div class="ck-oven" onclick="takePizzaFromOven()">
                    <div class="ck-oven-chimney"></div>
                    <div class="ck-oven-lights">
                        <div class="o-light green ${kitchenState.oven.stage === 'green' ? 'on' : ''}"></div>
                        <div class="o-light yellow ${kitchenState.oven.stage === 'yellow' ? 'on' : ''}"></div>
                        <div class="o-light red ${kitchenState.oven.stage === 'red' ? 'on' : ''}"></div>
                    </div>
                    <div class="ck-oven-arch">
                        <div class="ck-oven-fire"></div>
                        <div class="ck-oven-label">${ovenText}</div>
                    </div>
                </div>

                <!-- Mitte: Soßenflaschen & freigeschaltete Zutaten-Schalen -->
                <div class="ck-center-supplies">
                    <div class="ck-bottles-bar">
                        <div class="ck-bottle sauce-pizza" onclick="addPizzaSauce()">🍅 Pizzasoße</div>
                        <div class="ck-bottle sauce-herb" onclick="addHerbSauce()">🌿 Kräutersoße</div>
                    </div>
                    <div class="ck-trays-rack">${traysHtml}</div>
                </div>

                <!-- Rechts: Doppel-Fritteuse & Glühender Drehspieß-Grill -->
                <div class="ck-right-machines">
                    <div class="ck-fryer">
                        <strong style="font-size:0.65rem;color:#2c3e50;">FRITTEUSE</strong>
                        <div class="ck-fryer-oil">🍟 Pommes</div>
                    </div>
                    <div class="ck-spit-station">
                        <div class="ck-heater-glow"></div>
                        <div class="ck-spit-col" onclick="addSpitMeat('haehnchen')">
                            <div class="ck-spit-cone spit-chicken"></div>
                            <span style="font-size:0.68rem;font-weight:bold;color:#fff;margin-top:2px;">Hähnchen</span>
                        </div>
                        <div class="ck-spit-col" onclick="addSpitMeat('doener')">
                            <div class="ck-spit-cone spit-beef"></div>
                            <span style="font-size:0.68rem;font-weight:bold;color:#fff;margin-top:2px;">Döner</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Untere Edelstahl-Arbeitsplatte -->
            <div class="ck-counter">
                <div class="ck-left-boxes">
                    <div class="crate-box" style="background:#feca57;" onclick="takeFlatbread()">🥙 Fladenbrote</div>
                    <div class="crate-box" style="background:#54a0ff;color:#fff;" onclick="takeDoughBall()">⚪ Teigbälle</div>
                </div>

                <div class="ck-boards-area">
                    ${[0, 1].map(idx => renderBoardHtml(idx)).join('')}
                </div>

                <div class="ck-actions">
                    ${showOvenBtn ? `<button class="to-oven-btn" style="display:block;" onclick="sendPizzaToOven()">🔥 In den Ofen?</button>` : ''}
                    <button class="serve-btn" onclick="serveOrderToCustomer()">✅ Servieren</button>
                </div>
            </div>
        </div>
    `;
}

function renderBoardHtml(idx) {
    const slot = kitchenState.slots[idx];
    const selClass = kitchenState.selectedSlot === idx ? 'selected' : '';
    let inner = `<span class="slot-hint">Brett ${idx + 1}<br>(Leer)</span>`;

    if (slot.type === 'pizza') {
        if (!slot.rolled) {
            inner = `<div class="dough-ball"></div><span class="slot-label">Antippen zum Ausrollen</span>`;
        } else {
            let steamHtml = slot.baked ? `<div class="steam-lines">♨️ ♨️ ♨️</div>` : '';
            let brownSpots = '';
            if (slot.baked === 'green') brownSpots = `<div class="brown-spot s1"></div><div class="brown-spot s2"></div>`;
            else if (slot.baked === 'yellow') brownSpots = `<div class="brown-spot s1"></div><div class="brown-spot s2"></div><div class="brown-spot s3"></div><div class="brown-spot s4"></div>`;
            else if (slot.baked === 'red') brownSpots = `<div class="burnt-overlay">VERBRANNT</div>`;
            const toppingsHtml = slot.toppings.map(() => `<div class="salami-slice"></div>`).join('');
            inner = `${steamHtml}<div class="pizza-base ${slot.sauce ? 'with-sauce' : ''}">${toppingsHtml}${brownSpots}</div><button class="slot-trash" onclick="event.stopPropagation(); clearWorkSlot(${idx})">✕</button>`;
        }
    } else if (slot.type === 'doener') {
        const hasMeat = slot.toppings.length > 0;
        const hasSauce = slot.sauce === 'kraeuter';
        inner = `<div class="doener-bread">${hasMeat ? '<div class="doener-meat"></div>' : ''}${hasSauce ? '<div class="doener-sauce"></div>' : ''}</div><span class="slot-label">Döner (${hasMeat ? 'Fleisch ✓' : 'kein Fleisch'}, ${hasSauce ? 'Soße ✓' : 'keine Soße'})</span><button class="slot-trash" onclick="event.stopPropagation(); clearWorkSlot(${idx})">✕</button>`;
    }

    return `<div id="work-slot-${idx}" class="ck-cutting-board ${selClass}" onclick="clickWorkSlot(${idx})">${inner}</div>`;
}
