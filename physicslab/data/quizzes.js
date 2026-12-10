/* PhysicsLab — Concept Metadata, Quizzes & Control Configurations (EN / HI / BN) */
(function (root) {
  const SIM_KEYS = ['projectile', 'ohm', 'pendulum'];

  const SIM_META = {
    projectile: { subject: 'physics', topic: 'mechanics', difficulty: 'intermediate' },
    ohm: { subject: 'physics', topic: 'electricity', difficulty: 'beginner' },
    pendulum: { subject: 'physics', topic: 'oscillations', difficulty: 'beginner' }
  };

  const QUIZZES = {
    en: {
      projectile: [
        { q: 'Which two launch angles land at the exact same horizontal range (ignoring air resistance)?', opts: ['20° and 70°', '45° and 90°', '15° and 30°'], ans: 0 },
        { q: 'If you take the same cannon to the Moon (lower gravity g), what happens to the range?', opts: ['Shorter range', 'Much longer range', 'Same range'], ans: 1 },
        { q: 'At the very peak of the arc, what is the vertical velocity (vy)?', opts: ['Maximum', 'Zero', 'Equal to gravity'], ans: 1 }
      ],
      ohm: [
        { q: 'If Voltage doubles while Resistance stays fixed, Current will:', opts: ['Double', 'Drop by half', 'Stay the same'], ans: 0 },
        { q: 'Which formula correctly computes current I?', opts: ['I = V × R', 'I = R / V', 'I = V / R'], ans: 2 },
        { q: 'A 10 V battery connected to a 5 Ω resistor produces:', opts: ['0.5 A', '2.0 A', '50 A'], ans: 1 }
      ],
      pendulum: [
        { q: 'Which variable actually changes a simple pendulum’s period on Earth?', opts: ['Bob mass', 'String length', 'Bob color'], ans: 1 },
        { q: 'If you make the pendulum string 4× longer, the period becomes:', opts: ['4× longer', '2× longer', 'Half as long'], ans: 1 },
        { q: 'On Mars (weaker gravity than Earth), the same pendulum swings:', opts: ['Slower (longer period)', 'Faster (shorter period)', 'Exactly the same'], ans: 0 }
      ]
    },
    hi: {
      projectile: [
        { q: 'हवा के प्रतिरोध को न मानें तो किन दो कोणों पर गेंद समान दूरी पर गिरेगी?', opts: ['20° और 70°', '45° और 90°', '15° और 30°'], ans: 0 },
        { q: 'यदि यही तोप चंद्रमा (कम गुरुत्व g) पर ले जाएँ, तो दूरी (Range) क्या होगी?', opts: ['कम दूरी', 'बहुत अधिक दूरी', 'समान दूरी'], ans: 1 },
        { q: 'पथ के सबसे ऊँचे बिंदु पर ऊर्ध्वाधर वेग (vy) कितना होता है?', opts: ['अधिकतम', 'शून्य (0)', 'गुरुत्व के बराबर'], ans: 1 }
      ],
      ohm: [
        { q: 'यदि प्रतिरोध स्थिर रखकर वोल्टेज दोगुना करें, तो करंट:', opts: ['दोगुना हो जाएगा', 'आधा हो जाएगा', 'समान रहेगा'], ans: 0 },
        { q: 'करंट (I) निकालने का सही सूत्र कौन सा है?', opts: ['I = V × R', 'I = R / V', 'I = V / R'], ans: 2 },
        { q: '10 V की बैटरी को 5 Ω के प्रतिरोध से जोड़ने पर करंट होगा:', opts: ['0.5 A', '2.0 A', '50 A'], ans: 1 }
      ],
      pendulum: [
        { q: 'पृथ्वी पर सरल लोलक के आवर्तकाल को कौन सा कारक बदलता है?', opts: ['बॉब का द्रव्यमान', 'डोरी की लंबाई', 'बॉब का रंग'], ans: 1 },
        { q: 'यदि डोरी की लंबाई 4× बढ़ा दी जाए, तो आवर्तकाल हो जाएगा:', opts: ['4× अधिक', '2× अधिक', 'आधा'], ans: 1 },
        { q: 'मंगल ग्रह (कम गुरुत्व) पर वही लोलक कैसे झूलेगा?', opts: ['धीमा (अधिक समय)', 'तेज़ (कम समय)', 'बिल्कुल समान'], ans: 0 }
      ]
    },
    bn: {
      projectile: [
        { q: 'বায়ুর বাধা না থাকলে কোন দুটি কোণে ছুড়লে বল ঠিক একই দূরত্বে পড়বে?', opts: ['20° এবং 70°', '45° এবং 90°', '15° এবং 30°'], ans: 0 },
        { q: 'একই কামান চাঁদে (কম অভিকর্ষ g) নিয়ে গেলে অনুভূমিক দূরত্ব কী হবে?', opts: ['কম দূরত্ব', 'অনেক বেশি দূরত্ব', 'একই দূরত্ব'], ans: 1 },
        { q: 'গতিপথের সর্বোচ্চ বিন্দুতে উল্লম্ব বেগ (vy) কত হয়?', opts: ['সর্বোচ্চ', 'শূন্য (0)', 'অভিকর্ষের সমান'], ans: 1 }
      ],
      ohm: [
        { q: 'রোধ স্থির রেখে ভোল্টেজ দ্বিগুণ করলে তড়িৎ প্রবাহ:', opts: ['দ্বিগুণ হবে', 'অর্ধেক হবে', 'একই থাকবে'], ans: 0 },
        { q: 'তড়িৎ প্রবাহ (I) নির্ণয়ের সঠিক সূত্র কোনটি?', opts: ['I = V × R', 'I = R / V', 'I = V / R'], ans: 2 },
        { q: '10 V ব্যাটারি 5 Ω রোধের সাথে যুক্ত করলে প্রবাহ হবে:', opts: ['0.5 A', '2.0 A', '50 A'], ans: 1 }
      ],
      pendulum: [
        { q: 'পৃথিবীতে সরল দোলকের পর্যায়কাল আসলে কোনটির ওপর নির্ভর করে?', opts: ['ববের ভর', 'দড়ির দৈর্ঘ্য', 'ববের রঙ'], ans: 1 },
        { q: 'দড়ির দৈর্ঘ্য ৪ গুণ বাড়ালে পর্যায়কাল কত হবে?', opts: ['৪ গুণ', '২ গুণ', 'অর্ধেক'], ans: 1 },
        { q: 'মঙ্গল গ্রহে (কম অভিকর্ষ) একই দোলক কীভাবে দুলবে?', opts: ['ধীরে (বেশি সময়)', 'দ্রুত (কম সময়)', 'ঠিক একই রকম'], ans: 0 }
      ]
    }
  };

  const CONTROLS_CFG = {
    projectile: [
      { id: 'angle', unit: '°', min: 15, max: 80, step: 5, val: 30 },
      { id: 'speed', unit: 'm/s', min: 10, max: 35, step: 1, val: 25 },
      { id: 'gravity', unit: 'm/s²', min: 1.6, max: 15, step: 0.2, val: 9.8 }
    ],
    ohm: [
      { id: 'voltage', unit: 'V', min: 2, max: 24, step: 1, val: 12 },
      { id: 'resistance', unit: 'Ω', min: 5, max: 40, step: 1, val: 10 }
    ],
    pendulum: [
      { id: 'length', unit: 'm', min: 0.5, max: 3.0, step: 0.1, val: 1.5 },
      { id: 'mass', unit: 'kg', min: 0.5, max: 5.0, step: 0.5, val: 1.0 },
      { id: 'gravity', unit: 'm/s²', min: 1.6, max: 15, step: 0.2, val: 9.8 }
    ],
    cricket: [
      { id: 'angle', unit: '°', min: 10, max: 70, step: 1, val: 30 },
      { id: 'speed', unit: 'm/s', min: 20, max: 36, step: 1, val: 28 }
    ],
    chai: [
      { id: 'speed', unit: 'm/s', min: 2, max: 25, step: 0.1, val: 8 }
    ],
    bin: [
      { id: 'angle', unit: '°', min: 15, max: 80, step: 1, val: 45 },
      { id: 'speed', unit: 'm/s', min: 3, max: 11, step: 0.05, val: 6 }
    ],
    foucault: [
      { id: 'latitude', unit: '°', min: -90, max: 90, step: 1, val: 22.6 },
      { id: 'simSpeed', unit: '×', min: 5, max: 120, step: 5, val: 30 }
    ]
  };

  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.SIM_KEYS = SIM_KEYS;
  root.PhysicsLab.SIM_META = SIM_META;
  root.PhysicsLab.QUIZZES = QUIZZES;
  root.PhysicsLab.CONTROLS_CFG = CONTROLS_CFG;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SIM_KEYS, SIM_META, QUIZZES, CONTROLS_CFG };
  }
})(typeof window !== 'undefined' ? window : globalThis);
