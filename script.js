(function () {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const fmt = new Intl.NumberFormat("ru-RU");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (number) => String(number).padStart(2, "0");

  /* ---------- Header + scrollspy ---------- */

  const header = $(".site-header");
  if (header) {
    const setHeaderState = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
    window.addEventListener("scroll", setHeaderState, { passive: true });
    setHeaderState();
  }

  const navLinks = $$(".nav a");
  if (navLinks.length) {
    const navSections = navLinks
      .map((link) => $(link.getAttribute("href")))
      .filter(Boolean);

    const updateActiveNav = () => {
      const threshold = window.innerHeight * 0.35;
      let activeId = null;

      navSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= threshold && rect.bottom > threshold) {
          activeId = section.id;
        }
      });

      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
      });
    };

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    window.addEventListener("resize", updateActiveNav);
    updateActiveNav();
  }

  /* ---------- Marquee ---------- */

  const marqueeTrack = $(".marquee-track");
  if (marqueeTrack) {
    const originalChildren = Array.from(marqueeTrack.children);
    originalChildren.forEach((child) => marqueeTrack.append(child.cloneNode(true)));
  }

  /* ---------- Reveal on scroll ---------- */

  const revealElements = $$(".reveal");
  if (revealElements.length) {
    if (!reduceMotion && "IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );

      revealElements.forEach((element) => revealObserver.observe(element));
    } else {
      revealElements.forEach((element) => element.classList.add("is-visible"));
    }
  }

  /* ---------- Count-up ---------- */

  const countElements = $$("[data-count]");
  if (countElements.length) {
    const animateCount = (element) => {
      const target = Number(element.dataset.count);
      if (!Number.isFinite(target)) return;

      if (reduceMotion) {
        element.textContent = fmt.format(target);
        return;
      }

      const duration = 1350;
      const startTime = performance.now();

      const frame = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = fmt.format(Math.round(target * eased));
        if (progress < 1) {
          window.requestAnimationFrame(frame);
        } else {
          element.textContent = fmt.format(target);
        }
      };

      element.textContent = fmt.format(0);
      window.requestAnimationFrame(frame);
    };

    if ("IntersectionObserver" in window) {
      const countObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCount(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.45 }
      );

      countElements.forEach((element) => countObserver.observe(element));
    } else {
      countElements.forEach(animateCount);
    }
  }

  /* ---------- Phone chat ---------- */

  const chatFeed = $("#chatFeed");
  const chatTyping = $("#chatTyping");

  if (chatFeed && chatTyping) {
    const chatMessages = [
      { side: "them", text: "Доброе утречко", time: "07:01" },
      { side: "me", text: "Доброе утречко", time: "07:18" },
      { side: "them", text: "Люблю тебя ❤️", time: "15:40", heart: true },
      { side: "me", text: "Я тоже тебя люблю", time: "16:34" },
      { side: "them", text: "Спокойной ночки, котенок ❤️", time: "23:17", heart: true },
      { side: "me", text: "Спокойной ночи, любимая", time: "23:18" },
      { side: "them", text: "Спишь?", time: "23:57" },
      { side: "me", text: "Машенька моя любимая, спокойной ночи", time: "00:15", heart: true }
    ];

    let chatIndex = 0;
    let chatVisible = true;
    let chatStarted = false;

    const addChatMessage = (message) => {
      const messageElement = document.createElement("div");
      messageElement.className = `msg msg--${message.side}`;

      const bubble = document.createElement("div");
      bubble.className = "bubble";
      bubble.textContent = message.text;

      const messageTime = document.createElement("span");
      messageTime.className = "msg-time";
      messageTime.textContent = message.time;

      messageElement.append(bubble);

      if (message.heart) {
        const heart = document.createElement("span");
        heart.className = "msg-heart";
        heart.textContent = "❤";
        bubble.append(heart);
      }

      messageElement.append(messageTime);
      chatFeed.append(messageElement);

      while (chatFeed.children.length > 6) {
        chatFeed.firstElementChild.remove();
      }

      chatFeed.scrollTop = chatFeed.scrollHeight;
    };

    const showNextChatMessage = () => {
      const message = chatMessages[chatIndex % chatMessages.length];
      chatIndex += 1;
      addChatMessage(message);
    };

    const tickChat = () => {
      if (document.hidden || !chatVisible) return;
      chatTyping.classList.remove("is-hidden");

      window.setTimeout(() => {
        chatTyping.classList.add("is-hidden");
        showNextChatMessage();
      }, 680);
    };

    chatMessages.slice(0, 6).forEach(addChatMessage);
    chatTyping.classList.add("is-hidden");

    if (!reduceMotion) {
      if ("IntersectionObserver" in window) {
        const chatObserver = new IntersectionObserver(
          (entries) => {
            chatVisible = entries[0].isIntersecting;
          },
          { threshold: 0.2 }
        );
        const phone = $(".phone-wrap");
        if (phone) chatObserver.observe(phone);
      }

      window.setTimeout(() => {
        if (chatStarted) return;
        chatStarted = true;
        window.setInterval(tickChat, 3400);
      }, 1400);
    }
  }

  /* ---------- Hourly rhythm chart ---------- */

  const rhythmSvg = $("#rhythmSvg");
  const clockHour = $("#clockHour");
  const clockCount = $("#clockCount");

  if (rhythmSvg && clockHour && clockCount) {
    const hourly = [
      650, 138, 53, 8, 6, 3, 25, 262, 267, 385, 751, 644,
      533, 564, 628, 701, 770, 661, 599, 614, 783, 736, 816, 967
    ];
    const max = Math.max(...hourly);
    const svgNS = "http://www.w3.org/2000/svg";
    const center = 200;
    const innerRadius = 72;
    const maxBar = 112;

    const createSvgElement = (name, attributes) => {
      const element = document.createElementNS(svgNS, name);
      Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
      return element;
    };

    [innerRadius, 140, 188].forEach((radius) => {
      rhythmSvg.append(
        createSvgElement("circle", {
          cx: center,
          cy: center,
          r: radius,
          fill: "none",
          stroke: "rgba(33, 27, 24, 0.11)",
          "stroke-width": radius === innerRadius ? 1.5 : 1,
          "stroke-dasharray": radius === innerRadius ? "0" : "3 7"
        })
      );
    });

    const setClock = (hour, count) => {
      clockHour.textContent = `${pad(hour)}:00`;
      clockCount.textContent = `${fmt.format(count)} сообщений`;
    };

    const resetClock = () => setClock(23, max);

    hourly.forEach((count, hour) => {
      const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
      const ratio = count / max;
      const radiusStart = innerRadius + 5;
      const radiusEnd = innerRadius + 15 + ratio * maxBar;
      const x1 = center + Math.cos(angle) * radiusStart;
      const y1 = center + Math.sin(angle) * radiusStart;
      const x2 = center + Math.cos(angle) * radiusEnd;
      const y2 = center + Math.sin(angle) * radiusEnd;

      const line = createSvgElement("line", {
        x1: x1.toFixed(2),
        y1: y1.toFixed(2),
        x2: x2.toFixed(2),
        y2: y2.toFixed(2),
        stroke: hour === 23 ? "var(--red)" : "var(--red-deep)",
        "stroke-width": hour === 23 ? 12 : 9,
        "stroke-linecap": "round",
        opacity: (0.28 + ratio * 0.72).toFixed(2),
        tabindex: "0",
        focusable: "true",
        role: "button",
        "aria-label": `${pad(hour)}:00 — ${fmt.format(count)} сообщений`
      });

      line.style.cursor = "pointer";

      const title = createSvgElement("title", {});
      title.textContent = `${pad(hour)}:00 — ${fmt.format(count)} сообщений`;
      line.append(title);

      line.addEventListener("mouseenter", () => setClock(hour, count));
      line.addEventListener("focus", () => setClock(hour, count));
      line.addEventListener("mouseleave", resetClock);
      line.addEventListener("blur", resetClock);

      rhythmSvg.append(line);
    });

    // Time-of-day marks around the chart.
    [
      { label: "00", className: "clock-mark--top" },
      { label: "06", className: "clock-mark--right" },
      { label: "12", className: "clock-mark--bottom" },
      { label: "18", className: "clock-mark--left" }
    ].forEach((mark) => {
      const markElement = document.createElement("span");
      markElement.className = `clock-mark ${mark.className}`;
      markElement.textContent = mark.label;
      markElement.setAttribute("aria-hidden", "true");
      $(".clock").append(markElement);
    });

    const screenReaderSummary = document.createElement("p");
    screenReaderSummary.className = "sr-only";
    screenReaderSummary.textContent = `Активность по часам: ${hourly
      .map((count, hour) => `${pad(hour)}:00 — ${count}`)
      .join(", ")} сообщений.`;
    $(".clock-wrap").append(screenReaderSummary);

    resetClock();
  }

  /* ---------- Lexicon ---------- */

  const wordWall = $("#wordWall");
  const lexiconNote = $("#lexiconNote");
  const lexiconCount = $("#lexiconCount");
  const tabs = $$(".tab");

  const lexiconData = {
    all: [
      { t: "люблю", c: 145, tone: "red", q: "Люблю тебя ❤️", who: "Манюня", d: "31 августа" },
      { t: "доброе утречко", c: 112, tone: "gold", q: "Доброе утречко миленькая моя❤️❤️❤️❤️", who: "Артём", d: "13 октября" },
      { t: "спокойной ночки", c: 65, tone: "pink", q: "Спокойной ночки любимый мой котенок. Сладких снов, люблю тебя ❤️❤️❤️", who: "Манюня", d: "3 сентября" },
      { t: "спокойной ночи", c: 56, tone: "blue", q: "Спокойной ночи, люблю тебя ❤️", who: "Артём", d: "3 сентября" },
      { t: "прости", c: 223, tone: "ink", q: "Прости прости прости…", who: "Манюня", d: "7 сентября", note: "144 из них — в одном сообщении" },
      { t: "милый", c: 87, tone: "pink", q: "Спокойной ночки милый, всё хорошо, переживём.", who: "Манюня", d: "3 сентября" },
      { t: "ура", c: 110, tone: "sage", q: "Ура ещё 10 мин и в пятёрку кушац", who: "Манюня", d: "2 сентября" },
      { t: "хаха", c: 166, tone: "gold", q: "Хахахаххха", who: "Артём", d: "2 сентября" },
      { t: "умничка", c: 53, tone: "sage", q: "Ай да умничка мой. И фотки все очень классные и милые", who: "Манюня", d: "3 ноября" },
      { t: "сладких снов", c: 51, tone: "blue", q: "Сладких снов ❤️❤️❤️", who: "Манюня", d: "3 сентября" },
      { t: "любимый", c: 50, tone: "red", q: "Спокойной ночки любимый мой котенок", who: "Манюня", d: "3 сентября" },
      { t: "любимая", c: 37, tone: "red", q: "Спокойной ночи любимая моя булочка…", who: "Артём", d: "24 ноября" },
      { t: "котенок", c: 29, tone: "pink", q: "…любимый мой котенок. Сладких снов, люблю тебя ❤️❤️❤️", who: "Манюня", d: "3 сентября" },
      { t: "красавчик", c: 25, tone: "gold", q: "Красавчик", who: "Артём", d: "28 августа" },
      { t: "пизлец", c: 23, tone: "ink", q: "Это пизлец…", who: "Манюня", d: "31 августа" },
      { t: "Олег", c: 72, tone: "blue", q: "Олег шутиков Геннадьевич", who: "Артём", d: "20 сентября" },
      { t: "солнышко", c: 11, tone: "gold", q: "Доброе утречко солнышко, как спалось?", who: "Артём", d: "30 сентября" },
      { t: "спишь", c: 13, tone: "blue", q: "Спишь?", who: "Манюня", d: "11 октября, 23:57" }
    ],
    A: [
      { t: "люблю", c: 72, tone: "red", q: "Я тоже тебя люблю", who: "Артём", d: "31 августа" },
      { t: "доброе утречко", c: 53, tone: "gold", q: "Доброе утречко миленькая моя❤️❤️❤️❤️", who: "Артём", d: "13 октября" },
      { t: "спокойной ночи", c: 53, tone: "blue", q: "Спокойной ночи, люблю тебя ❤️", who: "Артём", d: "3 сентября" },
      { t: "ура", c: 65, tone: "sage", q: "Урааа", who: "Артём", d: "31 августа" },
      { t: "умничка", c: 35, tone: "sage", q: "Умничка", who: "Артём", d: "3 сентября" },
      { t: "красавчик", c: 21, tone: "gold", q: "Красавчик", who: "Артём", d: "28 августа" },
      { t: "Олег", c: 46, tone: "blue", q: "Олег шутиков Геннадьевич", who: "Артём", d: "20 сентября" },
      { t: "любимая", c: 36, tone: "red", q: "Спокойной ночи любимая моя булочка…", who: "Артём", d: "24 ноября" },
      { t: "хаха", c: 100, tone: "gold", q: "Хахахаххха", who: "Артём", d: "2 сентября" },
      { t: "солнышко", c: 11, tone: "gold", q: "Доброе утречко солнышко, как спалось?", who: "Артём", d: "30 сентября" },
      { t: "приятных снов", c: 22, tone: "blue", q: "…желаю тебе приятных снов, высыпайся", who: "Артём", d: "14 декабря" },
      { t: "милая", c: 11, tone: "pink", q: "Доброе утречко милая, желаю хорошего дня и настроения ❤️❤️❤️", who: "Артём", d: "21 сентября" },
      { t: "пары", c: 26, tone: "sage", q: "Последняя пара и всё", who: "Артём", d: "17 сентября" },
      { t: "зайка", c: 1, tone: "pink", q: "Доброе утро моя зайка, надеюсь ты не опоздаешь на пары❤️", who: "Артём", d: "28 сентября" }
    ],
    B: [
      { t: "милый", c: 84, tone: "pink", q: "Спокойной ночки милый, всё хорошо, переживём.", who: "Манюня", d: "3 сентября" },
      { t: "люблю", c: 73, tone: "red", q: "Люблю тебя ❤️", who: "Манюня", d: "31 августа" },
      { t: "доброе утречко", c: 59, tone: "gold", q: "Доброе утречко любимый ❤️❤️", who: "Манюня", d: "3 сентября" },
      { t: "спокойной ночки", c: 53, tone: "pink", q: "Спокойной ночки любимый мой котенок. Сладких снов, люблю тебя ❤️❤️❤️", who: "Манюня", d: "3 сентября" },
      { t: "сладких снов", c: 47, tone: "blue", q: "Сладких снов ❤️❤️❤️", who: "Манюня", d: "3 сентября" },
      { t: "любимый", c: 50, tone: "red", q: "Спокойной ночки любимый мой котенок", who: "Манюня", d: "3 сентября" },
      { t: "котенок", c: 28, tone: "pink", q: "…любимый мой котенок. Сладких снов, люблю тебя ❤️❤️❤️", who: "Манюня", d: "3 сентября" },
      { t: "пизлец", c: 23, tone: "ink", q: "Это пизлец…", who: "Манюня", d: "31 августа" },
      { t: "хаха", c: 66, tone: "gold", q: "Хахаха ато", who: "Манюня", d: "1 сентября" },
      { t: "прости", c: 37, tone: "ink", q: "Прости прости прости…", who: "Манюня", d: "7 сентября", note: "144 из них — в одном сообщении" },
      { t: "завтра", c: 48, tone: "blue", q: "Ебать эт чё мне в 6:30 завтра выходить? Пиздец", who: "Манюня", d: "2 декабря" },
      { t: "обнимаю", c: 3, tone: "pink", q: "Люблю тебя, целую и обнимаю", who: "Манюня", d: "2 октября" },
      { t: "скучаю", c: 5, tone: "pink", q: "…люблю тебя, скучаю..❤️❤️❤️", who: "Манюня", d: "10 сентября" },
      { t: "печенюшка", c: 10, tone: "gold", q: "Люблю тебя печенюшка, скучаю..❤️❤️❤️", who: "Манюня", d: "10 сентября" }
    ]
  };

  const defaultLexiconNote = lexiconNote ? lexiconNote.innerHTML : "";

  const resetLexiconNote = () => {
    if (!lexiconNote) return;
    lexiconNote.innerHTML = defaultLexiconNote;
  };

  const showWordNote = (item) => {
    if (!lexiconNote) return;
    lexiconNote.replaceChildren();

    const label = document.createElement("span");
    label.className = "note-label";
    label.textContent = "подпись эксперта";

    const quote = document.createElement("p");
    quote.className = "note-quote";
    quote.textContent = `«${item.q}»`;

    const meta = document.createElement("span");
    meta.className = "note-meta";
    meta.textContent = `${item.who} · ${item.d} · ${fmt.format(item.c)} раз${item.note ? ` · ${item.note}` : ""}`;

    lexiconNote.append(label, quote, meta);
  };

  const renderLexicon = (key) => {
    if (!wordWall) return;
    const items = lexiconData[key] || lexiconData.all;
    const max = Math.max(...items.map((item) => item.c));

    wordWall.replaceChildren();

    items.forEach((item, index) => {
      const ratio = Math.pow(item.c / max, 0.68);
      let size = 1.05 + ratio * 2.9;
      if (item.t.length > 9) size *= 0.62;
      if (item.t.length > 13) size *= 0.8;

      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `word-chip tone-${item.tone}`;
      chip.style.setProperty("--fs", `${size.toFixed(2)}rem`);
      chip.style.setProperty("--i", index);
      chip.dataset.word = item.t;

      const text = document.createElement("span");
      text.textContent = item.t;

      const count = document.createElement("span");
      count.className = "word-count";
      count.textContent = item.c;

      chip.append(text, count);

      chip.addEventListener("click", () => {
        $$(".word-chip", wordWall).forEach((element) => element.classList.remove("is-active"));
        chip.classList.add("is-active");
        showWordNote(item);
      });

      wordWall.append(chip);
    });

    if (lexiconCount) {
      lexiconCount.textContent = `${items.length} слов и фраз`;
    }

    resetLexiconNote();
  };

  if (wordWall) {
    renderLexicon("all");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((element) => {
          const active = element === tab;
          element.classList.toggle("is-active", active);
          element.setAttribute("aria-selected", String(active));
        });
        renderLexicon(tab.dataset.lex);
      });
    });
  }

  /* ---------- Quiz ---------- */

  const quizCard = $("#quizCard");
  const quizScoreElement = $("#quizScore");

  if (quizCard) {
    const questions = [
      {
        q: "Я ебать чистую пятёрку по истории получил",
        a: "A",
        date: "23 сентября",
        ctx: "История — единственный предмет, где всё прошло по плану."
      },
      {
        q: "Нахуй, не хочу сегодня че та собирать, устала",
        a: "B",
        date: "28 августа",
        ctx: "28 августа. Знакомство идёт по плану."
      },
      {
        q: "Возьми мои коричневый обувь в кулёк",
        a: "A",
        date: "25 октября",
        ctx: "Русский язык временно вышел из чата."
      },
      {
        q: "Спокойной ночки любимый мой котенок. Сладких снов, люблю тебя ❤️❤️❤️",
        a: "B",
        date: "3 сентября",
        ctx: "Ночной ритуал в действии."
      },
      {
        q: "У вас включена двухфакторная аутентификация. Введите пароль.",
        a: "A",
        date: "18 сентября",
        ctx: "Самое романтичное сообщение в истории."
      },
      {
        q: "Спишь?",
        a: "B",
        date: "11 октября, 23:57",
        ctx: "Нет."
      },
      {
        q: "Доброе утречко миленькая моя❤️❤️❤️❤️",
        a: "A",
        date: "13 октября",
        ctx: "Утро, которое началось правильно."
      },
      {
        q: "Ай да умничка мой. И фотки все очень классные и милые",
        a: "B",
        date: "3 ноября",
        ctx: "Заслуженная похвала."
      },
      {
        q: "Сердце хуярит",
        a: "A",
        date: "31 августа",
        ctx: "Не медицинский диагноз. Просто ты."
      },
      {
        q: "Ебать эт чё мне в 6:30 завтра выходить? Пиздец",
        a: "B",
        date: "2 декабря",
        ctx: "Студенческое утро. Универсально."
      }
    ];

    const quizMarkup = `
      <div class="quiz-progress">
        <span class="quiz-counter" id="quizCounter">01 / 10</span>
        <div class="quiz-track" id="quizTrack" aria-hidden="true"></div>
      </div>
      <div class="quiz-quote" id="quizQuote"></div>
      <div class="quiz-actions" id="quizActions">
        <button class="quiz-answer" type="button" data-answer="A">
          <span class="answer-avatar answer-avatar--a" aria-hidden="true">А</span>
          <span>Артём</span>
        </button>
        <button class="quiz-answer" type="button" data-answer="B">
          <span class="answer-avatar answer-avatar--b" aria-hidden="true">М</span>
          <span>Манюня</span>
        </button>
      </div>
      <div class="quiz-feedback" id="quizFeedback" aria-live="polite"></div>
      <button class="btn btn-primary quiz-next" type="button" id="quizNext" hidden>Дальше</button>
    `;

    let quizQuestions = questions.slice();
    let quizIndex = 0;
    let quizScore = 0;
    let quizLocked = false;

    const updateQuizScore = () => {
      if (quizScoreElement) quizScoreElement.textContent = `${quizScore} / ${questions.length}`;
    };

    const shuffleQuestions = () => {
      const shuffled = questions.slice();
      for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    };

    const buildTrack = (currentIndex) => {
      const track = $("#quizTrack");
      if (!track) return;
      track.replaceChildren();

      questions.forEach((_, index) => {
        const segment = document.createElement("span");
        segment.className = "quiz-seg";
        if (index < currentIndex) segment.classList.add("is-done");
        if (index === currentIndex) segment.classList.add("is-current");
        track.append(segment);
      });
    };

    const renderQuestion = () => {
      const question = quizQuestions[quizIndex];
      if (!question) {
        renderResult();
        return;
      }

      quizLocked = false;
      const counter = $("#quizCounter");
      const quote = $("#quizQuote");
      const actions = $("#quizActions");
      const feedback = $("#quizFeedback");
      const next = $("#quizNext");

      if (counter) counter.textContent = `${pad(quizIndex + 1)} / ${pad(questions.length)}`;
      if (quote) quote.textContent = question.q;
      if (feedback) feedback.replaceChildren();
      if (next) {
        next.hidden = true;
        next.textContent = quizIndex === questions.length - 1 ? "Показать результат" : "Дальше";
      }

      if (actions) {
        $$(".quiz-answer", actions).forEach((button) => {
          button.disabled = false;
          button.classList.remove("is-correct", "is-wrong", "is-dim");
        });
      }

      buildTrack(quizIndex);
      updateQuizScore();
    };

    const renderResult = () => {
      const ratio = quizScore / questions.length;
      let title = "Вы точно были в этом чате?";
      let text = "Ладно. Начнём сначала. Чат стоит перечитать — там правда много всего.";

      if (ratio === 1) {
        title = "Телепатия 100 уровня";
        text = "Идеально. Вы — один чат на двоих. Даже странные сообщения угаданы.";
      } else if (ratio >= 0.8) {
        title = "Почти телепатия";
        text = "Ошиблись только на самых странных сообщениях. Это честно.";
      } else if (ratio >= 0.6) {
        title = "Хорошо";
        text = "Чат читался, но иногда по диагонали. Мы всё видели.";
      } else if (ratio >= 0.4) {
        title = "Неплохо";
        text = "Переписку стоит перечитать. Она того стоит, обещаем.";
      }

      quizCard.innerHTML = `
        <div class="quiz-result">
          <span class="stamp">результат</span>
          <div class="quiz-result-score">${quizScore} / ${questions.length}</div>
          <h3>${title}</h3>
          <p>${text}</p>
          <div class="quiz-result-actions">
            <button class="btn btn-primary" type="button" id="quizRestart">Ещё раз</button>
            <a class="btn btn-ghost" href="#letter">К письму</a>
          </div>
        </div>
      `;

      updateQuizScore();
    };

    const chooseAnswer = (button) => {
      if (quizLocked) return;
      quizLocked = true;

      const question = quizQuestions[quizIndex];
      const chosen = button.dataset.answer;
      const isCorrect = chosen === question.a;
      const actions = $("#quizActions");
      const feedback = $("#quizFeedback");
      const next = $("#quizNext");

      if (isCorrect) quizScore += 1;

      if (actions) {
        $$(".quiz-answer", actions).forEach((answerButton) => {
          answerButton.disabled = true;
          if (answerButton.dataset.answer === question.a) {
            answerButton.classList.add("is-correct");
          } else if (answerButton === button) {
            answerButton.classList.add("is-wrong");
          } else {
            answerButton.classList.add("is-dim");
          }
        });
      }

      if (feedback) {
        feedback.replaceChildren();
        const strong = document.createElement("strong");
        strong.className = isCorrect ? "feedback-ok" : "feedback-bad";
        strong.textContent = isCorrect ? "Точно!" : "Мимо.";
        const span = document.createElement("span");
        span.textContent = ` Это ${question.a === "A" ? "Артём" : "Манюня"}, ${question.date}. ${question.ctx}`;
        feedback.append(strong, span);
      }

      if (next) {
        next.hidden = false;
        next.textContent = quizIndex === questions.length - 1 ? "Показать результат" : "Дальше";
      }

      updateQuizScore();
    };

    const nextQuestion = () => {
      if (!quizLocked) return;
      quizIndex += 1;
      if (quizIndex >= questions.length) {
        renderResult();
      } else {
        renderQuestion();
      }
    };

    const startQuiz = (shuffle) => {
      quizQuestions = shuffle ? shuffleQuestions() : questions.slice();
      quizIndex = 0;
      quizScore = 0;
      quizLocked = false;
      quizCard.innerHTML = quizMarkup;
      renderQuestion();
    };

    quizCard.addEventListener("click", (event) => {
      const answerButton = event.target.closest(".quiz-answer");
      if (answerButton && quizCard.contains(answerButton)) {
        chooseAnswer(answerButton);
        return;
      }

      const nextButton = event.target.closest("#quizNext");
      if (nextButton) {
        nextQuestion();
        return;
      }

      const restartButton = event.target.closest("#quizRestart");
      if (restartButton) {
        startQuiz(true);
      }
    });

    startQuiz(false);
  }

  /* ---------- Heart wall ---------- */

  const heartButton = $("#heartButton");
  const heartCount = $("#heartCount");
  const heartPersonal = $("#heartPersonal");
  const heartStage = $("#heartStage");
  const BASE_HEARTS = 2321;
  let extraHearts = 0;

  try {
    const storedHearts = Number(window.localStorage.getItem("museum-hearts"));
    if (Number.isFinite(storedHearts) && storedHearts > 0) {
      extraHearts = Math.floor(storedHearts);
    }
  } catch (error) {
    extraHearts = 0;
  }

  const updateHeartDisplay = () => {
    if (heartCount) heartCount.textContent = fmt.format(BASE_HEARTS + extraHearts);
    if (heartPersonal) {
      heartPersonal.textContent = extraHearts
        ? `твоих уже ${fmt.format(extraHearts)}`
        : "твоих пока 0";
    }
  };

  const burstHearts = (x, y, amount = 8) => {
    if (reduceMotion) return;

    const colors = ["#e8412c", "#f5c8cf", "#efd48a", "#f4ede2"];
    for (let i = 0; i < amount; i += 1) {
      const heart = document.createElement("span");
      heart.className = "burst-heart";
      heart.textContent = i % 3 === 0 ? "♡" : "♥";
      heart.style.setProperty("--x", `${x + (Math.random() * 18 - 9)}px`);
      heart.style.setProperty("--y", `${y + (Math.random() * 18 - 9)}px`);
      heart.style.setProperty("--dx", `${Math.random() * 260 - 130}px`);
      heart.style.setProperty("--dy", `${Math.random() * -180 - 40}px`);
      heart.style.setProperty("--rot", `${Math.random() * 90 - 45}deg`);
      heart.style.setProperty("--s", `${12 + Math.random() * 20}px`);
      heart.style.setProperty("--burst-color", colors[i % colors.length]);
      document.body.append(heart);
      window.setTimeout(() => heart.remove(), 1000);
    }
  };

  if (heartButton && heartCount) {
    updateHeartDisplay();

    if (heartStage && !reduceMotion) {
      for (let i = 0; i < 14; i += 1) {
        const floatingHeart = document.createElement("span");
        floatingHeart.className = "float-heart";
        floatingHeart.textContent = i % 4 === 0 ? "♡" : "♥";
        floatingHeart.style.setProperty("--x", `${7 + Math.random() * 86}%`);
        floatingHeart.style.setProperty("--s", `${12 + Math.random() * 25}px`);
        floatingHeart.style.setProperty("--d", `${9 + Math.random() * 9}s`);
        floatingHeart.style.setProperty("--delay", `${Math.random() * -16}s`);
        floatingHeart.style.setProperty("--drift", `${Math.random() * 90 - 45}px`);
        heartStage.append(floatingHeart);
      }
    }

    heartButton.addEventListener("click", (event) => {
      extraHearts += 1;
      updateHeartDisplay();

      try {
        window.localStorage.setItem("museum-hearts", String(extraHearts));
      } catch (error) {
        // Семейные ценности останутся в памяти вкладки.
      }

      heartCount.classList.add("is-bumped");
      window.setTimeout(() => heartCount.classList.remove("is-bumped"), 190);

      const rect = heartButton.getBoundingClientRect();
      const x = event.clientX || rect.left + rect.width / 2;
      const y = event.clientY || rect.top + rect.height / 2;
      burstHearts(x, y, 9);

      if (extraHearts === 1) {
        showToast("Первое сердечко принято. Дальше — больше.");
      }
    });
  }

  /* ---------- Letter dialog ---------- */

  const letterDialog = $("#letterDialog");
  const openLetterButton = $("#openLetter");
  const closeLetterButton = $("#closeLetter");

  const openLetter = () => {
    if (!letterDialog) return;
    if (typeof letterDialog.showModal === "function") {
      letterDialog.showModal();
    } else {
      letterDialog.setAttribute("open", "");
    }

    document.body.classList.add("modal-open");
    if (closeLetterButton) closeLetterButton.focus({ preventScroll: true });

    const rect = letterDialog.getBoundingClientRect();
    burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
  };

  const closeLetter = () => {
    if (!letterDialog) return;
    if (typeof letterDialog.close === "function") {
      letterDialog.close();
    } else {
      letterDialog.removeAttribute("open");
      document.body.classList.remove("modal-open");
    }
  };

  if (letterDialog && openLetterButton) {
    openLetterButton.addEventListener("click", openLetter);

    if (closeLetterButton) {
      closeLetterButton.addEventListener("click", closeLetter);
    }

    letterDialog.addEventListener("click", (event) => {
      if (event.target === letterDialog) closeLetter();
    });

    letterDialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
    });

    letterDialog.addEventListener("cancel", () => {
      document.body.classList.remove("modal-open");
    });
  }

  /* ---------- Toast + secret ---------- */

  const toast = $("#toast");
  const secretHeart = $("#secretHeart");
  let toastTimer = null;
  let secretClicks = 0;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3800);
  }

  if (secretHeart) {
    secretHeart.addEventListener("click", () => {
      secretClicks += 1;

      if (secretClicks < 3) {
        showToast(secretClicks === 1 ? "Ты нашла секретную кнопку." : "Ещё чуть-чуть…");
        return;
      }

      secretClicks = 0;
      const rect = secretHeart.getBoundingClientRect();
      burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
      showToast("Экспонат № 146: «люблю». Только между нами.");
    });
  }

  /* ---------- Mark JS as ready for fallback ---------- */

  window.__museumReady = true;
})();
