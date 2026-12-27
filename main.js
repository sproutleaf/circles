/* -------------------------------------------------------------------------- */
/*                              common functions                              */
/* -------------------------------------------------------------------------- */

function randomInt(min, max) { // min and max included
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function getLeft() {
    let windowW = window.screen.width;
    return (window.screen.availLeft || 0) + randomInt(windowW * 0.2, windowW * 0.8);
}

function getTop() {
    let windowH = window.screen.height;
    return (window.screen.availTop || 0) + randomInt(windowH * 0.2, windowH * 0.6);
}

const POPUP = 250;
function openCircle(i) {
    window.open(`circle.html?n=${i}`, '_blank', `popup,location,status,scrollbars,resizable,alwaysRaised,width=${POPUP},height=${POPUP},top=${getTop()},left=${getLeft()}`);
}

/* -------------------------------------------------------------------------- */
/*                               reveal artworks                              */
/* -------------------------------------------------------------------------- */

clicks = 0;
function reveal(i) {
    clicks++;
    openCircle(i + wheels.length);
}

/* -------------------------------------------------------------------------- */
/*                              make word circle                              */
/* -------------------------------------------------------------------------- */

let elements = [
    '<span onclick="reveal(0)" class="p">SUN</span><br>',
    '<span onclick="reveal(1)" class="p">MOON</span><br>',
    '<span onclick="reveal(2)" class="p">SKY</span><br>',
    '<span onclick="reveal(3)" class="p">DAWN</span><br>',
    '<span onclick="reveal(4)" class="p">DUSK</span><br>',
    '<span onclick="reveal(5)" class="p">MIDNIGHT</span><br>',
    '<span onclick="reveal(6)" class="p">SNOW</span><br>',
    '<span onclick="reveal(7)" class="p">STONE</span><br>',
    '<span onclick="reveal(8)" class="p">SAND</span><br>',
];

function addElements() {
    // Add word wheel
    let d = $('<div>', {
        id: 'gather',
        text: 'SUN MOON SKY DAWN DUSK MIDNIGHT'
    });
    $('body').append(d);

    let e = $('<div>', {
        id: 'menu'
    });
    $('body').append(e);
    for (const line of elements) {
        $("#menu").append(line);
    }

    new CircleType(document.getElementById('gather')).radius(90).forceHeight(false);
    $('#gather').addClass('turned');
    $('#gather').append($('#menu'));
}

/* -------------------------------------------------------------------------- */
/*                     prepare letters to become bubbles                      */
/* -------------------------------------------------------------------------- */

function makeLetterBubbles() {
    let word = 0;
    let lines = $("#first").text().split('\n').map((line, l) => {
        word++;
        return [...line].map((char) => {
            let ring = char === '\uE005' ? ' class="ring"' : '';
            let html = `<b${ring} data-line="${l}" data-word="${word}">${char}</b>`;
            if (char === ' ') word++;
            return html;
        }).join('');
    });
    $("#first").html(lines.join('\n'));
}

function endParagraph() {
    addElements();
    makeLetterBubbles();
}

/* -------------------------------------------------------------------------- */
/*                              wheels as circles                             */
/* -------------------------------------------------------------------------- */

let wheels = [
    "wheel-of-fortune.jpeg",
    "wheel-of-life.jpeg",
];

let unfoldings = [
    '\n\nand it immediately reminded me\nof the <span class="p" onclick="showWheel(1)">Wheel of Life</span> we saw at the Rubin;',
    "\n\nboth representing chance, destiny, seasons,\nand the laws of nature<span class='p' onclick='endParagraph()'>... <span class='ring'>\uE005</span></span></p>"
];

function showWheel(i) {
    openCircle(i);
    $("#first").append(unfoldings[i]);
}

let circles = [
    ...Array(4).fill('\uE005'),
    ...Array(3).fill('\uE001'),
    ...Array(3).fill('\uE000'),
    ...Array(3).fill('\uE003'),
    ...Array(2).fill('\uE002'),
    ...Array(2).fill('\uE004'),
    '\uE006',
    '\uE007',
    '\uE008',
];

function switchLetter() {
    let i = randomInt(0, circles.length - 1);
    return circles[i];
}

/* -------------------------------------------------------------------------- */
/*                                  drifting                                  */
/* -------------------------------------------------------------------------- */

const GUST = 75;
const BREEZE = [9, 20];
const SETTLE = 160;
const WANDER = 0.22;
const EDGE = 70;

function between(min, max) {
    return min + Math.random() * (max - min);
}

function makeWobble(shortest, longest) {
    let waves = [1, 1.7].map((k) => ({ rate: 2 * Math.PI * k / between(shortest, longest), phase: between(0, 2 * Math.PI) }));
    return (t) => (Math.sin(t * waves[0].rate + waves[0].phase) + Math.sin(t * waves[1].rate + waves[1].phase)) / 2;
}

function gustAt(x, y, text) {
    let dx = Math.max(text.left - x, 0, x - text.right);
    let dy = Math.max(text.top - y, 0, y - text.bottom);
    let near = Math.max(0, 1 - Math.hypot(dx, dy) / SETTLE);
    return near * near * (3 - 2 * near);
}

function makeDrifter(x, y, world) {
    let tx, ty;
    do {
        tx = between(EDGE, world.width - EDGE);
        ty = between(EDGE, world.height - EDGE);
    } while (gustAt(tx, ty, world.text) > 0.5 && Math.random() < 0.95);
    let heading = Math.atan2(ty - y, tx - x);
    return {
        x, y, heading, age: 0,
        vx: Math.cos(heading) * GUST * 0.5,
        vy: Math.sin(heading) * GUST * 0.5,
        breeze: between(...BREEZE),
        turn: makeWobble(14, 34),
        lull: makeWobble(8, 20),
        fade: makeWobble(12, 30),
    };
}

function drift(c, dt, world) {
    c.age += dt;
    let gust = gustAt(c.x, c.y, world.text);

    c.heading += c.turn(c.age) * WANDER * (1 - 0.7 * gust) * dt;

    let edge = Math.min(c.x, c.y, world.width - c.x, world.height - c.y);
    if (edge < EDGE) {
        let home = Math.atan2(world.height / 2 - c.y, world.width / 2 - c.x) - c.heading;
        home = Math.atan2(Math.sin(home), Math.cos(home));
        c.heading += home * (1 - Math.max(edge, 0) / EDGE) * 1.2 * dt;
    }

    let breeze = c.breeze * (1 + 0.35 * c.lull(c.age));
    let speed = breeze + (GUST - breeze) * gust;
    let ease = 1 - Math.exp(-dt / 0.8);
    c.vx += (Math.cos(c.heading) * speed - c.vx) * ease;
    c.vy += (Math.sin(c.heading) * speed - c.vy) * ease;
    c.x = Math.min(Math.max(c.x + c.vx * dt, 0), world.width);
    c.y = Math.min(Math.max(c.y + c.vy * dt, 0), world.height);
}

let drifters = [];
let lastFrame;

function getWorld() {
    return {
        width: window.innerWidth,
        height: window.innerHeight,
        text: document.getElementById('first').getBoundingClientRect(),
    };
}

function release(el) {
    let box = el.getBoundingClientRect();
    let c = makeDrifter(box.left + box.width / 2, box.top + box.height / 2, getWorld());
    c.el = el;
    c.half = box.width / 2;
    drifters.push(c);
    if (drifters.length === 1) {
        lastFrame = performance.now();
        requestAnimationFrame(blow);
    }
}

function blow(now) {
    let dt = Math.min(Math.max((now - lastFrame) / 1000, 0), 0.1);
    lastFrame = now;
    let world = getWorld();
    let origin = document.getElementById('letter').getBoundingClientRect();
    for (const c of drifters) {
        drift(c, dt, world);
        c.el.style.left = c.x - c.half - origin.left + 'px';
        c.el.style.top = c.y - c.half - origin.top + 'px';
        c.el.style.opacity = 0.8 + 0.2 * c.fade(c.age);
    }
    requestAnimationFrame(blow);
}

/* -------------------------------------------------------------------------- */
/*                               document ready                               */
/* -------------------------------------------------------------------------- */

$(document).ready(() => {
    const REST = 150;
    const LIFT_EVERY = 150;
    const LOOSEN = 3;
    const STILL = 3;
    const LEAVE = 24;

    let restTimer;
    let anchor = null;
    let held = null;
    let started = new Set();

    function distance(e) {
        return Math.hypot(e.clientX - anchor.x, e.clientY - anchor.y);
    }

    function letGo() {
        if (held) held.held = false;
        held = null;
        anchor = null;
        clearTimeout(restTimer);
    }

    $(document).on('mousemove', (e) => {
        if (anchor && distance(e) <= (held ? LEAVE : STILL)) return;
        letGo();
        anchor = { x: e.clientX, y: e.clientY };
        restTimer = setTimeout(rest, REST);
    });
    $(document.documentElement).on('mouseleave', letGo);

    function rest() {
        let el = document.elementsFromPoint(anchor.x, anchor.y)
            .find((el) => el.matches('#first b:not(.changed)') && el.textContent !== ' ');
        if (!el) return;

        let words = new Map();
        $(`#first b[data-line="${el.dataset.line}"]`).not('.changed').each((_, b) => {
            let id = b.dataset.word;
            if (Number(id) < Number(el.dataset.word) || started.has(id)) return;
            if (b.textContent === ' ') return;
            if (!words.has(id)) words.set(id, { id, letters: [] });
            words.get(id).letters.push(b);
        });
        held = { held: true, loose: [], waiting: [...words.values()] };
        fray(held);
    }

    function fray(run) {
        if (run.held) {
            while (run.loose.length < LOOSEN && run.waiting.length) run.loose.push(run.waiting.shift());
        } else {
            run.loose = run.loose.filter((word) => started.has(word.id));
        }
        if (!run.loose.length) {
            if (held === run) held = null;
            return;
        }

        let word = run.loose[Math.floor(Math.random() ** 1.5 * run.loose.length)];
        let [letter] = word.letters.splice(randomInt(0, word.letters.length - 1), 1);
        started.add(word.id);
        lift(letter);
        if (!word.letters.length) run.loose.splice(run.loose.indexOf(word), 1);

        let pause = Math.min(-Math.log(1 - Math.random()), 5) * LIFT_EVERY;
        setTimeout(() => fray(run), pause);
    }

    function lift(el) {
        let $b = $(el);
        let { width, height } = el.getBoundingClientRect();
        let left = el.offsetLeft;
        let top = el.offsetTop;

        $b.after($('<span class="gap">').css('width', width));
        $b.addClass('changed').text(switchLetter()).css('position', 'absolute');
        $b.css({ left: left + (width - el.offsetWidth) / 2, top: top + (height - el.offsetHeight) / 2 });
        release(el);
    }
})
