/* ============================================================
   ARDUINO KH — shared script.js
   Sections guard themselves with element checks so this single
   file can be safely included on every page.
   ============================================================ */

/* ---------- Startup login ---------- */
(function startupLogin(){
  const overlay = document.getElementById('loginOverlay');
  const form = document.getElementById('loginForm');
  const nameInput = document.getElementById('userName');
  const emailInput = document.getElementById('userEmail');
  const dobInput = document.getElementById('userDob');
  const message = document.getElementById('loginMessage');
  const welcome = document.getElementById('welcomeMessage');
  const accountToggle = document.getElementById('accountToggle');
  const accountPanel = document.getElementById('accountPanel');
  const profileName = document.getElementById('profileName');
  const profileEmail = document.getElementById('profileEmail');
  const profileUsername = document.getElementById('profileUsername');
  const profileBirthDate = document.getElementById('profileBirthDate');
  const profileId = document.getElementById('profileId');
  const logoutBtn = document.getElementById('logoutBtn');
  const storageKey = 'arduinoKhUser';

  if (!overlay || !form) return;

  function isValidEmail(value){
    return /^[^\s@]+@gmail\.com$/i.test(value.trim());
  }

  function generateUsername(name, email){
    const local = email.split('@')[0];
    return local.toLowerCase().replace(/[^a-z0-9]/g, '') || name.toLowerCase().split(' ')[0] || 'user';
  }

  function generateId(){
    return `KH-${String(Math.floor(Math.random() * 900000) + 100000)}`;
  }

  function formatDate(value){
    try {
      const date = new Date(value);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return value || 'Unknown';
    }
  }

  function renderProfile(user){
    if (!profileName || !profileEmail || !profileUsername || !profileBirthDate || !profileId) return;
    profileName.textContent = user.name || 'Guest User';
    profileEmail.textContent = user.email || 'guest@gmail.com';
    profileUsername.textContent = user.username || generateUsername(user.name || '', user.email || '');
    profileBirthDate.textContent = formatDate(user.dob || '2000-01-01');
    profileId.textContent = user.id || generateId();
  }

  function showLogin(){
    overlay.style.display = 'flex';
    document.body.classList.add('login-open');
    if (welcome) welcome.style.display = 'none';
    if (accountPanel){
      accountPanel.hidden = true;
      accountToggle?.setAttribute('aria-expanded', 'false');
    }
  }

  function hideLogin(user){
    overlay.style.display = 'none';
    document.body.classList.remove('login-open');
    if (welcome){
      welcome.style.display = 'flex';
      welcome.innerHTML = `<span>Welcome, <strong>${user.name}</strong>!</span><span>${user.email}</span>`;
    }
    renderProfile(user);
    document.querySelectorAll('.page').forEach(page => {
      page.style.display = 'none';
    });
    const homePage = document.getElementById('page-home');
    if (homePage) homePage.style.display = 'block';
  }

  function saveUser(user){
    localStorage.setItem(storageKey, JSON.stringify(user));
  }

  function loadSavedUser(){
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && saved.name && saved.email && saved.dob) {
        if (!saved.username) saved.username = generateUsername(saved.name, saved.email);
        if (!saved.id) saved.id = generateId();
        saveUser(saved);
        hideLogin(saved);
        return true;
      }
    } catch (error) {
      console.warn('Unable to read saved login:', error);
    }
    showLogin();
    return false;
  }

  function closePanel(){
    if (accountPanel){
      accountPanel.hidden = true;
      accountToggle?.setAttribute('aria-expanded', 'false');
    }
  }

  function togglePanel(){
    if (!accountPanel) return;
    const visible = !accountPanel.hidden;
    accountPanel.hidden = visible;
    accountToggle?.setAttribute('aria-expanded', visible ? 'false' : 'true');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const dob = dobInput.value;

    if (!name || !email || !dob){
      message.textContent = 'Please enter your name, Gmail address, and birth date.';
      return;
    }

    if (!isValidEmail(email)){
      message.textContent = 'Please use a valid Gmail address ending in @gmail.com.';
      return;
    }

    const user = {
      name,
      email,
      dob,
      username: generateUsername(name, email),
      id: generateId()
    };
    saveUser(user);
    hideLogin(user);
  });

  accountToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePanel();
  });

  document.addEventListener('click', (event) => {
    if (!accountPanel || !accountToggle) return;
    if (accountPanel.contains(event.target) || accountToggle.contains(event.target)) return;
    closePanel();
  });

  logoutBtn?.addEventListener('click', () => {
    localStorage.removeItem(storageKey);
    showLogin();
  });

  loadSavedUser();
})();

/* ---------- Single-page navigation ---------- */
(function pageNavigation(){
  let currentPage = 'home';

  function showPage(pageName){
    // hide all pages
    document.querySelectorAll('.page').forEach(page => {
      page.style.display = 'none';
    });
    // show target page
    const targetPage = document.getElementById(`page-${pageName}`);
    if (targetPage){
      targetPage.style.display = 'block';
      currentPage = pageName;
      // scroll to top
      window.scrollTo(0, 0);
    }
  }

  // setup nav links
  document.querySelectorAll('[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      showPage(page);
      // update active state
      document.querySelectorAll('.nav-links a, .brand').forEach(a => {
        a.classList.remove('active');
      });
      document.querySelectorAll(`[data-page="${page}"]`).forEach(a => {
        a.classList.add('active');
      });
    });
  });

  // show home page by default
  showPage('home');
})();

/* ---------- Nav active link ---------- */
(function highlightNav(){
  // This function is kept for compatibility but navigation is now
  // handled by the pageNavigation function above for single-page app
})();

/* ============================================================
   LEARN PAGE — lesson path
   ============================================================ */
