   // ---------- Matnlar banki (qiziqarli va turli xil) ----------
    const texts = [
        "Yozish tezligi bugungi raqamli dunyoda muhim mahorat hisoblanadi. Qanchalik tez va aniq yozsangiz, samaradorligingiz shuncha yuqori bo'ladi.",
        "O'zbekiston go'zal tabiati, qadimiy shaharlari va mehmondo'st xalqi bilan mashhur. Samarqand, Buxoro va Xiva sayyohlarning sevimli maskanidir.",
        "Dasturlash va texnologiyalar dunyosi cheksiz imkoniyatlar eshigini ochadi. JavaScript, Python va C++ eng ommabop tillardan hisoblanadi.",
        "Kun davomida yetarlicha suv ichish, sog'lom uyqu va muntazam sport mashg'ulotlari inson salomatligini mustahkamlaydi.",
        "Sun'iy intellekt va mashinaviy o'rganish tibbiyot, transport va ta'lim sohalarida inqilob qilmoqda. Kelajak aqlli texnologiyalarga tegishli.",
        "Yozish tezligini oshirish uchun har kuni 10 daqiqa mashq qilish kifoya. Asta-sekin xatolar kamayadi va WPM ortadi."
    ];

    let currentText = "";
    let currentTextArray = [];     // harflar massivi
    let userInput = "";
    let startTime = null;
    let timerInterval = null;
    let isActive = false;
    let finished = false;

    // statistika
    let totalTyped = 0;
    let correctChars = 0;
    let wrongChars = 0;

    // DOM elementlari
    const displayDiv = document.getElementById("displayText");
    const userTextarea = document.getElementById("userInput");
    const timerSpan = document.getElementById("timer");
    const wpmSpan = document.getElementById("wpm");
    const kpmSpan = document.getElementById("kpm");
    const accuracySpan = document.getElementById("accuracy");
    const correctCountSpan = document.getElementById("correctCount");
    const wrongCountSpan = document.getElementById("wrongCount");
    const progressFill = document.getElementById("progressFill");
    const startBtn = document.getElementById("startBtn");
    const resetBtn = document.getElementById("resetBtn");
    const resultArea = document.getElementById("resultArea");
    const finalWpmSpan = document.getElementById("finalWpm");
    const finalAccSpan = document.getElementById("finalAcc");
    const finalKpmSpan = document.getElementById("finalKpm");
    const feedbackMsg = document.getElementById("feedbackMsg");

    // yangi matn tanlash
    function pickRandomText() {
        const randomIndex = Math.floor(Math.random() * texts.length);
        return texts[randomIndex];
    }

    function resetStats(keepText = false) {
        totalTyped = 0;
        correctChars = 0;
        wrongChars = 0;
        updateStatsUI();
        if (!keepText) {
            currentText = pickRandomText();
            currentTextArray = currentText.split('');
        }
        renderHighlightedText("");
        userTextarea.value = "";
        userInput = "";
        if (timerInterval) clearInterval(timerInterval);
        startTime = null;
        isActive = false;
        finished = false;
        timerSpan.innerText = "00:00";
        resultArea.style.display = "none";
        userTextarea.disabled = true;
        progressFill.style.width = "0%";
    }

    function renderHighlightedText(typed) {
        // typed: foydalanuvchi kiritgan string
        let html = "";
        for (let i = 0; i < currentTextArray.length; i++) {
            const originalChar = currentTextArray[i];
            if (i < typed.length) {
                const userChar = typed[i];
                if (userChar === originalChar) {
                    html += `<span class="correct-char">${escapeHtml(originalChar)}</span>`;
                } else {
                    html += `<span class="wrong-char">${escapeHtml(originalChar)}</span>`;
                }
            } else if (i === typed.length) {
                html += `<span class="next-char">${escapeHtml(originalChar)}</span>`;
            } else {
                html += `<span>${escapeHtml(originalChar)}</span>`;
            }
        }
        displayDiv.innerHTML = html;
        // progress %
        let progress = (typed.length / currentTextArray.length) * 100;
        progressFill.style.width = Math.min(100, progress) + "%";
    }

    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        }).replace(/ /g, '&nbsp;');
    }

    function updateStatsUI() {
        correctCountSpan.innerText = correctChars;
        wrongCountSpan.innerText = wrongChars;
        let total = correctChars + wrongChars;
        let acc = total === 0 ? 100 : (correctChars / total) * 100;
        accuracySpan.innerText = Math.floor(acc) + "%";

        if (startTime && isActive && !finished) {
            const elapsedSeconds = (Date.now() - startTime) / 1000;
            const minutesElapsed = elapsedSeconds / 60;
            if (minutesElapsed > 0 && totalTyped > 0) {
                // WPM: (to'g'ri belgilar / 5) / daqiqa
                let wordsTyped = correctChars / 5;
                let wpm = Math.round(wordsTyped / minutesElapsed);
                wpmSpan.innerText = Math.max(0, wpm);
                // KPM: umumiy kiritilgan belgilar / daqiqa
                let kpm = Math.round(totalTyped / minutesElapsed);
                kpmSpan.innerText = kpm;
            } else {
                wpmSpan.innerText = 0;
                kpmSpan.innerText = 0;
            }
        } else {
            if (!isActive || finished) {
                // agar test tugagan bo'lsa natijani saqlab qo'yamiz
            } else {
                wpmSpan.innerText = 0;
                kpmSpan.innerText = 0;
            }
        }
    }

    function updateTypingStats(newInput) {
        const oldLen = userInput.length;
        const newLen = newInput.length;
        userInput = newInput;

        // yangi belgilar qo'shilgan yoki o'chirilgan
        // oddiy usul: har bir pozitsiyani qayta hisoblash (katta matn uchun optimallash mumkin)
        let newCorrect = 0;
        let newWrong = 0;
        const minLen = Math.min(newInput.length, currentTextArray.length);
        for (let i = 0; i < minLen; i++) {
            if (newInput[i] === currentTextArray[i]) newCorrect++;
            else newWrong++;
        }
        // agar userInput uzunroq bo'lsa (chegaradan oshib ketgan bo'lsa) — xato hisoblanmaydi, lekin totalTyped o'zgaradi
        // totalTyped = newInput.length (faqat kiritilgan belgilar soni)
        totalTyped = newInput.length;
        correctChars = newCorrect;
        wrongChars = newWrong;

        updateStatsUI();
        renderHighlightedText(newInput);

        // Test tugaganligini tekshirish
        if (newInput.length >= currentTextArray.length && !finished) {
            let allMatch = true;
            for (let i = 0; i < currentTextArray.length; i++) {
                if (i >= newInput.length || newInput[i] !== currentTextArray[i]) {
                    allMatch = false;
                    break;
                }
            }
            if (allMatch) {
                finishTest(true);
            } else if (newInput.length >= currentTextArray.length) {
                // hamma belgilar kiritilgan lekin xatolar bor — avtomatik tugatmaslik, foydalanuvchi tuzatishi mumkin
                // hech narsa qilma
            }
        }
    }

    function finishTest(completed) {
        if (finished) return;
        if (!isActive) return;

        finished = true;
        isActive = false;
        if (timerInterval) clearInterval(timerInterval);

        const elapsedSeconds = (Date.now() - startTime) / 1000;
        const minutes = elapsedSeconds / 60;
        let finalWPM = 0;
        if (minutes > 0 && correctChars > 0) {
            finalWPM = Math.round((correctChars / 5) / minutes);
        }
        const finalKPM = Math.round(totalTyped / minutes);
        let finalAccuracy = totalTyped === 0 ? 100 : (correctChars / totalTyped) * 100;
        finalAccuracy = Math.min(100, Math.floor(finalAccuracy));

        finalWpmSpan.innerText = finalWPM;
        finalAccSpan.innerText = finalAccuracy + "%";
        finalKpmSpan.innerText = finalKPM;

        let feedback = "";
        if (finalWPM < 30) feedback = "📖 Yaxshilanish uchun mashq qiling! Har kuni 5 daqiqa yetarli.";
        else if (finalWPM < 50) feedback = "👍 Yaxshi! O'rtachadan yuqori tezlik.";
        else if (finalWPM < 70) feedback = "⚡ Juda yaxshi! Tezkor yozuvchi.";
        else feedback = "🏆 Ajoyib! Professional daraja!";

        feedbackMsg.innerText = feedback;
        resultArea.style.display = "block";
        userTextarea.disabled = true;
    }

    function startTest() {
        if (isActive) return;
        resetStats(false);
        isActive = true;
        finished = false;
        startTime = Date.now();
        userTextarea.disabled = false;
        userTextarea.value = "";
        userTextarea.focus();
        userInput = "";
        renderHighlightedText("");
        totalTyped = 0;
        correctChars = 0;
        wrongChars = 0;
        updateStatsUI();

        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            if (!isActive || finished) return;
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const mins = Math.floor(elapsed / 60);
            const secs = elapsed % 60;
            timerSpan.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            updateStatsUI(); // vaqt o'zgarishi bilan WPM/KPM yangilanadi
        }, 200);
    }

    function resetFull() {
        if (timerInterval) clearInterval(timerInterval);
        isActive = false;
        finished = false;
        startTime = null;
        userTextarea.disabled = true;
        userTextarea.value = "";
        resultArea.style.display = "none";
        currentText = pickRandomText();
        currentTextArray = currentText.split('');
        renderHighlightedText("");
        totalTyped = 0;
        correctChars = 0;
        wrongChars = 0;
        userInput = "";
        updateStatsUI();
        timerSpan.innerText = "00:00";
        wpmSpan.innerText = "0";
        kpmSpan.innerText = "0";
        progressFill.style.width = "0%";
    }

    // Event: textarea input
    userTextarea.addEventListener("input", function(e) {
        if (!isActive || finished) return;
        let newVal = e.target.value;
        // matn uzunligini kesish (original matndan uzun bo'lmasligi kerak)
        if (newVal.length > currentTextArray.length) {
            newVal = newVal.slice(0, currentTextArray.length);
            userTextarea.value = newVal;
        }
        updateTypingStats(newVal);
        // avtomatik tugatish: agar to'liq va to'g'ri kiritilgan bo'lsa
        if (newVal.length === currentTextArray.length && !finished) {
            let perfect = true;
            for (let i=0; i<newVal.length; i++) {
                if (newVal[i] !== currentTextArray[i]) { perfect=false; break; }
            }
            if (perfect) finishTest(true);
        }
    });

    startBtn.addEventListener("click", () => {
        if (isActive) return;
        startTest();
    });

    resetBtn.addEventListener("click", () => {
        resetFull();
        if (timerInterval) clearInterval(timerInterval);
        isActive = false;
        finished = false;
    });

    // Initial
    resetFull();