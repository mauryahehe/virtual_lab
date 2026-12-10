/* PhysicsLab — Full Translations (EN / HI / BN) */
(function (root) {
  const I18N = {
    en: {
      subtitle: 'Predict → Run → Explain',
      teacherBtn: 'Teacher Link',
      progressBtn: 'Progress',
      heroPill: 'Interactive Discovery · Zero Lecture',
      heroTitle: "Don't just memorize formulas—predict first, then watch physics prove you right or wrong.",
      heroDesc: 'Each guided lab follows a 5-step scientific loop: Goal → Predict (Ghost Overlay) → Run → Misconception Feedback → 3-Question Check. Works 100% offline in English, Hindi, and Bengali.',
      libraryHeading: 'Concept Library — Choose a Guided Experiment',
      backBtn: 'Library',
      goalTag: 'Step 1 · Goal',
      predictHeading: 'Step 2 · Predict First',
      controlsHeading: 'Step 3 · Controls',
      stepsHeading: 'Steps to Try',
      runBtn: 'Run Experiment',
      resetBtn: 'Reset',
      hintLabel: 'Hint',
      ghostNote: 'Your guess draws as an amber ghost overlay',
      canvasTitle: 'Live Simulation Canvas',
      graphTitle: 'Live Relationship Graph',
      graphLocked: 'Lock your prediction and click Run Experiment to reveal the live graph',
      legendGhost: 'Your Prediction',
      legendReal: 'Actual Physics',
      quizHeading: 'Step 5 · Quick Concept Check (3 Questions)',
      steps: ['1. Goal', '2. Predict', '3. Run', '4. Explain', '5. Check'],
      startLab: 'Open Lab →',
      continueLab: 'Continue Lab →',
      reviewLab: 'Review Lab →',
      completedLabel: 'Understood',
      inProgressLabel: 'In Progress',
      notStartedLabel: 'Not Started',
      predictRequired: 'Pick 1 First',
      predictLocked: 'Ghost Set',
      explainCorrectBadge: 'Prediction Correct!',
      explainBustBadge: 'Misconception Busted!',
      explainCorrectTitle: 'Why Your Prediction Worked',
      explainBustTitle: 'Why Reality Beat Your Guess',
      predictFirstToast: 'Pick a prediction first in Step 2 so you can compare!',
      predictionLockedToast: 'Prediction locked! Ghost overlay drawn — now click Run Experiment.',
      experimentRunningToast: 'Experiment running! Compare the amber ghost vs cyan reality.',
      quizPerfectToast: '3/3 Perfect Check! Concept marked Understood.',
      linkCopiedToast: 'Teacher assignment link copied!',
      progressResetToast: 'Progress cleared.',
      assignmentPrefix: 'Teacher Assignment Active:',
      kpiHidden: 'Run to reveal',
      filters: {
        subjectLabel: 'Subject',
        topicLabel: 'Topic',
        difficultyLabel: 'Difficulty',
        allSubjects: 'All Subjects',
        allTopics: 'All Topics',
        allDifficulties: 'All Levels',
        clearBtn: 'Clear Filters',
        emptyMsg: 'No labs match this filter combination.',
        showing: 'Showing',
        of: 'of'
      },
      meta: {
        subjects: { physics: 'Physics' },
        topics: { mechanics: 'Mechanics', electricity: 'Electricity', oscillations: 'Oscillations' },
        difficulties: { beginner: 'Beginner', intermediate: 'Intermediate' }
      },
      progress: {
        title: 'Concepts Understood',
        subtitle: 'Track which physics principles you have tested and mastered.',
        masteredLabel: 'Concepts Understood',
        badgesLabel: 'Badges Earned',
        bestScoreLabel: 'Best Quiz Score',
        formulaLocked: 'Run this lab to unlock the key formula takeaway.',
        resetBtn: 'Reset Progress',
        resetConfirm: 'Reset all badges, quiz scores, and understood concepts?'
      },
      graphs: {
        projectile: { title: 'Range vs. Launch Angle', xAxis: 'Launch Angle θ (°)', yAxis: 'Range (m)' },
        ohm: { title: 'Current vs. Resistance', xAxis: 'Resistance R (Ω)', yAxis: 'Current I (A)' },
        pendulum: { title: 'Period vs. String Length (Mass-Independent)', xAxis: 'String Length L (m)', yAxis: 'Period T (s)' }
      },
      badges: {
        firstPred: 'First Predictor',
        mythBuster: 'Myth Buster',
        quizAce: 'Quiz Ace',
        labMaster: 'All 3 Labs'
      },
      teacherModal: {
        title: 'Create Teacher Assignment Link',
        desc: 'Pick a simulation and custom note. Everything encodes into the URL—no backend or student login required.',
        simLabel: 'Simulation',
        noteLabel: 'Classroom Note',
        urlLabel: 'Generated Student Link',
        testBtn: 'Test Now',
        copyBtn: 'Copy Link'
      },
      controls: {
        angle: 'Launch Angle (θ)',
        speed: 'Initial Speed (v₀)',
        gravity: 'Gravity (g)',
        voltage: 'Battery Voltage (V)',
        resistance: 'Resistance (R)',
        length: 'String Length (L)',
        mass: 'Bob Mass (m)'
      },
      kpis: {
        range: 'Horizontal Range',
        maxH: 'Max Height',
        flightTime: 'Flight Time',
        current: 'Current (I = V/R)',
        power: 'Bulb Power (P)',
        resistance: 'Resistance (R)',
        period: 'Period (T)',
        freq: 'Frequency (f)',
        mass: 'Bob Mass (m)'
      },
      sims: {
        projectile: {
          name: 'Projectile Motion',
          tag: 'Kinematics · 2D Motion',
          cardDesc: 'Discover why 45° maximizes horizontal range by comparing your predicted arc against gravity.',
          goal: 'At 25 m/s on Earth (g = 9.8 m/s²), find which launch angle sends the ball the farthest.',
          dragHint: 'Interactive: Drag the cannon aim handle directly on the canvas to change angle & speed.',
          stepsToTry: [
            'Pick a prediction, then launch at 30° (25 m/s) and note the Horizontal Range.',
            'Drag the cannon or angle slider to 60° and compare where it lands against 30°.',
            'Test 45° to hit the peak of the Range vs. Angle graph, then lower Gravity to Mars (3.7 m/s²).'
          ],
          predictPrompt: 'Before launching, which angle do you predict gives the maximum horizontal distance?',
          options: [
            { id: '30', label: '30° — faster forward speed', ghostAngle: 30, correct: false, msg: 'Common intuition! At 30°, horizontal speed is high, but the ball stays in the air for too short a time—gravity pulls it down before it travels far.' },
            { id: '45', label: '45° — balanced height and speed', ghostAngle: 45, correct: true, msg: 'Spot on! At 45°, horizontal speed and flight time balance perfectly. Notice your amber ghost arc matches the maximum range!' },
            { id: '60', label: '60° — higher arc stays in air longer', ghostAngle: 60, correct: false, msg: 'Classic misconception! 60° stays in the air much longer, so it feels like it should go farther—but it sacrifices too much horizontal velocity. In fact, 60° lands at the exact same spot as 30°!' },
            { id: '75', label: '75° — highest launch', ghostAngle: 75, correct: false, msg: 'Almost all of the speed goes straight up instead of forward, so the ball climbs high and drops close to the cannon.' }
          ],
          hints: [
            'Hint 1: Range depends on TWO things—how fast it moves sideways AND how long it stays in the air.',
            'Hint 2: Try launching at 30° and then 60°. Notice anything surprising about where they land?',
            'Hint 3: Drag the cannon or angle slider to 45° and click Run!'
          ],
          formula: 'Range R = (v² · sin(2θ)) / g  →  sin(2θ) peaks at 2θ = 90°, so θ = 45°.'
        },
        ohm: {
          name: "Ohm's Law Circuit",
          tag: 'Electricity · V = I · R',
          cardDesc: 'Watch live electrons and bulb brightness respond as you change voltage and resistance.',
          goal: 'Keep Voltage at 12 V and double Resistance from 10 Ω to 20 Ω. Predict what happens to the current.',
          dragHint: 'Interactive: Drag the rheostat slider handle on the bottom resistor or click the circuit switch.',
          stepsToTry: [
            'Predict first, then run at 12 V and 10 Ω to see the baseline current (1.20 A).',
            'Drag the rheostat handle to 20 Ω and watch the electron speed, bulb glow, and live I–R curve.',
            'Click the ON/OFF switch on the top wire to see what happens when the circuit opens.'
          ],
          predictPrompt: 'When Resistance doubles (10 Ω → 20 Ω) at a fixed 12 V battery, what happens to Current (I)?',
          options: [
            { id: 'double', label: 'Doubles to 2.4 A', ghostI: 2.4, correct: false, msg: 'Misconception alert! Resistance opposes electron flow—increasing resistance makes it harder for charge to move, so current goes DOWN, not up.' },
            { id: 'same', label: 'Stays constant at 1.2 A', ghostI: 1.2, correct: false, msg: 'A battery supplies constant voltage (push), not constant current. When the path gets twice as resistive, half as much current flows.' },
            { id: 'half', label: 'Drops by half to 0.6 A', ghostI: 0.6, correct: true, msg: 'Exactly right! Because I = V / R, doubling resistance cuts current in half (12 V / 20 Ω = 0.6 A), dimming the bulb.' }
          ],
          hints: [
            'Hint 1: Think of resistance like narrowing a water pipe—does more water flow or less?',
            'Hint 2: Use I = V ÷ R with V = 12 V and R = 20 Ω.',
            'Hint 3: Drag the rheostat handle to 20 Ω and click Run to watch the electron speed cut in half!'
          ],
          formula: 'Current I = V / R   |   Bulb Power P = V × I = V² / R'
        },
        pendulum: {
          name: 'Simple Pendulum',
          tag: 'Oscillations · Famous Myth',
          cardDesc: 'Bust the famous physics myth: does a heavier pendulum bob swing slower, faster, or the same?',
          goal: 'Keep Length at 1.5 m and triple the Bob Mass from 1 kg to 3 kg. Predict what happens to the swing time (Period).',
          dragHint: 'Interactive: Grab and drag the pendulum bob on the canvas to pull it back or adjust string length, then release!',
          stepsToTry: [
            'Pick your prediction, run at L = 1.5 m and m = 1 kg, and note Period (T).',
            'Slide Bob Mass from 1 kg up to 5 kg—notice T and the live graph dot do not move!',
            'Now drag the bob up or down to change Length (L) and watch how T curves with √L.'
          ],
          predictPrompt: 'If you make the pendulum bob 3× heavier (1 kg → 3 kg), how does its swing period change?',
          options: [
            { id: 'slower', label: 'Swings slower (longer period)', ghostMult: 1.45, correct: false, msg: 'Famous misconception! Almost everyone guesses heavier = slower. Gravity pulls 3× harder on the 3 kg bob, which exactly cancels its 3× greater inertia!' },
            { id: 'faster', label: 'Swings faster (shorter period)', ghostMult: 0.68, correct: false, msg: 'Good thought—gravity does pull harder on a heavier bob—but the heavier bob also resists acceleration more (inertia). The two effects cancel out completely!' },
            { id: 'same', label: 'Exact same period!', ghostMult: 1.0, correct: true, msg: 'Myth busted! Watch the amber ghost and cyan bob swing in perfect sync. Mass cancels out—only Length (L) and Gravity (g) change the period!' }
          ],
          hints: [
            'Hint 1: Remember Galileo dropping heavy and light balls from the tower—did mass change how fast gravity accelerated them?',
            'Hint 2: Try sliding Mass from 1 kg to 5 kg and check the Period (T) readout.',
            'Hint 3: Mass has zero effect on T! Now try dragging the bob up/down to change Length (L).'
          ],
          formula: 'Period T = 2π · √(L / g)  →  Notice Mass (m) is not even in the formula!'
        }
      }
    },

    hi: {
      subtitle: 'अनुमान → प्रयोग → व्याख्या',
      teacherBtn: 'शिक्षक लिंक',
      progressBtn: 'प्रगति',
      heroPill: 'इंटरैक्टिव प्रयोग · बिना लेक्चर',
      heroTitle: 'सिर्फ़ फ़ॉर्मूला रटें नहीं—पहले अनुमान लगाएँ, फिर लाइव फ़िज़िक्स से सच देखें।',
      heroDesc: 'हर लैब में 5 चरण हैं: लक्ष्य → अनुमान (घोस्ट ओवरले) → प्रयोग → भ्रम-निवारण व्याख्या → 3 प्रश्न। हिंदी, बांग्ला और अंग्रेज़ी में 100% ऑफ़लाइन चलता है।',
      libraryHeading: 'कॉन्सेप्ट लाइब्रेरी — एक प्रयोग चुनें',
      backBtn: 'लाइब्रेरी',
      goalTag: 'चरण 1 · लक्ष्य',
      predictHeading: 'चरण 2 · पहले अनुमान लगाएँ',
      controlsHeading: 'चरण 3 · नियंत्रण',
      stepsHeading: 'करने के चरण',
      runBtn: 'प्रयोग चलाएँ',
      resetBtn: 'रीसेट',
      hintLabel: 'संकेत',
      ghostNote: 'आपका अनुमान नारंगी डॉटेड लाइन के रूप में दिखेगा',
      canvasTitle: 'लाइव सिमुलेशन कैनवास',
      graphTitle: 'लाइव संबंध ग्राफ़',
      graphLocked: 'लाइव ग्राफ़ देखने के लिए अनुमान चुनें और प्रयोग चलाएँ',
      legendGhost: 'आपका अनुमान',
      legendReal: 'असली फ़िज़िक्स',
      quizHeading: 'चरण 5 · त्वरित जाँच (3 प्रश्न)',
      steps: ['1. लक्ष्य', '2. अनुमान', '3. प्रयोग', '4. व्याख्या', '5. जाँच'],
      startLab: 'लैब खोलें →',
      continueLab: 'जारी रखें →',
      reviewLab: 'दोबारा देखें →',
      completedLabel: 'समझ लिया',
      inProgressLabel: 'प्रगति में',
      notStartedLabel: 'शुरू नहीं',
      predictRequired: 'पहले 1 चुनें',
      predictLocked: 'घोस्ट सेट',
      explainCorrectBadge: 'सही अनुमान!',
      explainBustBadge: 'भ्रम टूटा!',
      explainCorrectTitle: 'आपका अनुमान क्यों सही रहा',
      explainBustTitle: 'असली फ़िज़िक्स क्यों अलग निकली',
      predictFirstToast: 'तुलना के लिए पहले चरण 2 में एक अनुमान चुनें!',
      predictionLockedToast: 'अनुमान लॉक हो गया! अब "प्रयोग चलाएँ" पर क्लिक करें।',
      experimentRunningToast: 'प्रयोग चल रहा है! नारंगी अनुमान और नीली असली फ़िज़िक्स की तुलना करें।',
      quizPerfectToast: '3/3 सही उत्तर! कॉन्सेप्ट "समझ लिया" चिह्नित।',
      linkCopiedToast: 'शिक्षक असाइनमेंट लिंक कॉपी हो गया!',
      progressResetToast: 'प्रगति रीसेट हो गई।',
      assignmentPrefix: 'शिक्षक असाइनमेंट सक्रिय:',
      kpiHidden: 'चलाकर देखें',
      filters: {
        subjectLabel: 'विषय',
        topicLabel: 'टॉपिक',
        difficultyLabel: 'कठिनाई',
        allSubjects: 'सभी विषय',
        allTopics: 'सभी टॉपिक',
        allDifficulties: 'सभी स्तर',
        clearBtn: 'फ़िल्टर हटाएँ',
        emptyMsg: 'इस फ़िल्टर से कोई लैब नहीं मिली।',
        showing: 'दिखा रहे हैं',
        of: 'में से'
      },
      meta: {
        subjects: { physics: 'भौतिकी' },
        topics: { mechanics: 'यांत्रिकी', electricity: 'विद्युत', oscillations: 'दोलन' },
        difficulties: { beginner: 'प्रारंभिक', intermediate: 'मध्यम' }
      },
      progress: {
        title: 'समझे गए कॉन्सेप्ट',
        subtitle: 'देखें कि आपने कौन से भौतिकी सिद्धांत प्रयोग करके समझ लिए हैं।',
        masteredLabel: 'समझे गए कॉन्सेप्ट',
        badgesLabel: 'अर्जित बैज',
        bestScoreLabel: 'सर्वश्रेष्ठ क्विज़ स्कोर',
        formulaLocked: 'मुख्य सूत्र देखने के लिए यह लैब चलाएँ।',
        resetBtn: 'प्रगति रीसेट करें',
        resetConfirm: 'क्या सभी बैज, क्विज़ स्कोर और प्रगति रीसेट करें?'
      },
      graphs: {
        projectile: { title: 'दूरी बनाम प्रक्षेपण कोण', xAxis: 'कोण θ (°)', yAxis: 'दूरी (m)' },
        ohm: { title: 'करंट बनाम प्रतिरोध', xAxis: 'प्रतिरोध R (Ω)', yAxis: 'करंट I (A)' },
        pendulum: { title: 'आवर्तकाल बनाम लंबाई (द्रव्यमान से स्वतंत्र)', xAxis: 'लंबाई L (m)', yAxis: 'आवर्तकाल T (s)' }
      },
      badges: {
        firstPred: 'पहला अनुमान',
        mythBuster: 'भ्रम भंजक',
        quizAce: 'क्विज़ चैंपियन',
        labMaster: 'तीनों लैब पूर्ण'
      },
      teacherModal: {
        title: 'शिक्षक असाइनमेंट लिंक बनाएँ',
        desc: 'प्रयोग और नोट चुनें। सब कुछ URL में जुड़ जाता है—किसी बैकएंड या लॉगिन की ज़रूरत नहीं।',
        simLabel: 'सिमुलेशन',
        noteLabel: 'कक्षा नोट',
        urlLabel: 'छात्रों के लिए लिंक',
        testBtn: 'अभी जाँचें',
        copyBtn: 'लिंक कॉपी करें'
      },
      controls: {
        angle: 'प्रक्षेपण कोण (θ)',
        speed: 'प्रारंभिक वेग (v₀)',
        gravity: 'गुरुत्वाकर्षण (g)',
        voltage: 'बैटरी वोल्टेज (V)',
        resistance: 'प्रतिरोध (R)',
        length: 'डोरी की लंबाई (L)',
        mass: 'लोलक का द्रव्यमान (m)'
      },
      kpis: {
        range: 'क्षैतिज दूरी (Range)',
        maxH: 'अधिकतम ऊँचाई',
        flightTime: 'उड़ान समय',
        current: 'करंट (I = V/R)',
        power: 'बल्ब शक्ति (P)',
        resistance: 'प्रतिरोध (R)',
        period: 'आवर्तकाल (T)',
        freq: 'आवृत्ति (f)',
        mass: 'द्रव्यमान (m)'
      },
      sims: {
        projectile: {
          name: 'प्रक्षेप्य गति (Projectile)',
          tag: 'गतिकी · 2D मोशन',
          cardDesc: 'जानें कि 45° कोण पर सबसे अधिक दूरी क्यों मिलती है।',
          goal: '25 m/s गति पर पता लगाएँ कि किस कोण पर गेंद सबसे दूर जाती है।',
          dragHint: 'इंटरैक्टिव: कोण और गति बदलने के लिए कैनवास पर तोप के हैंडल को ड्रैग करें।',
          stepsToTry: [
            'अनुमान चुनें, फिर 30° (25 m/s) पर चलाकर दूरी नोट करें।',
            'कोण को 60° पर लाएँ और देखें कि क्या यह 30° जितनी ही दूरी पर गिरता है।',
            '45° पर अधिकतम दूरी देखें, फिर गुरुत्व को मंगल (3.7 m/s²) पर आज़माएँ।'
          ],
          predictPrompt: 'चलाने से पहले बताइए—किस कोण पर सबसे अधिक क्षैतिज दूरी (Range) मिलेगी?',
          options: [
            { id: '30', label: '30° — तेज़ आगे की गति', ghostAngle: 30, correct: false, msg: '30° पर आगे की गति ज़्यादा होती है, पर गेंद हवा में बहुत कम समय रहती है।' },
            { id: '45', label: '45° — ऊँचाई और गति का संतुलन', ghostAngle: 45, correct: true, msg: 'बिल्कुल सही! 45° पर हवा में समय और आगे की गति का सबसे अच्छा संतुलन मिलता है।' },
            { id: '60', label: '60° — ज़्यादा देर हवा में', ghostAngle: 60, correct: false, msg: 'आम भ्रम! 60° हवा में ज़्यादा देर रहता है पर आगे की गति कम हो जाती है। 60° और 30° एक ही दूरी पर गिरते हैं!' },
            { id: '75', label: '75° — सबसे ऊँचा थ्रो', ghostAngle: 75, correct: false, msg: 'ज़्यादातर गति ऊपर जाने में खर्च हो जाती है, इसलिए गेंद पास ही गिरती है।' }
          ],
          hints: [
            'संकेत 1: दूरी दो चीज़ों पर निर्भर है—आगे की गति और हवा में समय।',
            'संकेत 2: 30° और 60° दोनों चलाकर देखें—क्या दोनों एक ही जगह गिरते हैं?',
            'संकेत 3: कोण को ठीक बीच में 45° पर सेट करें और प्रयोग चलाएँ!'
          ],
          formula: 'दूरी R = (v² · sin(2θ)) / g → θ = 45° पर अधिकतम।'
        },
        ohm: {
          name: 'ओम का नियम (Ohm’s Law)',
          tag: 'विद्युत · V = I · R',
          cardDesc: 'वोल्टेज और प्रतिरोध बदलने पर करंट और बल्ब की चमक लाइव देखें।',
          goal: '12 V पर प्रतिरोध (R) को 10 Ω से दोगुना 20 Ω करें। करंट का अनुमान लगाएँ।',
          dragHint: 'इंटरैक्टिव: नीचे रियोस्टैट हैंडल को ड्रैग करें या स्विच पर क्लिक करें।',
          stepsToTry: [
            'पहले अनुमान चुनें, फिर 12 V और 10 Ω पर चलाकर करंट (1.20 A) देखें।',
            'रियोस्टैट हैंडल को 20 Ω तक खींचें और करंट, बल्ब चमक व लाइव ग्राफ़ देखें।',
            'ऊपर लगे ON/OFF स्विच पर क्लिक करके खुला परिपथ (Open Circuit) देखें।'
          ],
          predictPrompt: '12 V बैटरी पर प्रतिरोध दोगुना (10 Ω → 20 Ω) करने पर करंट (I) क्या होगा?',
          options: [
            { id: 'double', label: 'दोगुना होकर 2.4 A', ghostI: 2.4, correct: false, msg: 'प्रतिरोध करंट को रोकता है! प्रतिरोध बढ़ने से करंट घटता है, बढ़ता नहीं।' },
            { id: 'same', label: 'वही रहेगा (1.2 A)', ghostI: 1.2, correct: false, msg: 'बैटरी वोल्टेज स्थिर रखती है, करंट नहीं। प्रतिरोध बढ़ने पर करंट कम हो जाता है।' },
            { id: 'half', label: 'आधा होकर 0.6 A', ghostI: 0.6, correct: true, msg: 'सही जवाब! I = V / R के अनुसार प्रतिरोध दोगुना होने पर करंट आधा (0.6 A) रह जाता है।' }
          ],
          hints: [
            'संकेत 1: प्रतिरोध को पतले पाइप जैसा समझें—पानी तेज़ बहेगा या धीमा?',
            'संकेत 2: I = 12 V ÷ 20 Ω की गणना करें।',
            'संकेत 3: रियोस्टैट को 20 Ω पर लाएँ और प्रयोग चलाएँ!'
          ],
          formula: 'करंट I = V / R  |  शक्ति P = V × I'
        },
        pendulum: {
          name: 'सरल लोलक (Pendulum)',
          tag: 'दोलन · प्रसिद्ध भ्रम',
          cardDesc: 'क्या भारी लोलक धीमा झूलता है? लाइव प्रयोग से सच जानें।',
          goal: 'लंबाई 1.5 m रखकर द्रव्यमान 1 kg से 3 kg करें। आवर्तकाल (Period) का अनुमान लगाएँ।',
          dragHint: 'इंटरैक्टिव: कैनवास पर लोलक के बॉब को खींचकर लंबाई या कोण बदलें और छोड़ दें!',
          stepsToTry: [
            'अनुमान चुनें, फिर L = 1.5 m और m = 1 kg पर चलाकर आवर्तकाल (T) देखें।',
            'द्रव्यमान 1 kg से 5 kg तक बढ़ाएँ—देखें कि T और ग्राफ़ बिंदु बिल्कुल नहीं हिलते!',
            'अब बॉब को ऊपर-नीचे खींचकर लंबाई (L) बदलें और √L वक्र देखें।'
          ],
          predictPrompt: 'अगर लोलक का भार 3 गुना (1 kg → 3 kg) कर दें, तो एक दोलन का समय क्या होगा?',
          options: [
            { id: 'slower', label: 'धीमा झूलेगा (ज़्यादा समय)', ghostMult: 1.45, correct: false, msg: 'प्रसिद्ध भ्रम! गुरुत्वाकर्षण 3× ज़्यादा खींचता है, पर जड़त्व भी 3× बढ़ता है—दोनों एक-दूसरे को काट देते हैं!' },
            { id: 'faster', label: 'तेज़ झूलेगा (कम समय)', ghostMult: 0.68, correct: false, msg: 'भार बढ़ने से बल तो बढ़ता है, पर भारी वस्तु को हिलाना भी उतना ही कठिन होता है।' },
            { id: 'same', label: 'बिल्कुल वही समय!', ghostMult: 1.0, correct: true, msg: 'बिल्कुल सही! आवर्तकाल द्रव्यमान पर निर्भर नहीं करता—केवल लंबाई (L) और गुरुत्व (g) पर निर्भर है!' }
          ],
          hints: [
            'संकेत 1: याद करें—भारी और हल्की गेंद एक साथ गिरती हैं।',
            'संकेत 2: द्रव्यमान स्लाइडर बदलकर आवर्तकाल (T) देखें।',
            'संकेत 3: द्रव्यमान से कोई फ़र्क नहीं पड़ता! अब बॉब को ऊपर-नीचे खींचकर लंबाई (L) बदलें।'
          ],
          formula: 'आवर्तकाल T = 2π · √(L / g) → इसमें द्रव्यमान (m) नहीं है!'
        }
      }
    },

    bn: {
      subtitle: 'অনুমান → পরীক্ষা → ব্যাখ্যা',
      teacherBtn: 'শিক্ষক লিঙ্ক',
      progressBtn: 'অগ্রগতি',
      heroPill: 'হাতে-কলমে শেখা · কোনো লেকচার নয়',
      heroTitle: 'শুধু সূত্র মুখস্থ নয়—আগে অনুমান করো, তারপর লাইভ ফিজিক্সে সত্যিটা দেখো।',
      heroDesc: 'প্রতিটি ল্যাবে ৫টি ধাপ: লক্ষ্য → অনুমান (ঘোস্ট ওভারলে) → পরীক্ষা → ভুল ধারণা সংশোধন → ৩টি প্রশ্ন। ইংরেজি, হিন্দি ও বাংলায় ১০০% অফলাইনে চলে।',
      libraryHeading: 'কনসেপ্ট লাইব্রেরি — একটি পরীক্ষা বেছে নাও',
      backBtn: 'লাইব্রেরি',
      goalTag: 'ধাপ ১ · লক্ষ্য',
      predictHeading: 'ধাপ ২ · আগে অনুমান করো',
      controlsHeading: 'ধাপ ৩ · নিয়ন্ত্রণ',
      stepsHeading: 'চেষ্টা করার ধাপ',
      runBtn: 'পরীক্ষা চালাও',
      resetBtn: 'রিসেট',
      hintLabel: 'ইঙ্গিত',
      ghostNote: 'তোমার অনুমান কমলা ডটেড রেখায় দেখা যাবে',
      canvasTitle: 'লাইভ সিমুলেশন ক্যানভাস',
      graphTitle: 'লাইভ সম্পর্ক গ্রাফ',
      graphLocked: 'লাইভ গ্রাফ দেখতে অনুমান বেছে পরীক্ষা চালাও',
      legendGhost: 'তোমার অনুমান',
      legendReal: 'আসল ফিজিক্স',
      quizHeading: 'ধাপ ৫ · দ্রুত যাচাই (৩টি প্রশ্ন)',
      steps: ['১. লক্ষ্য', '২. অনুমান', '৩. পরীক্ষা', '৪. ব্যাখ্যা', '৫. যাচাই'],
      startLab: 'ল্যাব খোলো →',
      continueLab: 'চালিয়ে যাও →',
      reviewLab: 'আবার দেখো →',
      completedLabel: 'বোঝা হয়েছে',
      inProgressLabel: 'চলছে',
      notStartedLabel: 'শুরু হয়নি',
      predictRequired: 'আগে ১টি বেছে নাও',
      predictLocked: 'ঘোস্ট সেট',
      explainCorrectBadge: 'সঠিক অনুমান!',
      explainBustBadge: 'ভুল ধারণা ভাঙল!',
      explainCorrectTitle: 'কেন তোমার অনুমান ঠিক হলো',
      explainBustTitle: 'কেন বাস্তব ফলাফল আলাদা হলো',
      predictFirstToast: 'তুলনা করার জন্য আগে ধাপ ২-এ একটি অনুমান বেছে নাও!',
      predictionLockedToast: 'অনুমান লক হয়েছে! এবার "পরীক্ষা চালাও"-এ ক্লিক করো।',
      experimentRunningToast: 'পরীক্ষা চলছে! কমলা অনুমান আর নীল আসল ফিজিক্স মিলিয়ে দেখো।',
      quizPerfectToast: '৩/৩ সঠিক উত্তর! কনসেপ্ট বোঝা হয়েছে হিসেবে সংরক্ষিত।',
      linkCopiedToast: 'শিক্ষক অ্যাসাইনমেন্ট লিঙ্ক কপি হয়েছে!',
      progressResetToast: 'অগ্রগতি রিসেট হয়েছে।',
      assignmentPrefix: 'শিক্ষক অ্যাসাইনমেন্ট সক্রিয়:',
      kpiHidden: 'চালিয়ে দেখো',
      filters: {
        subjectLabel: 'বিষয়',
        topicLabel: 'টপিক',
        difficultyLabel: 'স্তর',
        allSubjects: 'সব বিষয়',
        allTopics: 'সব টপিক',
        allDifficulties: 'সব স্তর',
        clearBtn: 'ফিল্টার মুছুন',
        emptyMsg: 'এই ফিল্টারে কোনো ল্যাব মেলেনি।',
        showing: 'দেখানো হচ্ছে',
        of: 'এর মধ্যে'
      },
      meta: {
        subjects: { physics: 'পদার্থবিজ্ঞান' },
        topics: { mechanics: 'বলবিদ্যা', electricity: 'তড়িৎ', oscillations: 'দোলন' },
        difficulties: { beginner: 'প্রাথমিক', intermediate: 'মধ্যম' }
      },
      progress: {
        title: 'বোঝা কনসেপ্টসমূহ',
        subtitle: 'কোন পদার্থবিজ্ঞানের ধারণাগুলো তুমি হাতে-কলমে আয়ত্ত করেছ তা দেখো।',
        masteredLabel: 'বোঝা কনসেপ্ট',
        badgesLabel: 'অর্জিত ব্যাজ',
        bestScoreLabel: 'সেরা কুইজ স্কোর',
        formulaLocked: 'মূল সূত্রটি দেখতে এই ল্যাবটি চালাও।',
        resetBtn: 'অগ্রগতি রিসেট',
        resetConfirm: 'সব ব্যাজ, কুইজ স্কোর ও অগ্রগতি মুছে ফেলবে?'
      },
      graphs: {
        projectile: { title: 'দূরত্ব বনাম নিক্ষেপণ কোণ', xAxis: 'কোণ θ (°)', yAxis: 'দূরত্ব (m)' },
        ohm: { title: 'প্রবাহ বনাম রোধ', xAxis: 'রোধ R (Ω)', yAxis: 'প্রবাহ I (A)' },
        pendulum: { title: 'পর্যায়কাল বনাম দৈর্ঘ্য (ভরের ওপর নির্ভর করে না)', xAxis: 'দৈর্ঘ্য L (m)', yAxis: 'পর্যায়কাল T (s)' }
      },
      badges: {
        firstPred: 'প্রথম অনুমান',
        mythBuster: 'মিথ বাস্টার',
        quizAce: 'কুইজ চ্যাম্পিয়ন',
        labMaster: 'সব ৩টি ল্যাব'
      },
      teacherModal: {
        title: 'শিক্ষক অ্যাসাইনমেন্ট লিঙ্ক তৈরি করো',
        desc: 'একটি সিমুলেশন ও নোট বেছে নাও। সব তথ্য URL-এ যুক্ত হবে—কোনো ব্যাকএন্ড বা লগইন লাগবে না।',
        simLabel: 'সিমুলেশন',
        noteLabel: 'ক্লাসরুম নোট',
        urlLabel: 'শিক্ষার্থীর লিঙ্ক',
        testBtn: 'এখনই দেখো',
        copyBtn: 'লিঙ্ক কপি করো'
      },
      controls: {
        angle: 'নিক্ষেপণ কোণ (θ)',
        speed: 'প্রাথমিক বেগ (v₀)',
        gravity: 'অভিকর্ষজ ত্বরণ (g)',
        voltage: 'ব্যাটারি ভোল্টেজ (V)',
        resistance: 'রোধ (R)',
        length: 'দড়ির দৈর্ঘ্য (L)',
        mass: 'দোলকের ভর (m)'
      },
      kpis: {
        range: 'অনুভূমিক দূরত্ব',
        maxH: 'সর্বোচ্চ উচ্চতা',
        flightTime: 'উড্ডয়ন কাল',
        current: 'প্রবাহ (I = V/R)',
        power: 'বাল্বের ক্ষমতা (P)',
        resistance: 'রোধ (R)',
        period: 'পর্যায়কাল (T)',
        freq: 'কম্পাঙ্ক (f)',
        mass: 'ভর (m)'
      },
      sims: {
        projectile: {
          name: 'প্রক্ষেপক গতি (Projectile)',
          tag: 'গতিবিদ্যা · 2D মোশন',
          cardDesc: 'দেখো কেন ৪৫° কোণে ছুড়লে বল সবচেয়ে দূরে যায়।',
          goal: '২৫ m/s বেগে কোন কোণে ছুড়লে বল সবচেয়ে দূরে পড়বে তা খুঁজে বের করো।',
          dragHint: 'ইন্টারেক্টিভ: কোণ ও বেগ বদলাতে ক্যানভাসে কামানের হ্যান্ডেল টেনে ঘোরাও।',
          stepsToTry: [
            'অনুমান বেছে ৩০° (২৫ m/s)-এ চালাও এবং দূরত্ব লক্ষ্য করো।',
            'কোণ ৬০°-এ নিয়ে ৩০°-এর সাথে দূরত্ব তুলনা করো।',
            '৪৫°-এ সর্বোচ্চ দূরত্ব দেখো, তারপর মঙ্গলের অভিকর্ষ (3.7 m/s²) পরীক্ষা করো।'
          ],
          predictPrompt: 'ছোড়ার আগে অনুমান করো—কোন কোণে সর্বোচ্চ দূরত্ব (Range) পাওয়া যাবে?',
          options: [
            { id: '30', label: '30° — সামনে দ্রুত বেগ', ghostAngle: 30, correct: false, msg: '৩০° কোণে সামনের বেগ বেশি থাকলেও বলটি বাতাসে খুব কম সময় থাকে।' },
            { id: '45', label: '45° — উচ্চতা ও বেগের ভারসাম্য', ghostAngle: 45, correct: true, msg: 'একদম ঠিক! ৪৫° কোণে বাতাসে থাকার সময় ও সামনের বেগের সেরা ভারসাম্য হয়।' },
            { id: '60', label: '60° — বেশি সময় বাতাসে থাকে', ghostAngle: 60, correct: false, msg: 'সাধারণ ভুল ধারণা! ৬০° বেশি সময় বাতাসে থাকলেও সামনের বেগ কমে যায়। ৩০° ও ৬০° একই দূরত্বে পড়ে!' },
            { id: '75', label: '75° — সবচেয়ে উঁচুতে ছোড়া', ghostAngle: 75, correct: false, msg: 'প্রায় সব বেগ উপরের দিকে খরচ হয়ে যায়, তাই বল কাছেই পড়ে।' }
          ],
          hints: [
            'ইঙ্গিত ১: দূরত্ব দুটি বিষয়ের উপর নির্ভর করে—সামনের বেগ ও বাতাসে থাকার সময়।',
            'ইঙ্গিত ২: ৩০° আর ৬০° চালিয়ে দেখো—দুটি কি একই জায়গায় পড়ে?',
            'ইঙ্গিত ৩: কোণটি ঠিক মাঝখানে ৪৫°-এ রেখে পরীক্ষা চালাও!'
          ],
          formula: 'দূরত্ব R = (v² · sin(2θ)) / g → θ = 45° হলে সর্বোচ্চ।'
        },
        ohm: {
          name: 'ওহমের সূত্র (Ohm’s Law)',
          tag: 'তড়িৎ · V = I · R',
          cardDesc: 'ভোল্টেজ ও রোধ পাল্টে লাইভ ইলেকট্রন প্রবাহ ও বাল্বের উজ্জ্বলতা দেখো।',
          goal: '১২ V রেখে রোধ ১০ Ω থেকে দ্বিগুণ করে ২০ Ω করো। তড়িৎ প্রবাহ অনুমান করো।',
          dragHint: 'ইন্টারেক্টিভ: নিচের রিওস্ট্যাট হ্যান্ডেল টেনে রোধ বদলাও বা সুইচে ক্লিক করো।',
          stepsToTry: [
            'আগে অনুমান বেছে ১২ V ও ১০ Ω-এ চালিয়ে প্রবাহ (1.20 A) দেখো।',
            'রিওস্ট্যাট ২০ Ω-এ টেনে এনে প্রবাহ, বাল্বের আলো ও লাইভ গ্রাফ দেখো।',
            'উপরের ON/OFF সুইচে ক্লিক করে সার্কিট খুললে কী হয় দেখো।'
          ],
          predictPrompt: '১২ V ব্যাটারিতে রোধ দ্বিগুণ (১০ Ω → ২০ Ω) করলে তড়িৎ প্রবাহ (I) কী হবে?',
          options: [
            { id: 'double', label: 'দ্বিগুণ হয়ে 2.4 A', ghostI: 2.4, correct: false, msg: 'ভুল ধারণা! রোধ তড়িৎ প্রবাহকে বাধা দেয়—রোধ বাড়লে প্রবাহ কমে যায়।' },
            { id: 'same', label: 'একই থাকবে (1.2 A)', ghostI: 1.2, correct: false, msg: 'ব্যাটারি ভোল্টেজ স্থির রাখে, প্রবাহ নয়। রোধ দ্বিগুণ হলে প্রবাহ অর্ধেক হয়ে যায়।' },
            { id: 'half', label: 'অর্ধেক হয়ে 0.6 A', ghostI: 0.6, correct: true, msg: 'একদম ঠিক! I = V / R হওয়ায় রোধ দ্বিগুণ হলে প্রবাহ অর্ধেক (0.6 A) হয়।' }
          ],
          hints: [
            'ইঙ্গিত ১: রোধকে সরু পাইপের মতো ভাবো—জল বেশি বইবে না কম?',
            'ইঙ্গিত ২: I = 12 V ÷ 20 Ω হিসাব করো।',
            'ইঙ্গিত ৩: রিওস্ট্যাট ২০ Ω-এ টেনে এনে পরীক্ষা চালাও!'
          ],
          formula: 'প্রবাহ I = V / R  |  ক্ষমতা P = V × I'
        },
        pendulum: {
          name: 'সরল দোলক (Pendulum)',
          tag: 'দোলন · বিখ্যাত ভুল ধারণা',
          cardDesc: 'ভারী দোলক কি ধীরে দোলে? লাইভ পরীক্ষায় নিজেই যাচাই করো।',
          goal: 'দৈর্ঘ্য ১.৫ m রেখে ভর ১ kg থেকে ৩ kg করো। পর্যায়কাল (Period) অনুমান করো।',
          dragHint: 'ইন্টারেক্টিভ: ক্যানভাসে দোলকের বব টেনে দৈর্ঘ্য বা কোণ বদলাও, তারপর ছেড়ে দাও!',
          stepsToTry: [
            'অনুমান বেছে L = 1.5 m ও m = 1 kg-এ চালিয়ে পর্যায়কাল (T) লক্ষ্য করো।',
            'ভর ১ kg থেকে ৫ kg করো—লক্ষ্য করো T ও গ্রাফের বিন্দু মোটেও নড়ছে না!',
            'এবার বব উপরে-নিচে টেনে দৈর্ঘ্য (L) বদলাও এবং √L রেখা দেখো।'
          ],
          predictPrompt: 'দোলকের ভর ৩ গুণ (১ kg → ৩ kg) করলে দোলনকাল কীভাবে বদলাবে?',
          options: [
            { id: 'slower', label: 'ধীরে দুলবে (বেশি সময়)', ghostMult: 1.45, correct: false, msg: 'বিখ্যাত ভুল ধারণা! অভিকর্ষ ৩ গুণ বেশি টানে, কিন্তু জড়তাও ৩ গুণ বাড়ে—দুটো কাটাকাটি হয়ে যায়!' },
            { id: 'faster', label: 'দ্রুত দুলবে (কম সময়)', ghostMult: 0.68, correct: false, msg: 'ভারী বস্তুতে বল বেশি হলেও তাকে নড়াতেও বেশি বল লাগে, তাই সময় বদলায় না!' },
            { id: 'same', label: 'ঠিক একই সময় থাকবে!', ghostMult: 1.0, correct: true, msg: 'অসাধারণ! পর্যায়কাল ভরের উপর নির্ভর করে না—শুধু দৈর্ঘ্য (L) ও অভিকর্ষ (g)-এর উপর নির্ভর করে!' }
          ],
          hints: [
            'ইঙ্গিত ১: মনে করো—ভারী আর হালকা বল একসাথেই মাটিতে পড়ে।',
            'ইঙ্গিত ২: ভর স্লাইডার বদলে পর্যায়কাল (T) লক্ষ্য করো।',
            'ইঙ্গিত ৩: ভরে কোনো পরিবর্তন হয় না! এবার বব টেনে দৈর্ঘ্য (L) বদলে দেখো।'
          ],
          formula: 'পর্যায়কাল T = 2π · √(L / g) → সূত্রে ভর (m) নেই!'
        }
      }
    }
  };

  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.I18N = I18N;
  if (typeof module !== 'undefined' && module.exports) module.exports = { I18N };
})(typeof window !== 'undefined' ? window : globalThis);