(function learnPage(){
  const card = document.getElementById('lessonCard');
  if (!card) return;

  const lessons = [
    {
      title: "What is Arduino?",
      body: `<p>Arduino is a tiny, cheap computer board that you can program to sense and control the real world. It has no screen and no keyboard — it just runs the code you upload to it, over and over, forever.</p>
             <p>Think of it as the "brain" you plug into a project. You write instructions on your laptop, upload them once, and the Arduino keeps following those instructions on its own — even after you unplug your laptop.</p>
             <ul>
               <li>Costs only a few dollars</li>
               <li>Programmed using simple, beginner-friendly code</li>
               <li>Used in robots, smart homes, farms, and school projects across Cambodia</li>
             </ul>`
    },
    {
      title: "What is a Microcontroller?",
      body: `<p>Inside every Arduino board sits a <code>microcontroller</code> — a single chip that contains a processor, memory, and input/output pins all in one place.</p>
             <p>A regular computer runs many programs at once. A microcontroller is built to do <strong>one job, very reliably, forever</strong> — like checking a sensor every second and reacting instantly.</p>
             <p>That's exactly why microcontrollers run traffic lights, washing machines, and — as you'll build later in this course — street lights.</p>`
    },
    {
      title: "Input vs Output",
      body: `<p>Every Arduino project is built from two kinds of signals:</p>
             <ul>
               <li><strong>Input</strong> — information coming <em>into</em> the board, like light level, temperature, or a button press.</li>
               <li><strong>Output</strong> — an action the board sends <em>out</em>, like turning on an LED, spinning a motor, or sounding a buzzer.</li>
             </ul>
             <p>Almost every lesson from here on is really just: <code>read an input → decide → trigger an output</code>.</p>`
    },
    {
      title: "Sensors Basics",
      body: `<p>A sensor is a component that turns something happening in the real world into an electrical signal the Arduino can read.</p>
             <p>In this course you'll meet the <code>LDR (Light Dependent Resistor)</code> — a small sensor whose resistance drops when light hits it. Arduino reads that as a number: low value in the dark, high value in bright light.</p>
             <p>Other common sensors include temperature sensors, motion sensors (PIR), and distance sensors (ultrasonic) — same idea, different signal.</p>`
    },
    {
      title: "IF / ELSE Logic",
      body: `<p><code>IF / ELSE</code> is how your Arduino makes decisions. It reads a condition, and chooses one of two paths.</p>
             <p>In plain English:</p>
             <ul>
               <li><code>IF</code> light level is <strong>low</strong> → turn LED <strong>ON</strong></li>
               <li><code>ELSE</code> (light level is high) → turn LED <strong>OFF</strong></li>
             </ul>
             <p>That's the entire brain of a smart street light. In the next project, you'll build exactly this logic yourself using drag-and-drop blocks.</p>`
    }
  ];

  let current = 0;
  const pathEl = document.getElementById('lessonPath');
  const fillEl = document.getElementById('progressFill');

  function renderPath(){
    pathEl.innerHTML = lessons.map((l, i) => `
      <div class="lesson-node ${i === current ? 'active' : ''} ${i < current ? 'done' : ''}" data-index="${i}">
        <span class="dot"><span>${i + 1}</span></span>
        <span>${l.title}</span>
      </div>
    `).join('');
    pathEl.querySelectorAll('.lesson-node').forEach(node => {
      node.addEventListener('click', () => {
        current = parseInt(node.dataset.index, 10);
        render();
      });
    });
  }

  function render(){
    const l = lessons[current];
    card.innerHTML = `
      <span class="pin-label">Lesson ${String(current + 1).padStart(2, '0')} / ${String(lessons.length).padStart(2, '0')}</span>
      <h2>${l.title}</h2>
      <div class="lesson-body">${l.body}</div>
      <div class="lesson-nav">
        <button class="btn btn-secondary" id="prevBtn" ${current === 0 ? 'disabled' : ''}>← Back</button>
        <button class="btn btn-primary" id="nextBtn">${current === lessons.length - 1 ? 'Finish course →' : 'Next lesson →'}</button>
      </div>
    `;
    fillEl.style.width = `${((current) / (lessons.length - 1)) * 100}%`;
    renderPath();

    document.getElementById('prevBtn').addEventListener('click', () => {
      if (current > 0){ current--; render(); }
    });
    document.getElementById('nextBtn').addEventListener('click', () => {
      if (current < lessons.length - 1){
        current++;
        render();
      } else {
        card.innerHTML = `
          <span class="pin-label">Course complete</span>
          <h2>Nice work! 🎉</h2>
          <div class="lesson-body">
            <p>You've covered the fundamentals every Arduino builder needs: what the board is, how it thinks in input/output, and how it makes decisions with IF/ELSE.</p>
            <p>Ready to put it to work? Build your first real circuit logic in the Smart Street Light project.</p>
          </div>
          <div class="lesson-nav">
            <button class="btn btn-secondary" id="restartBtn">↺ Restart lessons</button>
            <a class="btn btn-primary" href="#" data-page="home">Back Home</a>
          </div>
        `;
        fillEl.style.width = '100%';
        document.getElementById('restartBtn').addEventListener('click', () => { current = 0; render(); });
        
        // Add event listener for Back Home button (dynamically created)
        const backHomeBtn = card.querySelector('[data-page="home"]');
        if (backHomeBtn) {
          backHomeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // hide all pages
            document.querySelectorAll('.page').forEach(page => {
              page.style.display = 'none';
            });
            // show home page
            document.getElementById('page-home').style.display = 'block';
            window.scrollTo(0, 0);
            // update active state
            document.querySelectorAll('.nav-links a, .brand').forEach(a => {
              a.classList.remove('active');
            });
            document.querySelectorAll('[data-page="home"]').forEach(a => {
              a.classList.add('active');
            });
          });
        }
      }
    });
  }

  render();
})();

/* ============================================================
   PROJECT PAGE — drag & drop / click-to-build logic blocks
   ============================================================ */
