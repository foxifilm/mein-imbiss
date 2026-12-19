// === TAGESUHR, KUNDEN, ZEITUNGSFRITZE, ECHTES KÜCHENBILD & FEIERABEND ===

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

// CSS für dein echtes Küchenbild (Gemini_Generated_Image.png)
(function injectRealKitchenStyles() {
    const style = document.createElement('style');
    style.textContent = `
        #kitchen-screen {
            background-color: #dcdde1 !important;
            background-image: url('./Gemini_Generated_Image.png') !important;
            background-size: 100% 100% !important;
            background-position: center center !important;
            background-repeat: no-repeat !important;
        }
        .rk-stage {
            width: 100%;
            height: calc(100% - 34px);
            position: relative;
        }
        /* Unsichtbare / dezente Klick-Hotspots exakt auf deinem Bild */
        .rk-hotspot {
            position: absolute;
            cursor: pointer;
            border-radius: 10px;
            transition: transform 0.12s ease, box-shadow 0.12s ease;
        }
        .rk-hotspot:active { transform: scale(0.96); }

        /* 1. Steinofen links (inkl. 3 Signallampen oben am Ofen) */
        .rk-oven-zone {
            left: 1%;
            top: 8%;
            width: 22%;
            height: 76%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            padding: 8px 0 18px 0;
        }
        .rk-oven-lights {
            display: flex;
            gap: 8px;
            background: rgba(20, 15, 12, 0.85);
            padding: 5px 12px;
            border-radius: 16px;
            border: 2px solid #feca57;
            box-shadow: 0 4px 10px rgba(0,0,0,0.5);
        }
        .rk-oven-status {
            background: rgba(20, 15, 12, 0.85);
            color: #fff;
            font-size: 0.75rem;
            font-weight: bold;
            padding: 4px 10px;
            border-radius: 12px;
            border: 1px solid rgba(255,255,255,0.3);
        }

        /* 2. Teigbälle & Fladenbrote links unten auf der Arbeitsplatte */
        .rk-dough-crates {
            left: 2%;
            bottom: 3%;
            width: 19%;
            display: flex;
            flex-direction: column;
            gap: 6px;
            z-index: 15;
        }
        .rk-mini-crate {
            padding: 7px 10px;
            border: 3px solid #2c1e16;
            border-radius: 10px;
            font-weight: 900;
            font-size: 0.78rem;
            text-align: center;
            cursor: pointer;
            box-shadow: 0 4px 0 #2c1e16;
        }

        /* 3. Soßen & freigeschaltete Zutaten-Schalen oben Mitte */
        .rk-top-trays {
            left: 24%;
            top: 46%;
            width: 37%;
            display: flex;
            flex-direction: column;
            gap: 4px;
            z-index: 15;
        }
        .rk-sauces-line {
            display: flex;
            justify-content: flex-end;
            gap: 6px;
        }
        .rk-sauce-pill {
            padding: 4px 10px;
            border-radius: 14px;
            border: 2px solid #2c1e16;
            font-size: 0.72rem;
            font-weight: 900;
            color: #fff;
            cursor: pointer;
            box-shadow: 0 2px 0 #2c1e16;
        }
        .rk-trays-line {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
            background: rgba(255,255,255,0.88);
            padding: 4px 6px;
            border-radius: 8px;
            border: 2px solid #2c3e50;
        }
        .rk-tray-chip {
            background: #feca57;
            border: 2px solid #2c1e16;
            border-radius: 6px;
            padding: 3px 7px;
            font-size: 0.7rem;
            font-weight: bold;
            color: #2c1e16;
            cursor: pointer;
        }

        /* 4. Die zwei weißen Schneidebretter in der Mitte auf deinem Bild */
        .rk-boards-overlay {
            left: 24%;
            bottom: 8%;
            width: 37%;
            height: 24%;
            display: flex;
            justify-content: space-around;
            align-items: center;
            gap: 12px;
            z-index: 12;
        }
        .rk-board-slot {
            width: 46%;
            height: 100%;
            border-radius: 10px;
            border: 3px dashed transparent;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            position: relative;
            cursor: pointer;
        }
        .rk-board-slot.selected {
            border-color: #e67e22;
            background: rgba(255, 234, 167, 0.25);
        }

        /* 5. Fritteuse & Drehspieß-Grill rechts auf deinem Bild */
        .rk-fryer-zone {
            left: 62%;
            top: 48%;
            width: 16%;
            height: 36%;
        }
        .rk-spit-zone {
            right: 2%;
            top: 12%;
            width: 19%;
            height: 74%;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            align-items: center;
            padding-bottom: 10px;
        }
        .rk-spit-buttons {
            display: flex;
            gap: 6px;
            background: rgba(20, 15, 12, 0.82);
            padding: 5px 8px;
            border-radius: 12px;
            border: 2px solid #feca57;
        }
        .rk-spit-btn {
            padding: 4px 8px;
            border: none;
            border-radius: 8px;
            font-weight: bold;
            font-size: 0.7rem;
            cursor: pointer;
            color: #fff;
        }

        /* 6. Aktions-Buttons unten rechts ("In den Ofen?" & "Servieren") */
        .rk-bottom-actions {
            right: 2%;
            bottom: 3%;
            width: 35%;
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            z-index: 20;
        }
        .rk-action-btn {
            padding: 9px 16px;
            border: 3px solid #2c1e16;
            border-radius: 25px;
            font-weight: 900;
            font-size: 0.82rem;
            color: #fff;
            cursor: pointer;
            box-shadow: 0 4px 0 #2c1e16;
        }
        .rk-action-btn:active { transform: translateY(2px); box-shadow: 0 2px 0 #2c1e16; }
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
    }, 3000);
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

// --- 4. KÜCHEN-LOGIK AUF DEINEM ECHTEN BILD ---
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
    if (slot.type !== null) { alert('Dieses Brett ist schon belegt!'); return; }
    slot.type = 'pizza'; slot.rolled = false; slot.sauce = null; slot.cheese = false; slot.toppings = []; slot.baked = null;
    renderKitchenUI();
}

function takeFlatbread() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== null) { alert('Dieses Brett ist schon belegt!'); return; }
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

    if (!slot.type) { alert('Auf dem ausgewählten Brett liegt nichts!'); return; }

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

// Zeichnet nur die interaktiven Elemente über dein Bild Gemini_Generated_Image.png
function renderKitchenUI() {
    if (!currentCustomer) return;
    const screen = document.getElementById('kitchen-screen');

    const ovenText = !kitchenState.oven.active ? 'Ofen bereit' :
        kitchenState.oven.stage === 'heating' ? 'Backt...' :
        kitchenState.oven.stage === 'green' ? 'GRÜN: Fertig!' :
        kitchenState.oven.stage === 'yellow' ? 'GELB: Gut durch!' : 'ROT: Verbrannt!';

    const traysHtml = KRAEUTER_BELAEGE.filter(item => saveData.lizenzen.includes(item.id))
        .map(item => `<div class="rk-tray-chip" onclick="addIngredientBox('${item.id}')">${item.name}</div>`).join('');

    const activeSlot = kitchenState.slots[kitchenState.selectedSlot];
    const showOvenBtn = (activeSlot.type === 'pizza' && activeSlot.rolled && activeSlot.sauce && !activeSlot.baked && !kitchenState.oven.active);

    screen.innerHTML = `
        <div class="top-hud">
            <span id="k-order-badge">${currentCustomer.name}: ${currentCustomer.order.title}</span>
            <span>Küche • <span id="k-hud-clock" style="color:#feca57;">${formatClock(currentMinutes)}</span></span>
            <span>Kasse: <span id="k-money">${saveData.geld.toFixed(2).replace('.', ',')} €</span></span>
        </div>

        <div class="rk-stage">
            <!-- 1. Steinofen links (mit 3 Lichtern & Klick zum Rausholen) -->
            <div class="rk-hotspot rk-oven-zone" onclick="takePizzaFromOven()">
                <div class="rk-oven-lights">
                    <div class="o-light green ${kitchenState.oven.stage === 'green' ? 'on' : ''}"></div>
                    <div class="o-light yellow ${kitchenState.oven.stage === 'yellow' ? 'on' : ''}"></div>
                    <div class="o-light red ${kitchenState.oven.stage === 'red' ? 'on' : ''}"></div>
                </div>
                <div class="rk-oven-status">${ovenText}</div>
            </div>

            <!-- 2. Teigbälle & Fladenbrote links unten -->
            <div class="rk-dough-crates">
                <div class="rk-mini-crate" style="background:#feca57;color:#2c1e16;" onclick="takeFlatbread()">Fladenbrote</div>
                <div class="rk-mini-crate" style="background:#54a0ff;color:#fff;" onclick="takeDoughBall()">Teigbälle</div>
            </div>

            <!-- 3. Soßen & freigeschaltete Zutaten-Schalen in der Mitte -->
            <div class="rk-top-trays">
                <div class="rk-sauces-line">
                    <div class="rk-sauce-pill" style="background:#c0392b;" onclick="addPizzaSauce()">Pizzasoße</div>
                    <div class="rk-sauce-pill" style="background:#27ae60;" onclick="addHerbSauce()">Kräutersoße</div>
                </div>
                <div class="rk-trays-line">${traysHtml}</div>
            </div>

            <!-- 4. Die zwei weißen Schneidebretter auf deinem Bild -->
            <div class="rk-boards-overlay">
                ${[0, 1].map(idx => renderBoardHtml(idx)).join('')}
            </div>

            <!-- 5. Drehspieß-Grill rechts auf deinem Bild -->
            <div class="rk-spit-zone">
                <div class="rk-spit-buttons">
                    <button class="rk-spit-btn" style="background:#e67e22;" onclick="addSpitMeat('haehnchen')">+ Hähnchen</button>
                    <button class="rk-spit-btn" style="background:#8d5524;" onclick="addSpitMeat('doener')">+ Döner</button>
                </div>
            </div>

            <!-- 6. Buttons unten rechts -->
            <div class="rk-bottom-actions">
                ${showOvenBtn ? `<button class="rk-action-btn" style="background:#e67e22;" onclick="sendPizzaToOven()">In den Ofen?</button>` : ''}
                <button class="rk-action-btn" style="background:#27ae60;" onclick="serveOrderToCustomer()">Servieren</button>
            </div>
        </div>
    `;
}

function renderBoardHtml(idx) {
    const slot = kitchenState.slots[idx];
    const selClass = kitchenState.selectedSlot === idx ? 'selected' : '';
    let inner = '';

    if (slot.type === 'pizza') {
        if (!slot.rolled) {
            inner = `<div class="dough-ball"></div><span class="slot-label" style="background:rgba(255,255,255,0.85);padding:1px 5px;border-radius:4px;">Antippen zum Ausrollen</span>`;
        } else {
            let steamHtml = slot.baked ? `<div class="steam-lines">♨️ ♨️ ♨️</div>` : '';
            let brownSpots = '';
            if (slot.baked === 'green') brownSpots = `<div class="brown-spot s1"></div><div class="brown-spot s2"></div>`;
            else if (slot.baked === 'yellow') brownSpots = `<div class="brown-spot s1"></div><div class="brown-spot s2"></div><div class="brown-spot s3"></div><div class="brown-spot s4"></div>`;
            else if (slot.baked === 'red') brownSpots = `<div class="burnt-overlay">VERBRANNT</div>`;
            const toppingsHtml = slot.toppings.map(() => `<div class="salami-slice"></div>`).join('');
            inner = `${steamHtml}<div class="pizza-base ${slot.sauce ? 'with-sauce' : ''}" style="width:94px;height:94px;">${toppingsHtml}${brownSpots}</div><button class="slot-trash" onclick="event.stopPropagation(); clearWorkSlot(${idx})">✕</button>`;
        }
    } else if (slot.type === 'doener') {
        const hasMeat = slot.toppings.length > 0;
        const hasSauce = slot.sauce === 'kraeuter';
        inner = `<div class="doener-bread" style="width:82px;height:58px;">${hasMeat ? '<div class="doener-meat"></div>' : ''}${hasSauce ? '<div class="doener-sauce"></div>' : ''}</div><span class="slot-label" style="background:rgba(255,255,255,0.85);padding:1px 5px;border-radius:4px;">${hasMeat ? 'Fleisch ✓' : 'kein Fleisch'} | ${hasSauce ? 'Soße ✓' : 'keine Soße'}</span><button class="slot-trash" onclick="event.stopPropagation(); clearWorkSlot(${idx})">✕</button>`;
    }

    return `<div id="work-slot-${idx}" class="rk-board-slot ${selClass}" onclick="clickWorkSlot(${idx})">${inner}</div>`;
}
