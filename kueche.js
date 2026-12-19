// === KUNDEN-SYSTEM & KÜCHEN-LOGIK FÜR "MEIN IMBISS" ===

let currentCustomer = null;
let customerTimer = null;

// Zustand der Küche
let kitchenState = {
    selectedSlot: 0, // 0 = linke Arbeitsfläche, 1 = rechte Arbeitsfläche
    slots: [
        { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null }, // null, 'green', 'yellow', 'red'
        { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null }
    ],
    oven: {
        active: false,
        fromSlot: 0,
        pizzaData: null,
        stage: 'off', // 'off', 'heating', 'green', 'yellow', 'red'
        timer: null
    }
};

// --- 1. KUNDEN AN DER THEKE ---
const KUNDEN_NAMEN = ['Lukas', 'Sarah', 'Mehmet', 'Anna', 'Tim', 'Elena', 'Jonas', 'Fatima'];
const KUNDEN_FARBEN = ['#2980b9', '#8e44ad', '#16a085', '#d35400', '#c0392b', '#2c3e50'];

function scheduleNextCustomer() {
    if (customerTimer) clearTimeout(customerTimer);
    customerTimer = setTimeout(() => {
        if (istOffen && !currentCustomer && document.getElementById('interior-screen').style.display === 'flex') {
            spawnCustomer();
        }
    }, 3000);
}

function spawnCustomer() {
    // Prüfen, ob Ware für morgen/heute bestellt wurde (im Tutorial/Tag 1 lassen wir Standard-Bestellungen zu)
    const name = KUNDEN_NAMEN[Math.floor(Math.random() * KUNDEN_NAMEN.length)];
    const color = KUNDEN_FARBEN[Math.floor(Math.random() * KUNDEN_FARBEN.length)];

    // Zufällige Bestellung: Pizza Salami (normal oder gut durchgebacken) oder Döner
    const orders = [
        {
            title: 'Pizza Salami (normal gebacken)',
            text: '„Hallo! Ich hätte gerne eine klassische Pizza Salami – bitte normal gebacken (grünes Licht).“',
            dish: 'pizza',
            bakeTarget: 'green',
            topping: 'b_salami',
            price: 8.50
        },
        {
            title: 'Pizza Salami (gut durchgebacken)',
            text: '„Hi! Für mich bitte eine Pizza Salami, aber schön kross und gut durchgebacken (gelbes Licht)!“',
            dish: 'pizza',
            bakeTarget: 'yellow',
            topping: 'b_salami',
            price: 9.00
        },
        {
            title: 'Döner Kebab mit Kräutersoße',
            text: '„Guten Tag! Einmal einen frischen Döner mit Kräutersoße bitte!“',
            dish: 'doener',
            bakeTarget: null,
            topping: null,
            price: 7.00
        }
    ];

    currentCustomer = {
        name: name,
        color: color,
        order: orders[Math.floor(Math.random() * orders.length)]
    };

    const layer = document.getElementById('customer-layer');
    document.getElementById('cust-coat').setAttribute('fill', color);
    document.getElementById('cust-name').textContent = name + ' bestellt:';
    document.getElementById('cust-text').textContent = currentCustomer.order.text;
    layer.style.display = 'flex';
}

// Button "Bestellung annehmen" -> Schwarzblende -> Küche öffnen
function acceptCustomerOrder() {
    if (!currentCustomer || isTransitioning) return;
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
    }, 1000);
}

// --- 2. KÜCHEN-LOGIK ---
function resetKitchenSlots() {
    if (kitchenState.oven.timer) clearTimeout(kitchenState.oven.timer);
    kitchenState.selectedSlot = 0;
    kitchenState.slots = [
        { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null },
        { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null }
    ];
    kitchenState.oven = { active: false, fromSlot: 0, pizzaData: null, stage: 'off', timer: null };
}

function selectWorkSlot(idx) {
    kitchenState.selectedSlot = idx;
    renderKitchenUI();
}

// Links: Teigballen auf Arbeitsfläche legen
function takeDoughBall() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== null) {
        alert('Diese Arbeitsfläche ist schon belegt! Wähle die andere Fläche oder räum sie erst frei.');
        return;
    }
    slot.type = 'pizza';
    slot.rolled = false;
    slot.sauce = null;
    slot.cheese = false;
    slot.toppings = [];
    slot.baked = null;
    renderKitchenUI();
}

// Links oben drüber: Fladenbrot nehmen
function takeFlatbread() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== null) {
        alert('Diese Arbeitsfläche ist schon belegt!');
        return;
    }
    slot.type = 'doener';
    slot.rolled = true;
    slot.sauce = null;
    slot.toppings = [];
    renderKitchenUI();
}

