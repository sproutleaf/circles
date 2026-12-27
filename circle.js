function bg(name) {
    $("body").css("background-image", "url(assets/" + name + ")");
}

function randomInt(min, max) { // min and max included
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function clicksSoFar() {
    try {
        return window.opener.clicks || 0;
    } catch (e) {
        return 0;
    }
}

const FONT = "'ABC Areal Semi Mono'";
const CENTER = 125;
const RADIUS = 108;
const SIZE = 12;
const GAP = 8.4;
const PITCH = 16;
const NUDGE = 9;
const NUDGE_AFTER = 2000;

function drawWheel(phrases) {
    let pen = document.createElement('canvas').getContext('2d');
    pen.font = `100px ${FONT}`;
    let measure = (char) => pen.measureText(char).width / 100;

    let around = 2 * Math.PI * RADIUS;
    let total = phrases.join('').split('').reduce((sum, char) => sum + measure(char), 0);
    let gap = (around - total * SIZE) / phrases.length;
    let pitch = 0;
    if (gap < GAP) {
        gap = GAP;
        pitch = PITCH;
    }

    let angle = 0;
    let radius = () => RADIUS - pitch * angle / 360;
    let toAngle = (length) => length / radius() * 180 / Math.PI;

    return phrases.map((phrase) => {
        let group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        let start = angle;
        for (const char of phrase) {
            let turn = toAngle(measure(char) * SIZE);
            let text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.textContent = char;
            text.setAttribute('x', CENTER);
            text.setAttribute('y', CENTER - radius() + SIZE * 0.35);
            text.setAttribute('font-size', SIZE);
            text.setAttribute('transform', `rotate(${angle + turn / 2} ${CENTER} ${CENTER})`);
            group.appendChild(text);
            angle += turn;
        }
        let middle = (start + angle) / 2;
        angle += toAngle(gap);
        $("#wheel").append(group);
        return middle;
    });
}

async function wordsCycle(words, skipContemplation) {
    let endless = false;
    if (typeof skipContemplation === 'undefined') {
        if (Math.random() < Math.min(0.05 * clicksSoFar(), 1)) {
            words = ["I feel", "like", "I'm", "thinking", "in", "circles", "..."];
            endless = true;
        }
    }

    await document.fonts.load(`16px ${FONT}`).catch(() => { });
    let middles = drawWheel(words);
    let $phrases = $("#wheel g");

    let i = 0;
    let last = words.length - 1;

    function aim(lean = 0) {
        let laps = Math.floor(i / words.length);
        $("#wheel").css('transform', `rotate(${-(laps * 360 + middles[i % words.length] + lean)}deg)`);
    }

    function show() {
        aim();
        $phrases.each((k, phrase) => {
            let state = '';
            if (k === i % words.length) state = 'now';
            else if (k < i) state = 'read';
            else if (k === i + 1) state = 'next';
            phrase.setAttribute('class', state);
        });
        $("#wheel").toggleClass('whole', !endless && i === last);
    }

    function turn(step) {
        clearTimeout(nudging);
        if (i + step < 0 || (!endless && i + step > last)) return;
        i += step;
        show();
    }

    $("#wheel").css('transition', 'none');
    aim();
    $("#wheel")[0].getBoundingClientRect();
    $("#wheel").css('transition', '');
    show();

    let nudging = setTimeout(nudge, NUDGE_AFTER);
    function nudge() {
        aim(NUDGE);
        nudging = setTimeout(() => {
            aim();
            nudging = setTimeout(nudge, NUDGE_AFTER + 1000);
        }, 900);
    }

    $(document).on('click', () => {
        if (!endless && i === last) window.close();
        else turn(1);
    });

    let scrolled = 0, locked = 0, lastScroll = 0;
    window.addEventListener('wheel', (e) => {
        let now = performance.now();
        let paused = now - lastScroll > 120;
        lastScroll = now;
        if (paused) scrolled = 0;
        if (!paused && now < locked) return;
        scrolled += e.deltaY;
        if (Math.abs(scrolled) < 12) return;
        turn(Math.sign(scrolled));
        scrolled = 0;
        locked = now + 900;
    }, { passive: true });
}

let skipContemplation = true;
circles = [
    {
        run: () => {
            fortune = ["moving,", "connecting,", "opening to what chance offers;", "we are always", "seeing", "life's threads", "weave together", "to form", "what's destiny"];
            bg("wheel-of-fortune.jpeg");
            wordsCycle(fortune, skipContemplation);
        }
    }, {
        run: () => {
            life = ['to be born,', 'to live,', 'to love;', 'to experience', 'the vicissitudes', 'of life...', 'to suffer', 'to die', 'to start', 'all over again'];
            bg("wheel-of-life.jpeg");
            wordsCycle(life, skipContemplation);
        }
    }, {
        run: () => {
            let weather = ["smoke,", "mist,", "mirrors...", "what i would give", "to travel back in time", "and indulge in this fantasy", "with you"];
            bg("weather-project.jpeg");
            wordsCycle(weather);
        }
    }, {
        run: () => {
            let moon = ["the moonlight caressing your face", "a constellation of pearls.", "you whisper me,", "a song of lullaby,", "a wave of somnolence.", "let me drift off", "in your", "warm embrace"];
            bg("moon.jpeg");
            wordsCycle(moon);
        }
    }, {
        run: () => {
            let sky = ["is there a world", "where i can sit", "next to all the people i love", "and watch the sky", "go from dawn to dusk", "and back again,", "your shoulder against mine"];
            bg("sky.jpeg");
            wordsCycle(sky);
        }
    }, {
        run: () => {
            let noon = ["the", "first", "light", "of the", "day", "illuminating", "the", "first", "awakening", "of your", "interiority"];
            bg("sun-at-noon.jpeg");
            wordsCycle(noon);
        }
    }, {
        run: () => {
            let tunnel = ["and through this opening", "we'll emerge from the other end—", "forever changed"];
            bg("sun.jpeg");
            wordsCycle(tunnel);
        }
    }, {
        run: () => {
            let midnight = ["even the", "sun needs", "to rest", "and hide", "sometimes"];
            bg("sun-at-midnight.jpeg");
            wordsCycle(midnight);
        }
    }, {
        run: () => {
            let snow = ["cutting ice,", "packing snow,", "the wisdom of the ancient soul—", "rings in choreo,", "nature sure", "is cyclical—", "creation,", "change,", "decay,", "all so ephemeral"];
            bg("touching-north.jpeg");
            wordsCycle(snow);
        }
    }, {
        run: () => {
            let train = ["the lips that—", "sipped,", "guzzled,", "grasped", "at the", "open to—", "satiate their thirst", "the dirt,", "and grit,", "an inadequacy of voice"];
            bg("night-train.jpeg");
            wordsCycle(train);
        }
    }, {
        run: () => {
            let spiral = ["black basalt,", "shimmering rocks,", "black sand—", "coil of earth.", "they say", "don't trample the vegetation", "don't leave a trace", "but all I want", "is to give it life"];
            bg("sand.jpeg");
            wordsCycle(spiral);
        }
    }
];

$(document).ready(function () {
    function parseURL() {
        let n = Number($(location).attr("href").split("=")[1]);
        if (Number.isInteger(n) && n >= 0) {
            return n;
        }
    }

    let r;
    if (window.location.href.indexOf("?=" > -1)) {
        r = parseURL();
        circles[r].run();
    }
});