(function streetlightBuilder(){
  const tray = document.getElementById('blockTray');
  if (!tray) return;

  const runBtn = document.getElementById('runSimBtn');
  const clearBtn = document.getElementById('clearRulesBtn');
  const feedback = document.getElementById('simFeedback');
  const led = document.getElementById('ledBulb');
  const simStatus = document.getElementById('simStatus');
  const dayBtn = document.getElementById('dayModeBtn');
  const nightBtn = document.getElementById('nightModeBtn');
  const rows = Array.from(document.querySelectorAll('.rule-row'));

  let mode = 'day'; // day | night

  /* --- drag events for tray blocks --- */
  tray.querySelectorAll('.logic-block').forEach(block => {
    block.setAttribute('draggable', 'true');
    block.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', JSON.stringify({
        label: block.textContent.trim(),
        type: block.dataset.type
      }));
    });
    // click-to-add fallback (mobile / accessibility)
    block.addEventListener('click', () => {
      const firstOpenSlot = findFirstOpenSlot();
      if (firstOpenSlot) addBlockToSlot(firstOpenSlot, block.textContent.trim(), block.dataset.type);
    });
  });

  rows.forEach(row => {
    row.addEventListener('dragover', e => { e.preventDefault(); row.classList.add('drag-over'); });
    row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
    row.addEventListener('drop', handleDrop);
  });

  function findFirstOpenSlot(row){
    const scope = row ? [row] : rows;
    for (const r of scope){
      const slot = r.querySelector('.slot-placeholder:not(.filled)');
      if (slot) return slot;
    }
    return null;
  }

  function addBlockToSlot(slot, label, type){
    const chip = document.createElement('span');
    chip.className = 'logic-block';
    chip.dataset.type = type;
    chip.dataset.label = label;
    chip.innerHTML = `${label} <span class="remove-x">✕</span>`;
    chip.querySelector('.remove-x').addEventListener('click', (e) => {
      e.stopPropagation();
      const ph = document.createElement('span');
      ph.className = 'slot-placeholder';
      ph.dataset.slot = slot.dataset.slot;
      ph.textContent = slot.dataset.placeholder;
      chip.replaceWith(ph);
    });
    slot.classList.add('filled');
    slot.dataset.placeholder = slot.textContent;
    slot.replaceWith(chip);
  }

  function readRule(rowId){
    const row = document.getElementById(rowId);
    const chips = Array.from(row.querySelectorAll('.logic-block')).map(c => c.dataset.label.toUpperCase());
    return chips;
  }

  function ruleMatches(chips, wantState, wantOutput){
    // exact-match against block labels — avoids "LIGHT SENSOR" falsely
    // satisfying a check for the "LIGHT" state block via substring match
    const hasState = chips.includes(wantState);
    const hasOutput = chips.includes(wantOutput);
    const hasIf = chips.includes('IF');
    const hasSensor = chips.includes('LIGHT SENSOR');
    return hasIf && hasSensor && hasState && hasOutput;
  }

  // store original template so "clear" can fully restore placeholders
  rows.forEach(row => { row.dataset.template = row.innerHTML; });

  function resetSlots(){
    rows.forEach(row => {
      row.innerHTML = row.dataset.template;
      row.addEventListener('dragover', e => { e.preventDefault(); row.classList.add('drag-over'); });
      row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
      row.addEventListener('drop', handleDrop);
    });
  }

  function handleDrop(e){
    e.preventDefault();
    const row = e.currentTarget;
    row.classList.remove('drag-over');
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const slot = findFirstOpenSlot(row);
    if (slot) addBlockToSlot(slot, data.label, data.type);
  }

  clearBtn.addEventListener('click', () => {
    resetSlots();
    feedback.textContent = '';
    feedback.className = 'sim-feedback';
    led.classList.remove('on');
  });

  /* --- day / night toggle --- */
  function setMode(newMode){
    mode = newMode;
    dayBtn.classList.toggle('active', mode === 'day');
    nightBtn.classList.toggle('active', mode === 'night');
    simStatus.textContent = mode === 'day' ? '☀️ DAY MODE — bright light detected' : '🌙 NIGHT MODE — darkness detected';
  }
  dayBtn.addEventListener('click', () => setMode('day'));
  nightBtn.addEventListener('click', () => setMode('night'));
  setMode('day');

  /* --- run simulation --- */
  runBtn.addEventListener('click', () => {
    const darkRule = readRule('ruleDark');   // expect IF LIGHT SENSOR DARK -> LED ON
    const lightRule = readRule('ruleLight');  // expect IF LIGHT SENSOR LIGHT -> LED OFF

    const darkRuleOk = ruleMatches(darkRule, 'DARK', 'ON');
    const lightRuleOk = ruleMatches(lightRule, 'LIGHT', 'OFF');

    if (!darkRuleOk || !lightRuleOk){
      led.classList.remove('on');
      feedback.textContent = "⚠️ Your logic isn't complete yet. Make sure Rule 1 reads IF · LIGHT SENSOR · DARK · LED · ON, and Rule 2 reads IF · LIGHT SENSOR · LIGHT · LED · OFF.";
      feedback.className = 'sim-feedback incorrect';
      return;
    }

    const shouldBeOn = mode === 'night';
    led.classList.toggle('on', shouldBeOn);
    feedback.textContent = shouldBeOn
      ? "✅ Correct! It's dark outside, your rule fired IF DARK → LED ON, and the street light turned on."
      : "✅ Correct! It's daytime, your rule fired IF LIGHT → LED OFF, and the street light stayed off.";
    feedback.className = 'sim-feedback correct';
  });
})();

/* ============================================================
   AI TUTOR PAGE — mock chat
   ============================================================ */