// Klick auf Arbeitsfläche: Teig ausrollen
function clickWorkSlot(idx) {
    kitchenState.selectedSlot = idx;
    const slot = kitchenState.slots[idx];
    if (slot.type === 'pizza' && !slot.rolled) {
        slot.rolled = true;
    }
    renderKitchenUI();
}

// Links ganz oben: Pizzasoße (inkl. Käse) & Kräutersoße
function addPizzaSauce() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== 'pizza' || !slot.rolled) {
        alert('Lege zuerst einen Pizzateigballen auf die Fläche und rolle ihn durch Antippen aus!');
        return;
    }
    slot.sauce = 'tomate';
    slot.cheese = true;
    renderKitchenUI();
}

function addHerbSauce() {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== 'doener') {
        alert('Kräutersoße kommt auf das Fladenbrot für den Döner!');
        return;
    }
    slot.sauce = 'kraeuter';
    renderKitchenUI();
}

// Oben Mitte: Fleisch vom Döner- oder Hähnchenspieß schneiden
function addSpitMeat(spitType) {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (slot.type !== 'doener') {
        alert('Nimm zuerst ein Fladenbrot aus dem Kasten links!');
        return;
    }
    if (!slot.toppings.includes(spitType)) {
        slot.toppings.push(spitType);
    }
    renderKitchenUI();
}

// Rechts: Freigeschaltete Zutatenkästen (z. B. Salami)
function addIngredientBox(ingId) {
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    if (!slot.type || (slot.type === 'pizza' && !slot.rolled)) {
        alert('Rolle zuerst den Pizzateig aus oder nimm ein Fladenbrot!');
        return;
    }
    if (!slot.toppings.includes(ingId)) {
        slot.toppings.push(ingId);
    }
    renderKitchenUI();
}

function clearWorkSlot(idx) {
    kitchenState.slots[idx] = { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null };
    renderKitchenUI();
}

// --- 3. PIZZAOFEN MIT 3 LICHTERN (GRÜN, GELB, ROT) ---
function sendPizzaToOven() {
    const idx = kitchenState.selectedSlot;
    const slot = kitchenState.slots[idx];

    if (slot.type !== 'pizza' || !slot.rolled || !slot.sauce) {
        alert('Belege die Pizza zuerst mit Soße & Zutaten!');
        return;
    }
    if (kitchenState.oven.active) {
        alert('Im Pizzaofen backt gerade schon eine Pizza!');
        return;
    }

    // Pizza in den Ofen schieben
    kitchenState.oven.active = true;
    kitchenState.oven.fromSlot = idx;
    kitchenState.oven.pizzaData = JSON.parse(JSON.stringify(slot));
    kitchenState.oven.stage = 'heating';

    // Arbeitsfläche wieder frei machen
    kitchenState.slots[idx] = { type: null, rolled: false, sauce: null, cheese: false, toppings: [], baked: null };
    renderKitchenUI();

    // Zeitablauf der 3 Lichter:
    // Nach 3s -> GRÜN (normal fertig)
    // Nach 6.5s -> GELB (gut durchgebacken)
    // Nach 10s -> ROT (verbrannt)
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

// Klick auf den Pizzaofen -> Pizza liegt dampfend mit braunen Stellen wieder auf der Arbeitsfläche
function takePizzaFromOven() {
    if (!kitchenState.oven.active) return;
    if (kitchenState.oven.stage === 'heating') {
        alert('Die Pizza ist noch roh! Warte, bis mindestens das grüne Licht leuchtet.');
        return;
    }

    if (kitchenState.oven.timer) clearTimeout(kitchenState.oven.timer);

    // Freie Arbeitsfläche suchen (bevorzugt die ursprüngliche)
    let targetIdx = kitchenState.oven.fromSlot;
    if (kitchenState.slots[targetIdx].type !== null) {
        targetIdx = targetIdx === 0 ? 1 : 0;
    }

    const finishedPizza = kitchenState.oven.pizzaData;
    finishedPizza.baked = kitchenState.oven.stage; // 'green', 'yellow' oder 'red'

    kitchenState.slots[targetIdx] = finishedPizza;
    kitchenState.selectedSlot = targetIdx;
    kitchenState.oven = { active: false, fromSlot: 0, pizzaData: null, stage: 'off', timer: null };

    renderKitchenUI();
}

// --- 4. BESTELLUNG SERVIEREN & ZURÜCK AN DIE THEKE ---
function serveOrderToCustomer() {
    if (!currentCustomer) return;
    const slot = kitchenState.slots[kitchenState.selectedSlot];
    const order = currentCustomer.order;

    if (!slot.type) {
        alert('Auf der ausgewählten Arbeitsfläche liegt noch kein fertiges Gericht!');
        return;
    }

    let earned = order.price;
    let feedback = '„Super lecker, vielen Dank!“';

    if (order.dish === 'pizza') {
        if (slot.type !== 'pizza' || !slot.baked) {
            alert('Die Pizza muss erst im Pizzaofen gebacken werden!');
            return;
        }
        if (slot.baked === 'red') {
            earned = 0;
            feedback = '„Oh nein, die Pizza ist komplett verbrannt! Dafür zahle ich nichts.“';
        } else if (slot.baked !== order.bakeTarget) {
            earned = Math.round(order.price * 0.6 * 100) / 100;
            feedback = '„Schmeckt gut, aber ich hatte sie etwas anders gebacken bestellt.“';
        } else {
            earned += 1.50; // Trinkgeld!
            feedback = '„Perfekt gebacken! Genau so liebe ich meine Pizza!“';
        }
    } else if (order.dish === 'doener') {
        if (slot.type !== 'doener' || slot.toppings.length === 0 || !slot.sauce) {
            alert('Auf den Döner gehören noch Fleisch vom Drehspieß und Kräutersoße!');
            return;
        }
        earned += 1.00;
        feedback = '„Richtig saftiger Döner, danke!“';
    }

    saveData.geld += earned;
    speichereLokal();

    // Zurück in den Gastraum blenden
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
            alert(`${feedback}\nEinnahme: +${earned.toFixed(2).replace('.', ',')} €`);
            scheduleNextCustomer();
        }, 150);
    }, 900);
}

