'use strict';

document.documentElement.classList.add('js');

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

$('#year').textContent = new Date().getFullYear();

/* ── Mobile menu ── */
const menu = $('#menu');
const menuBtn = $('#menu-btn');

function setMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', (e) => { if (!e.target.closest('#nav')) setMenu(false); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
    }
});

/* ── Scroll reveal + active nav link ── */
if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            reveal.unobserve(entry.target);
        });
    }, { threshold: 0.1 });
    $$('.reveal').forEach((el) => reveal.observe(el));

    const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            $$('.menu > a:not(.btn)').forEach((link) => {
                link.classList.toggle('active', link.hash === '#' + entry.target.id);
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((section) => spy.observe(section));
} else {
    $$('.reveal').forEach((el) => el.classList.add('visible'));
}

/* ── Spotlight on project cards ── */
$$('.project').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - box.left}px`);
        card.style.setProperty('--y', `${e.clientY - box.top}px`);
    });
});

/* ── Creative mode photo (tap / keyboard) ── */
const split = $('#split');
split.addEventListener('click', () => {
    split.setAttribute('aria-pressed', String(split.getAttribute('aria-pressed') !== 'true'));
});

/* ── Prefill the subject from project buttons ── */
$$('[data-subject]').forEach((link) => {
    link.addEventListener('click', () => { $('#subject').value = link.dataset.subject; });
});

/* ── Copy email ── */
const email = $('#email-link').getAttribute('href').replace('mailto:', '');

$('#copy-email').addEventListener('click', async () => {
    const status = $('#copy-status');
    try {
        await navigator.clipboard.writeText(email);
        status.textContent = 'Email copied to clipboard.';
    } catch {
        const range = document.createRange();
        range.selectNodeContents($('#email-link'));
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        status.textContent = 'Could not copy automatically. The address is selected, so copy it manually.';
    }
});

/* ── Contact form: compose in the visitor's email app (no backend) ── */
$('#contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const subject = data.get('subject').trim() || 'Project inquiry';
    const body = `${data.get('message')}\n\nFrom: ${data.get('name')} (${data.get('email')})`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('#form-status').textContent = `Opening your email app. If nothing happens, write to ${email}.`;
});