(function aiTutorPage(){
  const form = document.getElementById('chatForm');
  if (!form) return;

  const input = document.getElementById('chatInput');
  const messages = document.getElementById('chatMessages');
  const suggestions = document.querySelectorAll('.suggestion-chip');

  function addMessage(text, sender){
    const el = document.createElement('div');
    el.className = `msg ${sender}`;
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
    return el;
  }

  function showTyping(){
    const el = document.createElement('div');
    el.className = 'msg bot typing';
    el.innerHTML = '<span></span><span></span><span></span>';
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
    return el;
  }

  function getMockResponse(raw){
    const message = raw.toLowerCase();

    if (message.includes('arduino')){
      return "Arduino is a small, beginner-friendly microcontroller board. You write simple code, upload it once, and the board keeps running that code on its own — reading sensors and controlling things like LEDs or motors.";
    }
    if (message.includes('sensor')){
      return "A sensor turns something in the real world — light, heat, motion, distance — into an electrical signal Arduino can read. For example, an LDR (light sensor) outputs a low value in the dark and a high value in bright light.";
    }
    if (message.includes('led')){
      return "An LED is a small light that turns on when current flows through it in the correct direction. On Arduino, you control an LED by setting one of its output pins to HIGH (on) or LOW (off).";
    }
    if (message.includes('if') || message.includes('else') || message.includes('logic')){
      return "IF/ELSE is how Arduino makes decisions. For example: IF the light sensor reads 'dark', turn the LED ON. ELSE (it's bright), turn the LED OFF. That single rule is the whole brain of a smart street light!";
    }
    if (message.includes('microcontroller') || message.includes('chip')){
      return "A microcontroller is the single chip at the heart of an Arduino board — it has a processor, memory, and input/output pins built in, and it's designed to do one job reliably, forever.";
    }
    if (message.includes('street light') || message.includes('streetlight')){
      return "The Smart Street Light project uses a light sensor (LDR) to check how bright it is. When it gets dark, Arduino runs an IF rule that switches an LED (standing in for the street light) ON. Check out the Projects page to build it yourself!";
    }
    if (message.includes('help') || message.includes('start') || message.includes('beginner')){
      return "Welcome! Here's a good beginner path: 1) Read the 'What is Arduino?' lesson, 2) Learn input vs output, 3) Try the Smart Street Light project to see sensors and logic in action. Ask me about 'sensor', 'led', or 'logic' any time!";
    }
    if (message.includes('thank')){
      return "You're welcome! Keep building — every robotics engineer started exactly where you are now. 🚀";
    }
    if (message.includes('hello') || message.includes('hi ') || message === 'hi'){
      return "Hey there! I'm your Arduino tutor. Ask me about Arduino, sensors, LEDs, or IF/ELSE logic — or just say 'help' to get started.";
    }

    return "I'm a simple demo tutor for now, so I know most about Arduino, sensors, LEDs, and IF/ELSE logic. Try asking me about one of those, or type 'help' for a beginner path!";
  }

  function handleSend(){
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, 'user');
    input.value = '';

    const typingEl = showTyping();
    const delay = 500 + Math.random() * 500;
    setTimeout(() => {
      typingEl.remove();
      addMessage(getMockResponse(text), 'bot');
    }, delay);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    handleSend();
  });

  suggestions.forEach(chip => {
    chip.addEventListener('click', () => {
      input.value = chip.textContent.trim();
      handleSend();
    });
  });
})();

/* ============================================================
   CIRCUITSCAN PAGE — AI-powered component identification
   ============================================================ */
