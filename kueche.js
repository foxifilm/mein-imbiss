        <!-- 7. FEIERABEND-ABRECHNUNG (NACH 22:00 UHR) -->
        <div id="summary-screen">
            <div class="top-hud" style="border-radius:10px;">
                <span>Feierabend • Tag <span id="sum-day">1</span> beendet</span>
                <span>Aktuelles Ranking: <strong id="sum-rank" style="color:#feca57;">#12</strong></span>
                <span>Kasse: <span id="sum-money">75,00 €</span></span>
            </div>

            <div class="summary-grid">
                <div class="summary-card">
                    <div>
                        <h3 style="color:#feca57;margin-bottom:8px;">Tagesabrechnung</h3>
                        <div class="sum-row"><span>Bediente Kunden:</span><strong id="sum-customers">0</strong></div>
                        <div class="sum-row"><span>Heutige Einnahmen:</span><strong id="sum-income" style="color:#2ecc71;">0,00 €</strong></div>
                        <div class="sum-row"><span>Heutige Ausgaben (Ware/Lizenzen):</span><strong id="sum-expenses" style="color:#e74c3c;">0,00 €</strong></div>
                        <div class="sum-row" style="border:none;font-size:1.05rem;margin-top:6px;"><span>Tagesbilanz:</span><strong id="sum-profit">0,00 €</strong></div>
                    </div>
                    <p style="font-size:0.78rem;color:#dcdde1;">Tipp: Prüfe vor dem nächsten Tag im Buch „Bestellungen“ deine Waren-Abos!</p>
                </div>

                <div class="summary-card">
                    <h3 style="color:#feca57;margin-bottom:8px;">Heutige Gästekommentare</h3>
                    <div class="summary-comments" id="sum-comments-list"></div>
                </div>
            </div>

            <div class="summary-footer">
                <div class="orders-book" style="margin:0;transform:none;width:140px;height:54px;" onclick="openOrdersBook()">
                    <div class="book-label"><span>Bestellungen</span></div>
                </div>
                <button class="btn-primary" style="padding:12px 28px;font-size:1.05rem;" onclick="startNextDayFromSummary()">Nächsten Tag starten</button>
            </div>
        </div>