// --- 5. KÜCHEN-OBERFLÄCHE ZEICHNEN ---
function renderKitchenUI() {
    if (!currentCustomer) return;
    document.getElementById('k-order-badge').textContent = `Bestellung (${currentCustomer.name}): ${currentCustomer.order.title}`;
    document.getElementById('k-money').textContent = saveData.geld.toFixed(2).replace('.', ',') + ' €';

    // Freigeschaltete Zutatenkästen rechts neben den Spießen rendern (nur freigeschaltete!)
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

    // Beide quadratischen Arbeitsflächen aktualisieren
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
                if (slot.baked === 'green') {
                    brownSpots = `<div class="brown-spot s1"></div><div class="brown-spot s2"></div>`;
                } else if (slot.baked === 'yellow') {
                    brownSpots = `<div class="brown-spot s1"></div><div class="brown-spot s2"></div><div class="brown-spot s3"></div><div class="brown-spot s4"></div>`;
                } else if (slot.baked === 'red') {
                    brownSpots = `<div class="burnt-overlay">VERBRANNT</div>`;
                }
                const toppingsHtml = slot.toppings.map(() => `<div class="salami-slice"></div>`).join('');
                el.innerHTML = `
                    ${steamHtml}
                    <div class="pizza-base ${slot.sauce ? 'with-sauce' : ''}">
                        ${toppingsHtml}
                        ${brownSpots}
                    </div>
                    <button class="slot-trash" onclick="event.stopPropagation(); clearWorkSlot(${idx})">✕</button>
                `;
            }
        } else if (slot.type === 'doener') {
            const hasMeat = slot.toppings.length > 0;
            const hasSauce = slot.sauce === 'kraeuter';
            el.innerHTML = `
                <div class="doener-bread">
                    ${hasMeat ? '<div class="doener-meat"></div>' : ''}
                    ${hasSauce ? '<div class="doener-sauce"></div>' : ''}
                </div>
                <span class="slot-label">Döner (${hasMeat ? 'Fleisch ✓' : 'kein Fleisch'}, ${hasSauce ? 'Soße ✓' : 'keine Soße'})</span>
                <button class="slot-trash" onclick="event.stopPropagation(); clearWorkSlot(${idx})">✕</button>
            `;
        }
    });

    // Button "In den Ofen?" anzeigen, sobald auf der aktiven Fläche eine belegte, ungebackene Pizza liegt
    const activeSlot = kitchenState.slots[kitchenState.selectedSlot];
    const ovenBtn = document.getElementById('to-oven-btn');
    if (activeSlot.type === 'pizza' && activeSlot.rolled && activeSlot.sauce && !activeSlot.baked && !kitchenState.oven.active) {
        ovenBtn.style.display = 'inline-block';
    } else {
        ovenBtn.style.display = 'none';
    }

    // Pizzaofen-Lichter (Grün, Gelb, Rot) aktualisieren
    document.getElementById('light-green').classList.toggle('on', kitchenState.oven.stage === 'green');
    document.getElementById('light-yellow').classList.toggle('on', kitchenState.oven.stage === 'yellow');
    document.getElementById('light-red').classList.toggle('on', kitchenState.oven.stage === 'red');
    document.getElementById('oven-status-text').textContent =
        !kitchenState.oven.active ? 'Ofen frei' :
        kitchenState.oven.stage === 'heating' ? 'Backt...' :
        kitchenState.oven.stage === 'green' ? 'GRÜN: Fertig! (Antippen)' :
        kitchenState.oven.stage === 'yellow' ? 'GELB: Gut durch! (Antippen)' : 'ROT: Verbrannt!';
}