(function circuitScanPage(){
  const page = document.getElementById('page-cscan');
  if (!page) return;

  const API_KEY = 'PUT YOUR GEMINI API KEY HERE';
  const TAB_BUTTONS = page.querySelectorAll('.cscan-tab');
  const PANELS = page.querySelectorAll('.cscan-panel');
  const uploadZone = page.querySelector('#uploadDropZone');
  const fileInput = page.querySelector('#fileInput');
  const previewThumb = page.querySelector('#previewThumb');
  const identifyBtn = page.querySelector('#identifyBtn');
  const scanStatus = page.querySelector('#scanStatus');
  const scanError = page.querySelector('#scanError');
  const resultCard = page.querySelector('#resultCard');
  const kitContent = page.querySelector('#kitContent');
  const libraryGrid = page.querySelector('#libraryGrid');
  const accordion = page.querySelector('#cscanAccordion');
  const troubleshootGrid = page.querySelector('#troubleshootGrid');
  const suggestionsContainer = page.querySelector('#suggestionsCscan');
  const chatForm = page.querySelector('#chatFormCscan');
  const chatMessages = page.querySelector('#chatMessagesCscan');
  const chatInput = page.querySelector('#chatInputCscan');

  let currentImageData = null;
  let kitItems = loadKit();

  const LIBRARY_ITEMS = [
    { name: 'Arduino Uno R3', category: 'Microcontroller board', level: 'Beginner', uses: ['Basic robotics', 'LED projects', 'sensor inputs'], mistakes: ['Wrong USB cable', '5V vs 3.3V supply', 'Pins miswired'], voltage: '5V USB powered' },
    { name: 'Arduino Mega 2560', category: 'Microcontroller board', level: 'Intermediate', uses: ['Large pin count', 'multiple shields', 'robot control'], mistakes: ['Forgetting reset', 'incorrect shield alignment'], voltage: '5V USB / external' },
    { name: 'Arduino Nano', category: 'Microcontroller board', level: 'Beginner', uses: ['Compact builds', 'breadboard prototyping'], mistakes: ['Reversed USB plug', '3.3V logic misuse'], voltage: '5V USB / 7-12V VIN' },
    { name: 'ESP32 DevKit', category: 'Microcontroller board', level: 'Intermediate', uses: ['Wi-Fi projects', 'IoT sensors', 'Bluetooth'], mistakes: ['Wrong logic voltage', 'USB driver issues'], voltage: '5V USB / 3.3V logic' },
    { name: 'ESP8266', category: 'Microcontroller board', level: 'Intermediate', uses: ['Wi-Fi sensors', 'smart home'], mistakes: ['3.3V only', 'unstable power'], voltage: '3.3V' },
    { name: 'Raspberry Pi Pico', category: 'Microcontroller board', level: 'Beginner', uses: ['MicroPython', 'sensor prototyping'], mistakes: ['Wrong pinout', '5V supply error'], voltage: '3.3V logic' },
    { name: 'Breadboard', category: 'Prototyping', level: 'Beginner', uses: ['Temporary circuits', 'wiring practice'], mistakes: ['Misplaced rows', 'power rail confusion'], voltage: 'Passive board' },
    { name: 'Jumper Wires', category: 'Prototyping', level: 'Beginner', uses: ['Breadboard connections', 'sensor wiring'], mistakes: ['Loose connections', 'wrong pin'], voltage: '3.3V / 5V' },
    { name: 'Resistors', category: 'Passive component', level: 'Beginner', uses: ['LED current limiting', 'pull-ups', 'voltage division'], mistakes: ['Wrong value', 'power rating exceeded'], voltage: 'Depends on circuit' },
    { name: 'LED', category: 'Actuator', level: 'Beginner', uses: ['Indicator lights', 'status signals'], mistakes: ['No resistor', 'reversed polarity'], voltage: '2V-3V depending color' },
    { name: 'Push Button', category: 'Input', level: 'Beginner', uses: ['User input', 'reset switches'], mistakes: ['Floating pin', 'wrong wiring'], voltage: '3.3V / 5V' },
    { name: 'Potentiometer', category: 'Sensor', level: 'Beginner', uses: ['Volume control', 'analog input'], mistakes: ['Wrong wiring', 'no shared ground'], voltage: '3.3V / 5V' },
    { name: 'DHT11 / DHT22', category: 'Sensor', level: 'Beginner', uses: ['Temperature', 'humidity'], mistakes: ['Data pin pull-up missing', 'wrong timing'], voltage: '3.3V / 5V' },
    { name: 'HC-SR04', category: 'Sensor', level: 'Beginner', uses: ['Distance sensing', 'obstacle detection'], mistakes: ['Wrong echo/trig wiring', 'no 5V logic protection'], voltage: '5V' },
    { name: 'PIR Motion Sensor', category: 'Sensor', level: 'Beginner', uses: ['Motion detection', 'security'], mistakes: ['No warm-up time', 'incorrect output wiring'], voltage: '5V' },
    { name: 'Servo Motor', category: 'Actuator', level: 'Intermediate', uses: ['Robotics', 'position control'], mistakes: ['Wrong power source', 'no common ground'], voltage: '4.8V - 6V' },
    { name: 'Relay Module', category: 'Actuator', level: 'Intermediate', uses: ['High voltage control', 'motor switching'], mistakes: ['No flyback diode', 'wrong coil voltage'], voltage: '5V trigger' },
    { name: 'Buzzer', category: 'Actuator', level: 'Beginner', uses: ['Alerts', 'tone output'], mistakes: ['Wrong polarity', 'overvoltage'], voltage: '3.3V / 5V' },
    { name: 'OLED Display', category: 'Output', level: 'Intermediate', uses: ['Project status', 'sensor readouts'], mistakes: ['I2C address mismatch', 'wrong power pins'], voltage: '3.3V' }
  ];

  const LEARN_TOPICS = [
    { title: "What's the difference between Arduino and ESP32?", body: "Arduino boards are easy-to-use microcontroller platforms. ESP32 adds built-in Wi-Fi, Bluetooth, and faster performance, but usually needs more careful 3.3V wiring and driver setup." },
    { title: 'Digital vs analog pins', body: 'Digital pins read or write on/off signals. Analog pins measure a range of voltages. Use digital for buttons and LEDs, analog for sensors like potentiometers or light sensors.' },
    { title: 'What is PWM?', body: 'PWM turns a pin on and off quickly to simulate analog output. Use it to dim LEDs, control motors, or set servo positions without true analog voltage.' },
    { title: 'Reading a datasheet', body: 'A datasheet tells you operating voltage, pin functions, and safe current. Find the power pins first, then note recommended wiring and any warnings before connecting.' },
    { title: 'Breadboard basics', body: 'Breadboards have connected rows under the board. Power rails run along the edge, while columns form the circuit path. Always double-check the row layout before placing components.' },
    { title: 'I2C vs SPI vs UART', body: 'I2C uses two wires for many devices, SPI uses four wires for fast transfers, and UART uses two wires for serial text. Match your board\'s supported interface to the sensor or display you want to use.' },
    { title: 'Powering your project safely', body: 'Never exceed a board\'s rated voltage and connect grounds before power. Use the correct supply, keep wiring tidy, and never touch the circuit while it is powered.' }
  ];

  const TROUBLESHOOT_GUIDE = [
    { title: 'Board not detected', fix: 'Try a different USB cable, check drivers, and confirm the right COM/port is selected.' },
    { title: 'Sensor values jump or read NaN', fix: 'Check wiring, add a pull-up or pull-down resistor, and verify the sensor\'s operating voltage.' },
    { title: 'LED won\'t light', fix: 'Confirm the LED polarity and use a current-limiting resistor.' },
    { title: 'Motor not spinning', fix: 'Supply enough current, use a driver module, and wire ground correctly.' },
    { title: 'Code uploads but nothing happens', fix: 'Check the right board type, power source, and ensure the correct pins are used.' },
    { title: 'Short circuit / component hot', fix: 'Disconnect power immediately, inspect the wiring, and replace any damaged parts.' },
    { title: 'Wrong COM port', fix: 'Match the board\'s serial port in your IDE and reconnect USB if needed.' },
    { title: 'Missing driver', fix: 'Install the board\'s USB driver from the manufacturer or use a known driver package.' },
    { title: 'Loose breadboard connection', fix: 'Press wires and components firmly into the breadboard and use shorter jumpers.' },
    { title: 'Brownout resets', fix: 'Use a stable power supply and add a capacitor or regulator if voltage drops under load.' },
    { title: 'Mismatched logic voltage', fix: 'Use 3.3V logic chips with 3.3V boards, and do not connect 5V signals directly to 3.3V pins.' },
    { title: 'Reversed diode/LED', fix: 'Swap the LED or diode orientation so current flows the correct direction.' },
    { title: 'Blown fuse/resistor', fix: 'Replace the damaged part and verify the circuit current before powering again.' },
    { title: 'Wi-Fi won\'t connect on ESP32', fix: 'Check your SSID/password and confirm the board has the correct firmware.' },
    { title: 'Servo jitter', fix: 'Use a separate power supply and add a capacitor across the servo power rails.' }
  ];

  const CHAT_SUGGESTIONS = [
    'What is Arduino?',
    'How do I wire a sensor?',
    'Why won\'t my LED light?',
    'Is this safe to power?',
    'Help with ESP32 Wi-Fi'
  ];

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function activateCscanTab(tabName) {
    TAB_BUTTONS.forEach(btn => btn.classList.toggle('active', btn.dataset.cscanTab === tabName));
    PANELS.forEach(panel => panel.classList.toggle('active', panel.dataset.cscanPanel === tabName));
  }

  TAB_BUTTONS.forEach(button => {
    button.addEventListener('click', () => activateCscanTab(button.dataset.cscanTab));
  });

  function setStatus(message, show = true) {
    if (!scanStatus) return;
    scanStatus.textContent = message;
    scanStatus.classList.toggle('hide', !show);
  }

  function setError(message) {
    if (!scanError) return;
    scanError.textContent = message;
    scanError.classList.toggle('hide', !message);
  }

  function updatePreview(src) {
    if (!previewThumb) return;
    previewThumb.innerHTML = '';
    if (!src) {
      previewThumb.innerHTML = '<span>Preview will appear here</span>';
      return;
    }
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Component preview';
    previewThumb.appendChild(img);
  }

  function resizeImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => {
          const maxDim = 1000;
          const ratio = Math.min(maxDim / image.width, maxDim / image.height, 1);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(image.width * ratio);
          canvas.height = Math.round(image.height * ratio);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          const thumbCanvas = document.createElement('canvas');
          const thumbMax = 360;
          const thumbRatio = Math.min(thumbMax / canvas.width, thumbMax / canvas.height, 1);
          thumbCanvas.width = Math.round(canvas.width * thumbRatio);
          thumbCanvas.height = Math.round(canvas.height * thumbRatio);
          thumbCanvas.getContext('2d').drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
          resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.78), thumbUrl: thumbCanvas.toDataURL('image/jpeg', 0.78) });
        };
        image.onerror = () => reject(new Error('Unable to load image.'));
        image.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
  }

  async function handleFile(file) {
    setError('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    try {
      const { dataUrl, thumbUrl } = await resizeImage(file);
      updatePreview(thumbUrl);
      currentImageData = dataUrl.split(',')[1];
      setStatus('Image ready. Press Identify component.');
      resultCard?.classList.add('hide');
    } catch (err) {
      setError(err.message);
    }
  }

  fileInput?.addEventListener('change', () => handleFile(fileInput.files[0]));
  uploadZone?.addEventListener('dragover', event => {
    event.preventDefault();
    uploadZone.classList.add('dragover');
  });
  uploadZone?.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
  uploadZone?.addEventListener('drop', event => {
    event.preventDefault();
    uploadZone.classList.remove('dragover');
    if (event.dataTransfer.files.length) {
      fileInput.files = event.dataTransfer.files;
      handleFile(event.dataTransfer.files[0]);
    }
  });

  function stripJson(text) {
    const cleaned = String(text || '').replace(/```json|```/gi, '').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    const match = cleaned.match(/\{.*\}$/);
    return match ? match[0] : cleaned;
  }

  function parseModelResponse(body) {
    const rawText = body.output_text || (body.candidates?.[0]?.content?.find(item => item.type === 'output_text')?.text) || body.candidates?.[0]?.content?.[0]?.text || '';
    const payload = stripJson(rawText);
    try {
      return JSON.parse(payload);
    } catch (err) {
      throw new Error('Failed to parse model response. Make sure the API returns strict JSON.');
    }
  }

  function buildIssueHtml(issue) {
    return `<div class="spec-item"><span>${escapeHtml(issue.name || 'Issue')}</span><strong>${escapeHtml(issue.description || issue.fix || 'Check this item')}</strong><small style="color: var(--ink-soft);">Fix: ${escapeHtml(issue.fix || 'Inspect and replace')}</small></div>`;
  }

  function renderResultCard(data) {
    if (!resultCard) return;
    const statusMap = {
      good: ['Ready to use', 'status-good'],
      minor_wear: ['Minor wear', 'status-warn'],
      damaged: ['Damaged', 'status-bad'],
      unclear: ['Unclear', 'status-warn']
    };
    const [conditionLabel, conditionClass] = statusMap[data.condition_status] || ['Unknown', 'status-warn'];
    const issuesHtml = Array.isArray(data.issues) && data.issues.length ? data.issues.map(buildIssueHtml).join('') : '<div class="spec-item"><span>No flagged issues</span><strong>Looks okay from the image</strong></div>';
    const voltage = escapeHtml(data.specs?.operating_voltage || 'Unknown');
    resultCard.innerHTML = `
      <div class="section-title">
        <div>
          <h2>Identification result</h2>
          <p>Review the condition, specs, and safety notes before adding this item to your kit.</p>
        </div>
        <span class="status-pill ${conditionClass}">${escapeHtml(conditionLabel)}</span>
      </div>
      <div class="preview-card">
        <div class="preview-thumb"><img src="data:image/jpeg;base64,${escapeHtml(currentImageData || '')}" alt="Identified component"></div>
        <div class="preview-meta">
          <div><strong style="font-size:1.2rem;">${escapeHtml(data.component_name || 'Unknown')}</strong></div>
          <div>${escapeHtml(data.category || 'Other')}</div>
          <div class="badge-row">
            <span class="badge ${data.confidence === 'low' ? 'low' : data.confidence === 'medium' ? 'warn' : ''}">Confidence: ${escapeHtml(data.confidence || 'unknown')}</span>
            <span class="badge neutral">Voltage: ${voltage}</span>
          </div>
          <div style="margin-top:14px; color: var(--ink-soft);">${escapeHtml(data.identification_notes || 'No notes available.')}</div>
          <button type="button" class="btn btn-primary btn-block" id="saveToKitBtn">Add to my kit</button>
        </div>
      </div>
      <div class="badge-row" style="margin-top: 18px; gap:12px;">
        <span class="badge">Condition: ${escapeHtml(data.condition_status || 'unknown')}</span>
        <span class="badge">Communication: ${escapeHtml(data.specs?.communication || 'Unknown')}</span>
        <span class="badge">Power: ${escapeHtml(data.specs?.power_source || 'Unknown')}</span>
      </div>
      <div class="cscan-spec-grid">
        <div class="spec-item"><span>Operating voltage</span><strong>${voltage}</strong></div>
        <div class="spec-item"><span>Logic level</span><strong>${escapeHtml(data.specs?.logic_level || 'Unknown')}</strong></div>
        <div class="spec-item"><span>Key pins</span><strong>${escapeHtml(data.specs?.key_pins || 'Unknown')}</strong></div>
        <div class="spec-item"><span>Communication</span><strong>${escapeHtml(data.specs?.communication || 'Unknown')}</strong></div>
      </div>
      <div class="section-title" style="margin-top: 24px; gap: 10px;">
        <div><h3 style="margin:0;">Safety notes</h3><p style="margin:6px 0 0; color: var(--ink-soft);">${escapeHtml(data.safety_notes || 'Use proper voltage and ESD protection.')}</p></div>
      </div>
      <div class="panel" style="margin-top: 10px;">${escapeHtml(data.getting_started || 'Wire the module to provide power, ground, and the main signal pin first.')}</div>
      <div class="section-title" style="margin-top: 22px;"><div><h3 style="margin:0;">Issues found</h3></div></div>
      <div class="grid grid-2">${issuesHtml}</div>
    `;
    resultCard.classList.remove('hide');
    const saveBtn = resultCard.querySelector('#saveToKitBtn');
    saveBtn?.addEventListener('click', () => {
      addToKit(data);
      activateCscanTab('kit');
    });
  }

  async function identifyComponent() {
    setError('');
    if (!currentImageData) {
      setError('Please upload an image before identifying.');
      return;
    }
    if (API_KEY === 'PUT YOUR GEMINI API KEY HERE') {
      setError('Please replace the API_KEY placeholder with your Gemini API key before identifying.');
      return;
    }
    setStatus('Reading the board...');

    try {
      const system = 'You are an electronics engineer and educator. Identify the board or component from the provided photo. Return strict raw JSON only with keys: component_name, category, confidence, identification_notes, condition_status, issues, specs, safety_notes, getting_started.';
      const user = 'Image data is provided. If uncertain, answer with the most likely part and set confidence to low. Use categories like microcontroller board, sensor, actuator, passive component, power, prototyping, other. No markdown.';

      const response = await fetch('https://api.generativeai.google/v1beta2/models/gemini-2.5-flash:generateContent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: 'gemini-2.5-flash',
          input: [
            { role: 'system', content: system },
            { role: 'user', content: user },
            { type: 'image', image: { mimeType: 'image/jpeg', data: currentImageData } }
          ]
        })
      });

      if (!response.ok) {
        const detail = await response.text();
        throw new Error(`Identification failed: ${response.status} ${response.statusText} ${detail}`);
      }

      const body = await response.json();
      const parsed = parseModelResponse(body);
      renderResultCard(parsed);
      setStatus('Identification complete.');
    } catch (err) {
      setError(err.message);
      resultCard?.classList.add('hide');
      setStatus('');
    }
  }

  identifyBtn?.addEventListener('click', identifyComponent);

  function loadKit() {
    try {
      return JSON.parse(localStorage.getItem('circuitscan-kit') || '[]');
    } catch {
      return [];
    }
  }

  function saveKit() {
    localStorage.setItem('circuitscan-kit', JSON.stringify(kitItems));
  }

  function addToKit(item) {
    const stored = {
      id: `cscan-${Date.now()}`,
      thumbnail: currentImageData,
      component_name: item.component_name || 'Unknown',
      category: item.category || 'Other',
      identification_notes: item.identification_notes || '',
      condition_status: item.condition_status || 'unclear',
      specs: item.specs || {},
      status: item.condition_status === 'good' ? 'ready to use' : item.condition_status === 'damaged' ? 'needs part' : 'check wiring'
    };
    kitItems.unshift(stored);
    saveKit();
    renderKit();
  }

  function renderKit() {
    if (!kitContent) return;
    if (!kitItems.length) {
      kitContent.innerHTML = `<div class="panel"><p><strong>Your kit is empty.</strong> Identify a component in the Scan tab and add it here to build your library.</p></div>`;
      return;
    }
    kitContent.innerHTML = kitItems.map(item => `
      <div class="kit-card">
        <div class="kit-thumb"><img src="data:image/jpeg;base64,${escapeHtml(item.thumbnail || '')}" alt="${escapeHtml(item.component_name)}"></div>
        <div class="kit-body">
          <div class="kit-title"><span>${escapeHtml(item.component_name)}</span><small>${escapeHtml(item.category)}</small></div>
          <div class="status-pill ${item.status === 'ready to use' ? 'status-good' : item.status === 'needs part' ? 'status-bad' : 'status-warn'}">${escapeHtml(item.status)}</div>
          <div style="color: var(--ink-soft); margin-top: 10px;">${escapeHtml(item.identification_notes || 'No notes available.')}</div>
        </div>
        <div class="kit-actions">
          <button type="button" class="btn btn-secondary" data-action="view" data-id="${escapeHtml(item.id)}">View specs again</button>
          <button type="button" class="btn btn-alt" data-action="remove" data-id="${escapeHtml(item.id)}">Remove</button>
        </div>
      </div>
    `).join('');
  }

  kitContent?.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;
    const item = kitItems.find(entry => entry.id === id);
    if (!item) return;
    if (action === 'remove') {
      kitItems = kitItems.filter(entry => entry.id !== id);
      saveKit();
      renderKit();
    }
    if (action === 'view') {
      currentImageData = item.thumbnail;
      updatePreview(`data:image/jpeg;base64,${item.thumbnail}`);
      renderResultCard(item);
      activateCscanTab('scan');
    }
  });

  function renderLibrary() {
    if (!libraryGrid) return;
    libraryGrid.innerHTML = LIBRARY_ITEMS.map(item => `
      <div class="library-card">
        <div class="library-thumb">${escapeHtml(item.name.split(' ').map(word => word[0]).join(''))}</div>
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;"><strong>${escapeHtml(item.name)}</strong><span class="level-pill">${escapeHtml(item.level)}</span></div>
          <p style="color: var(--ink-soft); margin: 10px 0 12px;">${escapeHtml(item.category)}</p>
        </div>
        <div>
          <strong>Common uses</strong>
          <ul style="margin: 8px 0 0 18px; padding:0; color: var(--ink-soft);">${item.uses.map(use => `<li>${escapeHtml(use)}</li>`).join('')}</ul>
        </div>
        <div>
          <strong>Common mistakes</strong>
          <ul style="margin: 8px 0 0 18px; padding:0; color: var(--ink-soft);">${item.mistakes.map(use => `<li>${escapeHtml(use)}</li>`).join('')}</ul>
        </div>
        <div style="margin-top: 12px;"><strong>Voltage:</strong> ${escapeHtml(item.voltage)}</div>
      </div>
    `).join('');
  }

  function renderLearnTopics() {
    if (!accordion) return;
    accordion.innerHTML = LEARN_TOPICS.map((topic, index) => `
      <div class="accordion-item">
        <button type="button" class="accordion-trigger" data-index="${index}">
          <span>${escapeHtml(topic.title)}</span>
          <span>+</span>
        </button>
        <div class="accordion-panel" id="cscan-panel-${index}"><p>${escapeHtml(topic.body)}</p></div>
      </div>
    `).join('');
    accordion.querySelectorAll('.accordion-trigger').forEach(button => {
      button.addEventListener('click', () => {
        const index = button.dataset.index;
        const panel = page.querySelector(`#cscan-panel-${index}`);
        const open = panel.classList.toggle('open');
        button.querySelector('span:last-child').textContent = open ? '-' : '+';
      });
    });
  }

  function renderTroubleshoot() {
    if (!troubleshootGrid) return;
    troubleshootGrid.innerHTML = TROUBLESHOOT_GUIDE.map(item => `
      <div class="trouble-card">
        <strong>${escapeHtml(item.title)}</strong>
        <p style="margin: 10px 0 0; color: var(--ink-soft);">${escapeHtml(item.fix)}</p>
      </div>
    `).join('');
  }

  function formatChatText(text) {
    return escapeHtml(text)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code style="background: rgba(31,142,109,0.08); padding: 2px 4px; border-radius: 4px;">$1</code>')
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n/g, '<br>');
  }

  function addChatMessage(text, sender) {
    if (!chatMessages) return;
    const el = document.createElement('div');
    el.className = `message ${sender}`;
    el.innerHTML = formatChatText(text);
    chatMessages.appendChild(el);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function getMockTutorResponse(raw) {
    const message = raw.toLowerCase();
    if (message.includes('smoking') || message.includes('sparking') || message.includes('hot')) {
      return 'If the board is smoking, sparking, or hot, disconnect power immediately and ask an instructor or adult before continuing.';
    }
    if (message.includes('arduino')) {
      return 'Arduino is a beginner-friendly microcontroller platform. It uses digital and analog pins for sensors, LEDs, and motors, and runs simple programs you upload from your computer.';
    }
    if (message.includes('esp32')) {
      return 'ESP32 is a microcontroller with built-in Wi-Fi and Bluetooth. It works at 3.3V, so use level shifting or a 3.3V power supply when wiring sensors.';
    }
    if (message.includes('wiring') || message.includes('wire')) {
      return 'Always connect the ground pins first, then power and signal. Double-check pin labels and use the correct voltage for each component.';
    }
    if (message.includes('led')) {
      return 'LEDs need a current-limiting resistor and correct polarity. The longer leg is usually positive, and the shorter leg goes to ground.';
    }
    return 'I am a simple electronics tutor demo. Ask about wiring, sensors, boards, or safety, and I will answer with short practical advice.';
  }

  async function sendChat(question) {
    addChatMessage(question, 'user');
    const typing = document.createElement('div');
    typing.className = 'message bot typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    chatMessages?.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    if (API_KEY === 'PUT YOUR GEMINI API KEY HERE') {
      setTimeout(() => {
        typing.remove();
        addChatMessage(getMockTutorResponse(question), 'bot');
      }, 700);
      return;
    }

    try {
      const system = 'You are a student-friendly electronics tutor. Answer questions about wiring, code basics, component selection, voltage/current safety, and debugging. Keep responses short and practical. If something is smoking, sparking, or overheating, tell the student to disconnect power immediately and ask an adult or instructor.';
      const response = await fetch('https://api.generativeai.google/v1beta2/models/gemini-2.5-flash:generateContent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: 'gemini-2.5-flash',
          input: [
            { role: 'system', content: system },
            { role: 'user', content: question }
          ]
        })
      });

      if (!response.ok) {
        throw new Error('Chat request failed.');
      }
      const body = await response.json();
      const rawText = body.output_text || (body.candidates?.[0]?.content?.find(item => item.type === 'output_text')?.text) || body.candidates?.[0]?.content?.[0]?.text || '';
      typing.remove();
      addChatMessage(rawText || 'I could not generate a response. Please try again.', 'bot');
    } catch (err) {
      typing.remove();
      addChatMessage('Chat failed: ' + err.message, 'bot');
    }
  }

  chatForm?.addEventListener('submit', event => {
    event.preventDefault();
    const value = chatInput.value.trim();
    if (!value) return;
    chatInput.value = '';
    sendChat(value);
  });

  CHAT_SUGGESTIONS.forEach(text => {
    const chip = document.createElement('span');
    chip.className = 'suggestion-chip';
    chip.textContent = text;
    chip.addEventListener('click', () => {
      chatInput.value = text;
      sendChat(text);
    });
    suggestionsContainer?.appendChild(chip);
  });

  function initialize() {
    renderKit();
    renderLibrary();
    renderLearnTopics();
    renderTroubleshoot();
  }

  initialize();
})();
