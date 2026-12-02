// ==UserScript==
// @name         AI Studio+
// @namespace    https://github.com/TaleR1Z
// @version      5.4.0
// @description  Панель управления модулями, анимации и оптимизация интерфейса Google AI Studio.
// @author       TaleR1Z
// @match        https://aistudio.google.com/*
// @icon         https://www.gstatic.com/aistudio/zero-state/favicon.ico
// @updateURL    https://raw.githubusercontent.com/TaleR1Z/AIStudioPlus/main/ai-studio-plus.user.js
// @downloadURL  https://raw.githubusercontent.com/TaleR1Z/AIStudioPlus/main/ai-studio-plus.user.js
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    const CFG = {
        AUTO_COLLAPSE_CODE: true,       // Автосворачивание блоков кода
        ENABLE_FILE_READER: true,       // Кнопка "Просмотр" для текстовых вложений
        COPY_BLOCKQUOTE_BUTTON: true,   // Кнопка чистого копирования у блоков цитат (> ...)
        SHOW_SYSTEM_PROMPT_TITLE: true, // Отображение названия выбранного System Prompt в Run settings
        ENHANCE_THINKING_LEVEL: true,   // Премиальный анимированный выбор Thinking level
        ENHANCE_THOUGHT_PANEL: true,    // Премиальное оформление и анимация блока размышлений (Thinking / Thoughts)
        COPY_ANIMATIONS: true,          // Премиум Copy Feedback (кнопки + стек плашек)
        TOAST_POSITION: 'bottom-right', // Позиция стека: 'bottom-right' | 'bottom-center' | 'top-center'
        TOAST_DURATION_MS: 2600,        // Время показа плашки копирования (мс)
        FIX_TOKEN_COUNT: true,          // Улучшенный живой счётчик токенов с лимитом и оценкой черновика
        TOKEN_DISPLAY_MODE: 'total',    // 'input' (182,909 / 1M) | 'total' (409,811 / 1M) | 'both'
        ESTIMATE_DRAFT_TOKENS: true,    // Показывать (+~N) для набираемого текста в поле ввода
        DISABLE_HOVER_ON_SCROLL: true,  // Отключать hit-test/hover ходов во время прокрутки
        PREVENT_SCROLL_FIGHTING: true,  // Блокировать автопрыжки скролла студии после ручной прокрутки
        MAX_VISIBLE_TURNS: 0            // 0 = выкл (работает content-visibility: auto). 15-25 для сверхдлинных чатов
    };

    /* ---------------- 0.5 ПАНЕЛЬ УПРАВЛЕНИЯ СКРИПТОМ (CONTROL CENTER) ---------------- */
    (function initControlCenter() {
        const STORE_KEY = 'ai_opt_tweaks_v1';
        const DEFAULT_OVERRIDES = {
            AUTO_COLLAPSE_CODE: false, // Устарело: студия сама ограничивает блоки ~15-20 строками
            ANIMATE_TOOL_CHIPS: true,
            FIX_RAW_MARKDOWN: true
        };

        const SCHEMA = [
            {
                group: 'Внешний вид и анимации',
                items: [
                    { key: 'SHOW_SYSTEM_PROMPT_TITLE', icon: '🏷️', title: 'Имя системного промпта', desc: 'Название пресета вместо «System instructions»' },
                    { key: 'ENHANCE_THINKING_LEVEL',   icon: '🎚️', title: 'Шкала Thinking level', desc: 'Полоски глубины и анимированный список режимов' },
                    { key: 'ENHANCE_THOUGHT_PANEL',    icon: '✨', title: 'Плавный блок «Thoughts»', desc: 'Мягкий вход и волна по завершении размышлений' },
                    { key: 'ANIMATE_TOOL_CHIPS',       icon: '🧩', title: 'Анимация активных Tools', desc: 'Плавное раскрытие и сдвиг плашек в строке чата' },
                    { key: 'COPY_ANIMATIONS',          icon: '✅', title: 'Уведомления о копировании', desc: 'Отклик кнопок и компактный стек плашек в углу' }
                ]
            },
            {
                group: 'Текст, код и счётчики',
                items: [
                    { key: 'FIX_RAW_MARKDOWN',         icon: '📝', title: 'Восстановление разметки', desc: 'Чинит форматирование у слишком длинных ответов' },
                    { key: 'FIX_TOKEN_COUNT',          icon: '🔢', title: 'Точный счётчик токенов', desc: 'Реальный объём чата и лимит контекста в шапке' },
                    { key: 'ESTIMATE_DRAFT_TOKENS',    icon: '✍️', title: 'Вес черновика (+~N)', desc: 'Живой подсчёт токенов набираемого сообщения' },
                    { key: 'COPY_BLOCKQUOTE_BUTTON',   icon: '💬', title: 'Чистое копирование цитат', desc: 'Кнопка на цитатах для копирования без разметки' },
                    { key: 'ENABLE_FILE_READER',       icon: '📄', title: 'Просмотр файлов в чате', desc: 'Скрывает белые превью и добавляет просмотр текста' }
                ]
            },
            {
                group: 'Плавность и производительность',
                items: [
                    { key: 'DISABLE_HOVER_ON_SCROLL',  icon: '🖱️', title: 'Лёгкая прокрутка чата', desc: 'Отключает подсветку элементов во время скролла' },
                    { key: 'PREVENT_SCROLL_FIGHTING',  icon: '⚓', title: 'Фиксация скролла', desc: 'Удерживает ленту, когда ты читаешь историю выше' },
                    {
                        key: 'MAX_VISIBLE_TURNS',
                        icon: '📚',
                        type: 'segment',
                        title: 'Лимит сообщений на экране',
                        desc: 'Оставляет только последние ходы в огромных чатах',
                        options: [
                            { label: 'Все', value: 0 },
                            { label: '15', value: 15 },
                            { label: '25', value: 25 },
                            { label: '40', value: 40 }
                        ]
                    }
                ]
            },
            {
                group: 'Устаревшее · Решено Google',
                deprecated: true,
                items: [
                    {
                        key: 'AUTO_COLLAPSE_CODE',
                        icon: '📦',
                        title: 'Автосворачивание кода',
                        desc: 'Отключено: студия уже сама сжимает длинные блоки',
                        badge: 'Устарело'
                    }
                ]
            }
        ];

        const ALL_KEYS = SCHEMA.flatMap(g => g.items.map(i => i.key));

        function getBaseDefaults() {
            const base = {};
            for (let i = 0; i < ALL_KEYS.length; i++) {
                const k = ALL_KEYS[i];
                base[k] = Object.prototype.hasOwnProperty.call(DEFAULT_OVERRIDES, k)
                    ? DEFAULT_OVERRIDES[k]
                    : (CFG[k] !== undefined ? CFG[k] : true);
            }
            return base;
        }

        const BASE_DEFAULTS = getBaseDefaults();

        function loadSavedTweaks() {
            let saved = {};
            try {
                const raw = localStorage.getItem(STORE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === 'object') saved = parsed;
                }
            } catch {}

            for (let i = 0; i < ALL_KEYS.length; i++) {
                const k = ALL_KEYS[i];
                CFG[k] = Object.prototype.hasOwnProperty.call(saved, k) ? saved[k] : BASE_DEFAULTS[k];
            }
            return saved;
        }

        function saveTweaks() {
            const out = {};
            for (let i = 0; i < ALL_KEYS.length; i++) {
                const k = ALL_KEYS[i];
                out[k] = CFG[k];
            }
            try {
                localStorage.setItem(STORE_KEY, JSON.stringify(out));
            } catch {}
        }

        loadSavedTweaks();

        const CC_CSS = `
            /* Мгновенные переключатели визуальных модулей */
            body.ai-disable-sys-title .ai-sys-title-host {
                font-size: var(--ai-sys-base-fs, 14px) !important;
                line-height: 1.4 !important;
            }
            body.ai-disable-sys-title .ai-sys-title-wrap,
            body.ai-disable-sys-title .ai-sys-preview-text {
                display: none !important;
            }
            body.ai-disable-sys-title .ai-sys-sub-host {
                font-size: 12px !important;
                line-height: 1.4 !important;
            }
            body.ai-disable-sys-title .ai-sys-sub-host > :not(.ai-sys-preview-text) {
                display: inline !important;
            }

            body.ai-disable-think-enhance .ai-think-val-host {
                font-size: var(--ai-think-fs, 14px) !important;
                line-height: 1.4 !important;
            }
            body.ai-disable-think-enhance .ai-think-val-host > :not(.ai-think-trigger-ui) {
                display: inline !important;
            }
            body.ai-disable-think-enhance .ai-think-trigger-ui {
                display: none !important;
            }
            body.ai-disable-think-enhance .ai-think-field {
                box-shadow: none !important;
            }

            body.ai-disable-bq-copy .ai-bq-copy-btn {
                display: none !important;
            }
            body.ai-disable-bq-copy ms-chat-turn blockquote.ai-has-bq-copy,
            body.ai-disable-bq-copy ms-cmark-node blockquote.ai-has-bq-copy {
                padding-right: 14px !important;
                min-height: 0 !important;
            }

            body.ai-disable-raw-md ms-text-chunk.ai-has-raw-md-fix {
                font-size: inherit !important;
                line-height: inherit !important;
            }
            body.ai-disable-raw-md ms-text-chunk.ai-has-raw-md-fix > :not(.ai-md-fallback-view) {
                display: revert !important;
            }
            body.ai-disable-raw-md .ai-md-fallback-view {
                display: none !important;
            }

            body.ai-disable-tool-anim .ai-tool-chip-sheen::after {
                display: none !important;
            }

            /* Кнопка входа в левом сайдбаре под Documentation */
            #ai-tweaks-nav-btn {
                position: relative;
                display: flex;
                align-items: center;
                gap: var(--ai-nav-gap, 12px);
                width: var(--ai-nav-w, 100%);
                margin: var(--ai-nav-m, 2px 0 0 0);
                padding: var(--ai-nav-p, 8px 12px);
                min-height: var(--ai-nav-h, 36px);
                box-sizing: border-box;
                border: 1px solid transparent;
                border-radius: var(--ai-nav-r, 999px);
                background: transparent;
                color: var(--ai-nav-color, #9aa0a6);
                font-family: var(--ai-nav-ff, inherit);
                font-size: var(--ai-nav-fs, 13px);
                font-weight: var(--ai-nav-fw, 400);
                letter-spacing: var(--ai-nav-ls, normal);
                line-height: 1.25;
                cursor: pointer;
                outline: none;
                text-align: left;
                user-select: none;
                transition:
                    background-color 0.18s ease,
                    border-color 0.18s ease,
                    color 0.18s ease,
                    transform 0.16s cubic-bezier(0.22, 1, 0.36, 1) !important;
            }

            #ai-tweaks-nav-btn:hover {
                background: rgba(255, 255, 255, 0.055);
                color: #e3e3e3;
            }

            #ai-tweaks-nav-btn:active {
                transform: scale(0.985);
            }

            #ai-tweaks-nav-btn.is-open {
                background: rgba(255, 255, 255, 0.08);
                border-color: rgba(255, 255, 255, 0.09);
                color: #f1f3f4;
            }

            #ai-tweaks-nav-btn .ai-cc-nav-ico {
                width: var(--ai-nav-ico-w, 18px);
                height: var(--ai-nav-ico-h, 18px);
                flex-shrink: 0;
                color: var(--ai-nav-ico-color, #8e9196);
                transition: color 0.18s ease, transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
            }

            #ai-tweaks-nav-btn:hover .ai-cc-nav-ico {
                color: #e3e3e3;
            }

            #ai-tweaks-nav-btn.is-open .ai-cc-nav-ico {
                color: #a8c7fa;
                transform: rotate(90deg);
            }

            #ai-tweaks-nav-btn .ai-cc-nav-label {
                flex: 1 1 auto;
                min-width: 0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            #ai-tweaks-nav-btn .ai-cc-nav-pill {
                font-size: 10px;
                font-weight: 500;
                font-variant-numeric: tabular-nums;
                padding: 1px 6px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.035);
                border: 1px solid rgba(255, 255, 255, 0.065);
                color: #7d8085;
                flex-shrink: 0;
                transition: color 0.18s ease, border-color 0.18s ease, background-color 0.18s ease !important;
            }

            #ai-tweaks-nav-btn:hover .ai-cc-nav-pill {
                color: #9aa0a6;
                border-color: rgba(255, 255, 255, 0.1);
            }

            #ai-tweaks-nav-btn.is-open .ai-cc-nav-pill {
                color: #a8c7fa;
                background: rgba(168, 199, 250, 0.09);
                border-color: rgba(168, 199, 250, 0.22);
            }

            #ai-tweaks-nav-btn.is-rail {
                width: 40px !important;
                height: 40px !important;
                min-height: 40px !important;
                padding: 0 !important;
                margin: 4px auto !important;
                justify-content: center;
                border-radius: 12px !important;
            }

            #ai-tweaks-nav-btn.is-rail .ai-cc-nav-label,
            #ai-tweaks-nav-btn.is-rail .ai-cc-nav-pill {
                display: none;
            }

            /* Поповер Control Center в родном шрифте и графите AI Studio */
            #ai-cc-popover {
                position: fixed;
                z-index: 999990;
                width: 444px;
                max-width: calc(100vw - 24px);
                max-height: min(696px, calc(100vh - 24px));
                display: none;
                flex-direction: column;
                border-radius: 16px;
                background: #1a1b1e;
                border: 1px solid rgba(255, 255, 255, 0.09);
                box-shadow:
                    inset 0 1px 0 rgba(255, 255, 255, 0.05),
                    0 24px 60px -12px rgba(0, 0, 0, 0.88),
                    0 6px 20px rgba(0, 0, 0, 0.45);
                font-family: var(--ai-nav-ff, inherit);
                color: #e3e3e3;
                overflow: hidden;
                transform-origin: left center;
                will-change: transform, opacity;
            }

            #ai-cc-popover.is-visible {
                display: flex;
            }

            @keyframes ai-cc-in {
                from {
                    opacity: 0;
                    transform: translate3d(-10px, 4px, 0) scale(0.96);
                }
                to {
                    opacity: 1;
                    transform: translate3d(0, 0, 0) scale(1);
                }
            }

            @keyframes ai-cc-out {
                from {
                    opacity: 1;
                    transform: translate3d(0, 0, 0) scale(1);
                }
                to {
                    opacity: 0;
                    transform: translate3d(-8px, 2px, 0) scale(0.965);
                }
            }

            #ai-cc-popover.is-entering {
                animation: ai-cc-in 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            }

            #ai-cc-popover.is-leaving {
                pointer-events: none;
                animation: ai-cc-out 0.16s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            }

            .ai-cc-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 15px 16px 13px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.065);
                background: linear-gradient(180deg, #212226 0%, #1d1e22 100%);
                flex-shrink: 0;
            }

            .ai-cc-brand {
                display: flex;
                align-items: center;
                gap: 11px;
                min-width: 0;
            }

            .ai-cc-logo {
                width: 30px;
                height: 30px;
                border-radius: 9px;
                display: flex;
                align-items: center;
                justify-content: center;
                background: radial-gradient(circle at 30% 25%, rgba(168, 199, 250, 0.18) 0%, rgba(255, 255, 255, 0.04) 100%);
                border: 1px solid rgba(168, 199, 250, 0.2);
                color: #a8c7fa;
                box-shadow: 0 0 14px -4px rgba(168, 199, 250, 0.3);
                flex-shrink: 0;
            }

            .ai-cc-brand-text {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }

            .ai-cc-title-row {
                display: flex;
                align-items: center;
                gap: 7px;
            }

            .ai-cc-title {
                font-size: 14px;
                font-weight: 500;
                letter-spacing: -0.015em;
                color: #f1f3f4;
                line-height: 1.2;
            }

            .ai-cc-sub-row {
                display: flex;
                align-items: center;
                gap: 6px;
                margin-top: 3px;
            }

            .ai-cc-live-dot {
                width: 5px;
                height: 5px;
                border-radius: 50%;
                background: #8ab4f8;
                box-shadow: 0 0 7px rgba(138, 180, 248, 0.85);
                flex-shrink: 0;
            }

            .ai-cc-sub {
                font-size: 11.5px;
                font-weight: 400;
                color: #8c9096;
                font-variant-numeric: tabular-nums;
                line-height: 1.2;
            }

            .ai-cc-head-actions {
                display: flex;
                align-items: center;
                gap: 6px;
            }

            .ai-cc-reset-btn {
                height: 26px;
                padding: 0 9px;
                border-radius: 7px;
                border: 1px solid transparent;
                background: transparent;
                color: #6f747c;
                font-family: inherit;
                font-size: 11.5px;
                font-weight: 500;
                cursor: pointer;
                transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease !important;
            }

            .ai-cc-reset-btn:hover {
                background: rgba(255, 255, 255, 0.06);
                color: #d6dae0;
            }

            .ai-cc-reset-btn.is-dirty {
                border-color: rgba(168, 199, 250, 0.28);
                color: #a8c7fa;
                background: rgba(168, 199, 250, 0.08);
            }

            .ai-cc-close-btn {
                width: 26px;
                height: 26px;
                padding: 0;
                border-radius: 7px;
                border: 1px solid transparent;
                background: transparent;
                color: #84888e;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: background-color 0.16s ease, color 0.16s ease !important;
            }

            .ai-cc-close-btn:hover {
                background: rgba(255, 255, 255, 0.07);
                color: #f1f3f4;
            }

            .ai-cc-body {
                flex: 1 1 auto;
                overflow-y: auto;
                padding: 12px 14px 14px;
                scrollbar-width: thin;
                scrollbar-color: rgba(255, 255, 255, 0.12) transparent;
            }

            .ai-cc-body::-webkit-scrollbar { width: 5px; }
            .ai-cc-body::-webkit-scrollbar-thumb {
                background: rgba(255, 255, 255, 0.12);
                border-radius: 99px;
            }

            @keyframes ai-cc-sec-in {
                from { opacity: 0; transform: translate3d(0, 6px, 0); }
                to   { opacity: 1; transform: translate3d(0, 0, 0); }
            }

            .ai-cc-section {
                margin-bottom: 14px;
                opacity: 0;
            }

            #ai-cc-popover.is-entering .ai-cc-section,
            #ai-cc-popover.is-visible:not(.is-entering) .ai-cc-section {
                animation: ai-cc-sec-in 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                animation-delay: calc(var(--sec-idx, 0) * 36ms);
            }

            .ai-cc-section:last-child { margin-bottom: 0; }

            .ai-cc-sec-title {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 0 4px 6px;
                font-size: 11px;
                font-weight: 500;
                letter-spacing: 0.03em;
                color: #7c8087;
            }

            .ai-cc-section.is-deprecated .ai-cc-sec-title {
                color: #8b806d;
            }

            .ai-cc-card {
                border-radius: 12px;
                background: #202124;
                border: 1px solid rgba(255, 255, 255, 0.065);
                overflow: hidden;
            }

            .ai-cc-section.is-deprecated .ai-cc-card {
                background: #1d1e21;
                border-style: dashed;
                border-color: rgba(255, 255, 255, 0.09);
            }

            .ai-cc-row {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 10px 13px;
                cursor: pointer;
                transition: background-color 0.14s ease !important;
            }

            .ai-cc-row + .ai-cc-row {
                border-top: 1px solid rgba(255, 255, 255, 0.045);
            }

            .ai-cc-row:hover {
                background: rgba(255, 255, 255, 0.035);
            }

            .ai-cc-row-main {
                display: flex;
                align-items: center;
                gap: 11px;
                min-width: 0;
                flex: 1 1 auto;
            }

            .ai-cc-row-emoji {
                width: 20px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 14.5px;
                line-height: 1;
                flex-shrink: 0;
                user-select: none;
                transition: opacity 0.18s ease, filter 0.18s ease !important;
            }

            .ai-cc-row.is-off .ai-cc-row-emoji {
                opacity: 0.45;
                filter: grayscale(0.55);
            }

            .ai-cc-row-info {
                display: flex;
                flex-direction: column;
                min-width: 0;
                flex: 1 1 auto;
            }

            .ai-cc-row-head {
                display: flex;
                align-items: center;
                gap: 7px;
                min-width: 0;
            }

            .ai-cc-row-title {
                font-size: 13px;
                font-weight: 500;
                letter-spacing: -0.005em;
                color: #e4e6ea;
                line-height: 1.25;
                transition: color 0.18s ease !important;
            }

            .ai-cc-row.is-off .ai-cc-row-title {
                color: #8f949c;
            }

            .ai-cc-badge-old {
                font-size: 10px;
                font-weight: 500;
                padding: 1px 6px;
                border-radius: 999px;
                color: #cab384;
                background: rgba(202, 179, 132, 0.09);
                border: 1px solid rgba(202, 179, 132, 0.22);
                flex-shrink: 0;
            }

            .ai-cc-row-desc {
                font-size: 11.4px;
                font-weight: 400;
                line-height: 1.32;
                color: #83878f;
                margin-top: 2px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* Тумблер с мягким свечением во включённом состоянии */
            .ai-cc-switch {
                position: relative;
                width: 36px;
                height: 20px;
                border-radius: 999px;
                background: #2b2d30;
                border: 1px solid rgba(255, 255, 255, 0.13);
                box-sizing: border-box;
                flex-shrink: 0;
                transition:
                    background-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                    border-color 0.22s ease,
                    box-shadow 0.28s ease !important;
            }

            .ai-cc-switch::after {
                content: '';
                position: absolute;
                top: 2px;
                left: 2px;
                width: 14px;
                height: 14px;
                border-radius: 999px;
                background: #9aa0a6;
                box-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
                transition:
                    transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1),
                    width 0.15s ease,
                    background-color 0.2s ease,
                    box-shadow 0.22s ease !important;
            }

            .ai-cc-row:active .ai-cc-switch::after {
                width: 17px;
            }

            .ai-cc-switch.is-on {
                background: linear-gradient(180deg, #a8c7fa 0%, #8ab4f8 100%);
                border-color: rgba(168, 199, 250, 0.85);
                box-shadow:
                    0 0 12px -1px rgba(138, 180, 248, 0.44),
                    inset 0 1px 0 rgba(255, 255, 255, 0.35);
            }

            .ai-cc-section.is-deprecated .ai-cc-switch.is-on {
                background: linear-gradient(180deg, #d3bc8d 0%, #bfa571 100%);
                border-color: rgba(211, 188, 141, 0.75);
                box-shadow:
                    0 0 10px -1px rgba(202, 179, 132, 0.36),
                    inset 0 1px 0 rgba(255, 255, 255, 0.28);
            }

            .ai-cc-switch.is-on::after {
                background: #141518;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
                transform: translate3d(16px, 0, 0);
            }

            .ai-cc-row:active .ai-cc-switch.is-on::after {
                transform: translate3d(13px, 0, 0);
            }

            /* Segmented Control для лимита сообщений */
            .ai-cc-row-seg {
                flex-direction: column;
                align-items: stretch;
                gap: 9px;
                cursor: default;
            }

            .ai-cc-seg {
                position: relative;
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                padding: 3px;
                border-radius: 9px;
                background: #161719;
                border: 1px solid rgba(255, 255, 255, 0.065);
            }

            .ai-cc-seg-thumb {
                position: absolute;
                top: 3px;
                bottom: 3px;
                left: 3px;
                width: calc((100% - 6px) / 4);
                border-radius: 6px;
                background: #2c2e33;
                border: 1px solid rgba(255, 255, 255, 0.11);
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
                pointer-events: none;
                transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1) !important;
            }

            .ai-cc-seg-btn {
                position: relative;
                z-index: 1;
                height: 24px;
                border: none;
                background: transparent;
                color: #888c92;
                font-family: inherit;
                font-size: 11.5px;
                font-weight: 500;
                font-variant-numeric: tabular-nums;
                cursor: pointer;
                border-radius: 6px;
                transition: color 0.18s ease !important;
            }

            .ai-cc-seg-btn:hover { color: #e3e3e3; }
            .ai-cc-seg-btn.is-active { color: #ffffff; font-weight: 500; }
        `;

        function dom(tag, cls, text) {
            const el = document.createElement(tag);
            if (cls) el.className = cls;
            if (text !== undefined && text !== null) el.textContent = text;
            return el;
        }

        function svgEl(tag, attrs) {
            const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
            if (attrs) {
                for (const k in attrs) el.setAttribute(k, String(attrs[k]));
            }
            return el;
        }

        function createSlidersSvg(size, sw, cls) {
            const svg = svgEl('svg', {
                viewBox: '0 0 24 24',
                width: size,
                height: size,
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': sw,
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
                'aria-hidden': 'true'
            });
            if (cls) svg.setAttribute('class', cls);
            const lines = [
                [5.5, 20, 5.5, 14], [5.5, 10, 5.5, 4],
                [12, 20, 12, 12],   [12, 8, 12, 4],
                [18.5, 20, 18.5, 15], [18.5, 11, 18.5, 4],
                [3.5, 14, 7.5, 14], [10, 8, 14, 8], [16.5, 15, 20.5, 15]
            ];
            for (let i = 0; i < lines.length; i++) {
                svg.appendChild(svgEl('line', {
                    x1: lines[i][0], y1: lines[i][1],
                    x2: lines[i][2], y2: lines[i][3]
                }));
            }
            return svg;
        }

        function createCloseSvg() {
            const svg = svgEl('svg', {
                viewBox: '0 0 24 24',
                width: 15,
                height: 15,
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': 2,
                'stroke-linecap': 'round',
                'aria-hidden': 'true'
            });
            svg.appendChild(svgEl('line', { x1: 18, y1: 6, x2: 6, y2: 18 }));
            svg.appendChild(svgEl('line', { x1: 6, y1: 6, x2: 18, y2: 18 }));
            return svg;
        }

        function injectControlCenterStyles() {
            if (document.getElementById('ai-studio-cc-styles')) return;
            const target = document.head || document.documentElement;
            if (!target) {
                requestAnimationFrame(injectControlCenterStyles);
                return;
            }
            const st = document.createElement('style');
            st.id = 'ai-studio-cc-styles';
            st.textContent = CC_CSS;
            target.appendChild(st);
        }

        function syncBodyFlags() {
            const b = document.body;
            if (!b) return;
            b.classList.toggle('ai-disable-sys-title', !CFG.SHOW_SYSTEM_PROMPT_TITLE);
            b.classList.toggle('ai-disable-think-enhance', !CFG.ENHANCE_THINKING_LEVEL);
            b.classList.toggle('ai-enhance-thoughts', Boolean(CFG.ENHANCE_THOUGHT_PANEL));
            b.classList.toggle('ai-disable-bq-copy', !CFG.COPY_BLOCKQUOTE_BUTTON);
            b.classList.toggle('ai-disable-raw-md', CFG.FIX_RAW_MARKDOWN === false);
            b.classList.toggle('ai-disable-tool-anim', CFG.ANIMATE_TOOL_CHIPS === false);
            if (!CFG.DISABLE_HOVER_ON_SCROLL) {
                b.classList.remove('ai-is-scrolling');
            }
        }

        function applyFeatureLive(key) {
            syncBodyFlags();

            if (key === 'SHOW_SYSTEM_PROMPT_TITLE' && CFG.SHOW_SYSTEM_PROMPT_TITLE && typeof syncSystemPromptCard === 'function') {
                syncSystemPromptCard();
            } else if (key === 'ENHANCE_THINKING_LEVEL' && CFG.ENHANCE_THINKING_LEVEL && typeof ensureThinkingTriggerObserver === 'function') {
                ensureThinkingTriggerObserver();
            } else if (key === 'ENHANCE_THOUGHT_PANEL' && CFG.ENHANCE_THOUGHT_PANEL && typeof checkThoughtChunkState === 'function') {
                document.querySelectorAll('ms-thought-chunk').forEach(checkThoughtChunkState);
            } else if (key === 'COPY_BLOCKQUOTE_BUTTON' && CFG.COPY_BLOCKQUOTE_BUTTON && typeof processBlockquote === 'function') {
                document.querySelectorAll('ms-chat-turn blockquote, ms-cmark-node blockquote').forEach(processBlockquote);
            } else if (key === 'FIX_TOKEN_COUNT') {
                const host = document.querySelector('ms-token-count');
                if (!CFG.FIX_TOKEN_COUNT) {
                    host?.classList.remove('ai-has-token-fix');
                } else if (typeof renderTokenFixBadge === 'function') {
                    renderTokenFixBadge();
                    if (typeof scheduleTokenProbe === 'function') scheduleTokenProbe(120);
                }
            } else if (key === 'ESTIMATE_DRAFT_TOKENS') {
                if (typeof syncDraftTokens === 'function' && CFG.ESTIMATE_DRAFT_TOKENS) {
                    syncDraftTokens();
                } else if (typeof renderTokenFixBadge === 'function') {
                    if (typeof tokenProbeState === 'object' && tokenProbeState) tokenProbeState.draftTokens = 0;
                    renderTokenFixBadge();
                }
            } else if (key === 'ENABLE_FILE_READER') {
                document.querySelectorAll('ms-file-chunk[data-reader-attached="true"] button').forEach((btn) => {
                    if (btn.textContent.trim() === 'Просмотр') {
                        btn.style.display = CFG.ENABLE_FILE_READER ? '' : 'none';
                    }
                });
                if (CFG.ENABLE_FILE_READER && typeof initFileCard === 'function') {
                    document.querySelectorAll('ms-file-chunk').forEach(initFileCard);
                }
            } else if (key === 'MAX_VISIBLE_TURNS' && typeof updateTurnWindow === 'function') {
                updateTurnWindow();
            } else if (key === 'AUTO_COLLAPSE_CODE' && CFG.AUTO_COLLAPSE_CODE && typeof processCodeBlock === 'function') {
                document.querySelectorAll('ms-code-block').forEach((b) => {
                    if (b.dataset.userManuallyOpened !== 'true') {
                        delete b.dataset.autoCollapsedDone;
                        processCodeBlock(b);
                    }
                });
            } else if (key === 'FIX_RAW_MARKDOWN') {
                document.dispatchEvent(new CustomEvent('ai-opt-raw-md-toggle'));
            }
        }

        function countEnabledFeatures() {
            let active = 0;
            let total = 0;
            for (let g = 0; g < SCHEMA.length; g++) {
                const items = SCHEMA[g].items;
                for (let i = 0; i < items.length; i++) {
                    const it = items[i];
                    total++;
                    if (it.type === 'segment' ? Number(CFG[it.key]) > 0 : Boolean(CFG[it.key])) {
                        active++;
                    }
                }
            }
            return { active, total };
        }

        function isConfigDirty() {
            for (let i = 0; i < ALL_KEYS.length; i++) {
                const k = ALL_KEYS[i];
                if (CFG[k] !== BASE_DEFAULTS[k]) return true;
            }
            return false;
        }

        let navBtn = null;
        let popover = null;
        let isOpen = false;
        let closeTimer = null;

        function refreshControlCenterUI() {
            const { active, total } = countEnabledFeatures();
            const dirty = isConfigDirty();

            if (navBtn) {
                const pill = navBtn.querySelector('.ai-cc-nav-pill');
                if (pill) pill.textContent = `${active}/${total}`;
                navBtn.classList.toggle('is-open', isOpen);
            }
            if (!popover) return;

            const sub = popover.querySelector('.ai-cc-sub');
            if (sub) {
                sub.textContent = `${active} из ${total} функций активно` + (dirty ? ' · изменено' : '');
            }

            const resetBtn = popover.querySelector('.ai-cc-reset-btn');
            if (resetBtn) resetBtn.classList.toggle('is-dirty', dirty);

            popover.querySelectorAll('[data-cc-key]').forEach((row) => {
                const key = row.dataset.ccKey;
                const val = CFG[key];
                const sw = row.querySelector('.ai-cc-switch');
                if (sw) {
                    const on = Boolean(val);
                    sw.classList.toggle('is-on', on);
                    row.classList.toggle('is-off', !on);
                }
                const seg = row.querySelector('.ai-cc-seg');
                if (seg) {
                    const btns = seg.querySelectorAll('.ai-cc-seg-btn');
                    let activeIdx = 0;
                    btns.forEach((b, idx) => {
                        const match = Number(b.dataset.segVal) === Number(val);
                        b.classList.toggle('is-active', match);
                        if (match) activeIdx = idx;
                    });
                    const thumb = seg.querySelector('.ai-cc-seg-thumb');
                    if (thumb) thumb.style.transform = `translate3d(${activeIdx * 100}%, 0, 0)`;
                }
            });
        }

        function positionPopover() {
            if (!popover || !navBtn || !navBtn.isConnected) return;
            const br = navBtn.getBoundingClientRect();
            const vw = window.innerWidth;
            const vh = window.innerHeight;

            const left = Math.min(vw - popover.offsetWidth - 12, Math.max(12, br.right + 12));
            const popH = popover.offsetHeight || 580;
            let top = br.top - popH * 0.45;
            top = Math.max(12, Math.min(vh - popH - 12, top));

            popover.style.left = `${left}px`;
            popover.style.top = `${top}px`;
        }

        function openPopover() {
            if (!popover) buildPopover();
            clearTimeout(closeTimer);
            isOpen = true;
            refreshControlCenterUI();
            popover.classList.remove('is-leaving');
            popover.classList.add('is-visible', 'is-entering');
            positionPopover();
        }

        function closePopover() {
            if (!popover || !isOpen) return;
            isOpen = false;
            refreshControlCenterUI();
            popover.classList.remove('is-entering');
            popover.classList.add('is-leaving');
            clearTimeout(closeTimer);
            closeTimer = setTimeout(() => {
                if (!isOpen && popover) {
                    popover.classList.remove('is-visible', 'is-leaving');
                }
            }, 170);
        }

        function buildPopover() {
            if (popover && popover.isConnected) return popover;
            popover = dom('div');
            popover.id = 'ai-cc-popover';
            popover.setAttribute('role', 'dialog');
            popover.setAttribute('aria-label', 'Настройки улучшений AI Studio+');

            const head = dom('div', 'ai-cc-head');
            const brand = dom('div', 'ai-cc-brand');
            const logo = dom('div', 'ai-cc-logo');
            logo.appendChild(createSlidersSvg(16, 1.8));

            const brandText = dom('div', 'ai-cc-brand-text');
            const titleRow = dom('div', 'ai-cc-title-row');
            titleRow.appendChild(dom('span', 'ai-cc-title', 'AI Studio+'));

            const subRow = dom('div', 'ai-cc-sub-row');
            const liveDot = dom('span', 'ai-cc-live-dot');
            liveDot.setAttribute('aria-hidden', 'true');
            subRow.append(liveDot, dom('span', 'ai-cc-sub'));
            brandText.append(titleRow, subRow);
            brand.append(logo, brandText);

            const headActions = dom('div', 'ai-cc-head-actions');
            const resetBtn = dom('button', 'ai-cc-reset-btn', 'Сбросить');
            resetBtn.type = 'button';
            resetBtn.title = 'Вернуть настройки по умолчанию';
            resetBtn.addEventListener('click', () => {
                for (let i = 0; i < ALL_KEYS.length; i++) {
                    const k = ALL_KEYS[i];
                    CFG[k] = BASE_DEFAULTS[k];
                    applyFeatureLive(k);
                }
                saveTweaks();
                refreshControlCenterUI();
            });

            const closeBtn = dom('button', 'ai-cc-close-btn');
            closeBtn.type = 'button';
            closeBtn.setAttribute('aria-label', 'Закрыть');
            closeBtn.appendChild(createCloseSvg());
            closeBtn.addEventListener('click', closePopover);

            headActions.append(resetBtn, closeBtn);
            head.append(brand, headActions);

            const body = dom('div', 'ai-cc-body');

            SCHEMA.forEach((sec, secIdx) => {
                const secEl = dom('div', 'ai-cc-section' + (sec.deprecated ? ' is-deprecated' : ''));
                secEl.style.setProperty('--sec-idx', String(secIdx));

                const secTitle = dom('div', 'ai-cc-sec-title', sec.group);
                const card = dom('div', 'ai-cc-card');

                sec.items.forEach((item) => {
                    const row = dom('div');
                    row.dataset.ccKey = item.key;

                    const rowMain = dom('div', 'ai-cc-row-main');
                    const emoji = dom('span', 'ai-cc-row-emoji', item.icon || '⚙️');
                    emoji.setAttribute('aria-hidden', 'true');

                    const rowInfo = dom('div', 'ai-cc-row-info');
                    const rowHead = dom('div', 'ai-cc-row-head');
                    rowHead.appendChild(dom('span', 'ai-cc-row-title', item.title));
                    if (item.badge) rowHead.appendChild(dom('span', 'ai-cc-badge-old', item.badge));
                    rowInfo.append(rowHead, dom('div', 'ai-cc-row-desc', item.desc));
                    rowMain.append(emoji, rowInfo);

                    if (item.type === 'segment') {
                        row.className = 'ai-cc-row ai-cc-row-seg';
                        const seg = dom('div', 'ai-cc-seg');
                        seg.appendChild(dom('div', 'ai-cc-seg-thumb'));
                        item.options.forEach((o) => {
                            const b = dom('button', 'ai-cc-seg-btn', o.label);
                            b.type = 'button';
                            b.dataset.segVal = String(o.value);
                            b.addEventListener('click', (e) => {
                                e.stopPropagation();
                                CFG[item.key] = Number(b.dataset.segVal);
                                saveTweaks();
                                applyFeatureLive(item.key);
                                refreshControlCenterUI();
                            });
                            seg.appendChild(b);
                        });
                        row.append(rowMain, seg);
                    } else {
                        row.className = 'ai-cc-row';
                        const sw = dom('span', 'ai-cc-switch');
                        sw.setAttribute('aria-hidden', 'true');
                        row.append(rowMain, sw);
                        row.addEventListener('click', () => {
                            CFG[item.key] = !CFG[item.key];
                            saveTweaks();
                            applyFeatureLive(item.key);
                            refreshControlCenterUI();
                        });
                    }
                    card.appendChild(row);
                });

                secEl.append(secTitle, card);
                body.appendChild(secEl);
            });

            popover.append(head, body);
            document.body.appendChild(popover);
            return popover;
        }

        function findDocumentationNavAnchor() {
            const candidates = document.querySelectorAll('a, button, [role="button"], [role="menuitem"], [role="link"]');
            for (let i = 0; i < candidates.length; i++) {
                const el = candidates[i];
                if (el.id === 'ai-tweaks-nav-btn') continue;
                if (el.closest('ms-chat-turn, ms-run-settings, ms-prompt-box, #ai-cc-popover, #ai-toast-stack')) continue;

                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0 || r.left < 0 || r.left > 340) continue;

                const clone = el.cloneNode(true);
                clone.querySelectorAll('mat-icon, .material-icons, .material-symbols-outlined, .google-symbols, svg, [aria-hidden="true"]').forEach(n => n.remove());
                const text = (clone.textContent || '')
                    .replace(/\b(chevron_right|keyboard_arrow_right|open_in_new|menu_book|article|description|book|dashboard|speed)\b/gi, '')
                    .replace(/\s+/g, ' ')
                    .trim();

                if (/^Documentation$/i.test(text)) {
                    return el;
                }
                if (el.tagName === 'A' && /ai\.google\.dev/i.test(el.getAttribute('href') || '') && text.length > 0 && text.length <= 32) {
                    return el;
                }
            }
            return null;
        }

        function findNavInsertSlot(docEl) {
            let host = docEl;
            for (let step = 0; step < 4 && host && host.parentElement && host.parentElement !== document.body; step++) {
                const parent = host.parentElement;
                try {
                    const pcs = getComputedStyle(parent);
                    const isRowFlex = pcs.display.includes('flex') && pcs.flexDirection === 'row';
                    if (!isRowFlex && (parent.children.length >= 2 || /Dashboard/i.test(parent.textContent || ''))) {
                        return { hostItem: host, parent };
                    }
                } catch {}
                host = parent;
            }
            const fallbackHost = docEl.closest('li') || docEl;
            return { hostItem: fallbackHost, parent: fallbackHost.parentElement };
        }

        function findDocLabelEl(docEl) {
            const spans = docEl.querySelectorAll('span, div, p');
            for (let i = 0; i < spans.length; i++) {
                const s = spans[i];
                if (s.closest('mat-icon, svg, .google-symbols')) continue;
                if (s.children.length === 0 && /^Documentation$/i.test((s.textContent || '').trim())) {
                    return s;
                }
            }
            return docEl;
        }

        function syncNavMetrics(docEl, hostItem) {
            if (!navBtn || !docEl) return;
            try {
                const dcs = getComputedStyle(docEl);
                const hcs = getComputedStyle(hostItem);
                const labelEl = findDocLabelEl(docEl);
                const lcs = getComputedStyle(labelEl);
                const iconEl = docEl.querySelector('mat-icon, svg, .material-symbols-outlined, .material-icons, .google-symbols');

                if (!docEl.matches(':hover')) {
                    navBtn.style.setProperty('--ai-nav-color', lcs.color);
                    if (iconEl) {
                        navBtn.style.setProperty('--ai-nav-ico-color', getComputedStyle(iconEl).color);
                    }
                }

                navBtn.style.setProperty('--ai-nav-ff', lcs.fontFamily);
                navBtn.style.setProperty('--ai-nav-fs', lcs.fontSize || '13px');
                navBtn.style.setProperty('--ai-nav-fw', lcs.fontWeight || '400');
                navBtn.style.setProperty('--ai-nav-ls', lcs.letterSpacing || 'normal');

                if (iconEl) {
                    const dr = docEl.getBoundingClientRect();
                    const ir = iconEl.getBoundingClientRect();
                    const lr = labelEl !== docEl ? labelEl.getBoundingClientRect() : null;
                    const padL = Math.max(0, Math.round(ir.left - dr.left));
                    navBtn.style.setProperty('--ai-nav-p', `${dcs.paddingTop} ${dcs.paddingRight} ${dcs.paddingBottom} ${padL}px`);
                    navBtn.style.setProperty('--ai-nav-ico-w', `${Math.max(16, Math.round(ir.width))}px`);
                    navBtn.style.setProperty('--ai-nav-ico-h', `${Math.max(16, Math.round(ir.height))}px`);
                    if (lr && lr.left > ir.right) {
                        navBtn.style.setProperty('--ai-nav-gap', `${Math.round(lr.left - ir.right)}px`);
                    } else {
                        navBtn.style.setProperty('--ai-nav-gap', dcs.columnGap !== 'normal' ? dcs.columnGap : '10px');
                    }
                } else {
                    navBtn.style.setProperty('--ai-nav-p', dcs.padding);
                }

                const rawW = hostItem === docEl ? dcs.width : hcs.width;
                const wNum = parseFloat(rawW);
                navBtn.style.setProperty('--ai-nav-w', Number.isFinite(wNum) && wNum > 30 ? rawW : '100%');
                navBtn.style.setProperty('--ai-nav-m', `${hcs.marginTop} ${hcs.marginRight} ${hcs.marginBottom} ${hcs.marginLeft}`);
                navBtn.style.setProperty('--ai-nav-h', dcs.height !== 'auto' && parseFloat(dcs.height) > 20 ? dcs.height : '36px');
                navBtn.style.setProperty('--ai-nav-r', dcs.borderRadius && dcs.borderRadius !== '0px' ? dcs.borderRadius : '999px');
            } catch {}
        }

        function ensureNavButton() {
            if (!document.body) return;
            const docEl = findDocumentationNavAnchor();
            if (!docEl) return;

            const { hostItem, parent } = findNavInsertSlot(docEl);
            if (!parent) return;

            if (!navBtn || !navBtn.isConnected || navBtn.parentElement !== parent) {
                if (navBtn && navBtn.parentNode) navBtn.remove();
                navBtn = dom('button');
                navBtn.id = 'ai-tweaks-nav-btn';
                navBtn.type = 'button';
                navBtn.title = 'Настройки скрипта AI Studio+';
                navBtn.append(
                    createSlidersSvg(18, 1.65, 'ai-cc-nav-ico'),
                    dom('span', 'ai-cc-nav-label', 'AI Studio+'),
                    dom('span', 'ai-cc-nav-pill')
                );
                navBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (isOpen) closePopover();
                    else openPopover();
                });

                hostItem.insertAdjacentElement('afterend', navBtn);
                refreshControlCenterUI();
            }

            syncNavMetrics(docEl, hostItem);
            const sidebarW = parent.getBoundingClientRect().width;
            navBtn.classList.toggle('is-rail', sidebarW > 0 && sidebarW < 120);
        }

        let mountRaf = null;
        function scheduleMountCheck() {
            if (mountRaf) return;
            mountRaf = requestAnimationFrame(() => {
                mountRaf = null;
                ensureNavButton();
                if (isOpen) positionPopover();
            });
        }

        function startControlCenter() {
            injectControlCenterStyles();
            syncBodyFlags();
            ensureNavButton();

            [400, 1200, 2800].forEach((ms) => {
                setTimeout(() => {
                    if (!navBtn || !navBtn.isConnected) ensureNavButton();
                }, ms);
            });

            const obs = new MutationObserver((mutations) => {
                const seenTargets = new Set();
                for (let i = 0; i < mutations.length; i++) {
                    const t = mutations[i].target;
                    if (!t || seenTargets.has(t)) continue;
                    seenTargets.add(t);
                    const el = t.nodeType === 1 ? t : t.parentElement;
                    if (el && el.closest('#ai-cc-popover, #ai-tweaks-nav-btn, ms-chat-turn, .cdk-overlay-container, #ai-toast-stack')) continue;
                    scheduleMountCheck();
                    return;
                }
            });
            obs.observe(document.body, { childList: true, subtree: true });

            window.addEventListener('resize', () => {
                scheduleMountCheck();
            }, { passive: true });

            document.addEventListener('pointerdown', (e) => {
                if (!isOpen) return;
                const t = e.target;
                if (t && t.closest && (t.closest('#ai-cc-popover') || t.closest('#ai-tweaks-nav-btn'))) return;
                closePopover();
            }, true);

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && isOpen) {
                    closePopover();
                }
            });
        }

        injectControlCenterStyles();
        if (document.body) {
            startControlCenter();
        } else {
            document.addEventListener('DOMContentLoaded', startControlCenter, { once: true });
        }
    })();

    /* ---------------- 1. СТИЛИ (ОПТИМИЗАЦИЯ + THINKING + SYSTEM PROMPT + THINKING LEVEL + COPY FEEDBACK + BLOCKQUOTE + TOKEN FIX) ---------------- */
    const CSS_RULES = `
        /* Стабильная виртуализация без прыжков скролла и обрезки верхнего меню */
        ms-chat-turn {
            content-visibility: auto !important;
            contain-intrinsic-size: auto 320px !important;
            contain: layout style !important;
            padding-top: 22px !important;
            margin-top: -22px !important;
        }

        ms-chat-turn:first-of-type {
            margin-top: 0 !important;
        }

        ms-chat-turn:hover,
        ms-chat-turn:focus-within {
            z-index: 10 !important;
            position: relative !important;
        }

        ms-code-block,
        ms-thought-chunk,
        ms-prompt-box,
        textarea[aria-label="Type something"] {
            contain: layout style !important;
        }

        /* Защита от лагов при открытии и стриминге больших кодов */
        ms-code-block pre {
            contain: layout style paint !important;
        }

        /* Скрытие белых листов превью вложений */
        ms-file-chunk [class*="preview"],
        ms-file-chunk canvas,
        ms-file-chunk img,
        ms-file-chunk div:has(> canvas),
        ms-file-chunk div:has(> img) {
            display: none !important;
        }

        ms-file-chunk {
            max-height: 60px !important;
            height: auto !important;
            contain: layout style !important;
        }

        /* Отключение тяжелых эффектов без перебора тысяч span подсветки синтаксиса */
        :where(ms-chat-turn :is(div, button, a, p, li, section, article, mat-icon, ms-code-block, ms-file-chunk):not(
            mat-progress-spinner, mat-progress-spinner *,
            [role="progressbar"], [role="progressbar"] *,
            ms-thought-chunk, ms-thought-chunk *,
            .ai-copy-animatable, .ai-copy-animatable *,
            .ai-bq-animatable, .ai-bq-animatable *
        )) {
            transition-property: none !important;
            animation-name: none !important;
        }

        *, *::before, *::after {
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
            scroll-behavior: auto !important;
        }

        /* Звёздочка Thinking: нативный старт/стоп + мягкое свечение без обрезки */
        ms-thought-chunk .thinking-progress-icon,
        ms-thought-chunk .thinking-progress-icon mat-icon,
        ms-thought-chunk .thinking-progress-icon svg,
        ms-thought-chunk mat-panel-title,
        ms-thought-chunk mat-expansion-panel-header .mat-content {
            overflow: visible !important;
        }

        ms-thought-chunk .thinking-progress-icon {
            transition: filter 0.45s ease !important;
        }

        ms-thought-chunk:has(.thinking-shimmer) .thinking-progress-icon {
            filter: drop-shadow(0 0 5px rgba(138, 180, 248, 0.65)) !important;
        }

        /* Мягкие одноразовые анимации блока Thinking / Thoughts без скачков масштаба */
        @keyframes ai-thought-enter-box {
            0% {
                opacity: 0;
                transform: translate3d(0, 8px, 0);
            }
            100% {
                opacity: 1;
                transform: translate3d(0, 0, 0);
            }
        }

        @keyframes ai-thought-enter-inner {
            0% {
                opacity: 0;
                transform: translate3d(0, 4px, 0);
            }
            100% {
                opacity: 1;
                transform: translate3d(0, 0, 0);
            }
        }

        @keyframes ai-thought-done-rim {
            0% {
                box-shadow: inset 0 0 0 1px transparent, 0 0 0 transparent;
            }
            28% {
                box-shadow: inset 0 0 0 1px rgba(138, 180, 248, 0.24), 0 0 18px -6px rgba(138, 180, 248, 0.14);
            }
            100% {
                box-shadow: inset 0 0 0 1px transparent, 0 0 0 transparent;
            }
        }

        @keyframes ai-thought-done-sheen {
            0%   { opacity: 0; background-position: 170% 0; }
            24%  { opacity: 1; }
            72%  { opacity: 0.85; }
            100% { opacity: 0; background-position: -90% 0; }
        }

        @keyframes ai-thought-done-title {
            0%   { opacity: 0.3; filter: blur(2px); }
            100% { opacity: 1; filter: blur(0); }
        }

        @keyframes ai-thought-done-chevron-tint {
            0%, 100% { color: inherit; }
            32%      { color: #8ab4f8; }
        }

        body.ai-enhance-thoughts ms-thought-chunk {
            display: block;
            position: relative !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk > :has(mat-expansion-panel-header) {
            position: relative !important;
            border-radius: 12px;
        }

        /* Акт 1: спокойное плавное появление без горизонтального дёрганья */
        body.ai-enhance-thoughts ms-thought-chunk.ai-thought-entering {
            animation: ai-thought-enter-box 0.62s cubic-bezier(0.22, 1, 0.36, 1) both !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk.ai-thought-entering mat-panel-title {
            animation: ai-thought-enter-inner 0.52s 0.08s cubic-bezier(0.22, 1, 0.36, 1) both !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk.ai-thought-entering .mat-expansion-panel-header-description,
        body.ai-enhance-thoughts ms-thought-chunk.ai-thought-entering .mat-expansion-panel:last-of-type mat-expansion-panel-header {
            animation: ai-thought-enter-inner 0.52s 0.16s cubic-bezier(0.22, 1, 0.36, 1) both !important;
        }

        /* Акт 2: мягкая окантовка + широкая бархатная волна при завершении (Thinking -> Thoughts) */
        body.ai-enhance-thoughts ms-thought-chunk.ai-thought-just-finished > :has(mat-expansion-panel-header) {
            animation: ai-thought-done-rim 1.1s cubic-bezier(0.25, 0.8, 0.25, 1) both !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk.ai-thought-just-finished > :has(mat-expansion-panel-header)::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 12px;
            clip-path: inset(0 round 12px);
            pointer-events: none;
            z-index: 3;
            background: linear-gradient(
                108deg,
                transparent 16%,
                rgba(138, 180, 248, 0.065) 45%,
                rgba(210, 226, 255, 0.08) 52%,
                rgba(138, 180, 248, 0.04) 60%,
                transparent 84%
            );
            background-size: 260% 100%;
            animation: ai-thought-done-sheen 1.05s cubic-bezier(0.25, 0.8, 0.25, 1) both !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk.ai-thought-just-finished mat-panel-title > :not(.thinking-progress-icon) {
            animation: ai-thought-done-title 0.5s cubic-bezier(0.22, 1, 0.36, 1) both !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk.ai-thought-just-finished .mat-expansion-indicator {
            animation: ai-thought-done-chevron-tint 0.9s ease both !important;
        }

        /* Плавный ховер и раскрытие мыслей */
        body.ai-enhance-thoughts ms-thought-chunk mat-expansion-panel-header {
            transition: background-color 0.22s ease !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk .mat-expansion-panel-content,
        body.ai-enhance-thoughts ms-thought-chunk .mat-expansion-panel-content-wrapper {
            transition:
                grid-template-rows 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                height 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                opacity 0.26s ease,
                visibility 0.32s ease !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk .mat-expansion-panel-body {
            opacity: 0.35;
            transform: translateY(-3px);
            transition:
                opacity 0.28s 0.04s ease,
                transform 0.3s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }

        body.ai-enhance-thoughts ms-thought-chunk .mat-expansion-panel.mat-expanded .mat-expansion-panel-body {
            opacity: 1;
            transform: translateY(0);
        }

        body.ai-enhance-thoughts ms-thought-chunk .mat-expansion-indicator {
            transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease !important;
        }

        /* Исключение hover/hit-test во время активного скролла */
        body.ai-is-scrolling ms-chat-turn {
            pointer-events: none !important;
        }

        /* КАРТОЧКА SYSTEM INSTRUCTIONS В ПРАВОМ МЕНЮ */
        .ai-sys-card {
            height: auto !important;
            max-height: none !important;
            transition: border-color 0.35s ease, box-shadow 0.55s ease, background-color 0.25s ease !important;
        }

        .ai-sys-card.ai-sys-just-updated {
            box-shadow: inset 0 0 0 1px rgba(138, 180, 248, 0.24) !important;
        }

        .ai-sys-title-host {
            font-size: 0 !important;
            line-height: 0 !important;
            display: flex !important;
            align-items: center !important;
            width: 100% !important;
            max-width: 100% !important;
            overflow: visible !important;
        }

        .ai-sys-title-wrap {
            display: inline-flex !important;
            align-items: center !important;
            gap: 0px !important;
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            font-size: var(--ai-sys-base-fs, 14px) !important;
            font-weight: inherit !important;
            line-height: 1.35 !important;
            transition: gap 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }

        .ai-sys-card.ai-sys-has-preset .ai-sys-title-wrap {
            gap: 6px !important;
        }

        .ai-sys-dot {
            width: 0px !important;
            height: 5px !important;
            border-radius: 50% !important;
            background: rgba(138, 180, 248, 0.65) !important;
            opacity: 0 !important;
            transform: scale(0.2) !important;
            flex-shrink: 0 !important;
            transition:
                width 0.28s cubic-bezier(0.22, 1, 0.36, 1),
                opacity 0.24s ease,
                transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }

        .ai-sys-card.ai-sys-has-preset .ai-sys-dot {
            width: 5px !important;
            opacity: 1 !important;
            transform: scale(1) !important;
        }

        .ai-sys-title-text {
            display: block !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            white-space: nowrap !important;
            overflow: visible !important;
            text-overflow: clip !important;
            font-weight: inherit !important;
            font-size: var(--ai-sys-fit-fs, var(--ai-sys-base-fs, 14px)) !important;
            line-height: 1.35 !important;
            color: inherit !important;
            transition:
                opacity 0.22s ease,
                transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
                filter 0.22s ease !important;
        }

        .ai-sys-title-text.is-swapping-out {
            opacity: 0 !important;
            transform: translateY(-4px) !important;
            filter: blur(2px) !important;
        }

        .ai-sys-title-text.is-swapping-in {
            opacity: 0 !important;
            transform: translateY(5px) !important;
            filter: blur(2px) !important;
            transition: none !important;
        }

        /* Исходный построчный превью-текст системного промпта */
        .ai-sys-sub-host {
            font-size: 0 !important;
            line-height: 0 !important;
            display: block !important;
            -webkit-line-clamp: unset !important;
            max-height: none !important;
            overflow: visible !important;
        }

        .ai-sys-sub-host > :not(.ai-sys-preview-text) {
            display: none !important;
        }

        .ai-sys-preview-text {
            display: -webkit-box !important;
            -webkit-box-orient: vertical !important;
            -webkit-line-clamp: 6 !important;
            overflow: hidden !important;
            font-size: 11.5px !important;
            line-height: 1.38 !important;
            white-space: pre-wrap !important;
            word-break: break-word !important;
            color: inherit !important;
            opacity: 0.9 !important;
            margin-top: 2px !important;
        }

        /* ПРЕМИАЛЬНЫЙ THINKING LEVEL (ТРИГГЕР + ВЫПАДАЮЩИЙ СПИСОК) */
        .ai-think-field {
            --ai-think-accent: #a78bfa;
            --ai-think-glow: rgba(167, 139, 250, 0.22);
            position: relative !important;
            border-radius: 10px !important;
            transition: box-shadow 0.4s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }

        .ai-think-field .mdc-text-field--outlined {
            transition: background-color 0.25s ease !important;
        }

        .ai-think-field .mdc-notched-outline__leading,
        .ai-think-field .mdc-notched-outline__notch,
        .ai-think-field .mdc-notched-outline__trailing {
            transition: border-color 0.28s ease !important;
        }

        .ai-think-field.is-open .mdc-notched-outline__leading,
        .ai-think-field.is-open .mdc-notched-outline__notch,
        .ai-think-field.is-open .mdc-notched-outline__trailing,
        .ai-think-field:hover .mdc-notched-outline__leading,
        .ai-think-field:hover .mdc-notched-outline__notch,
        .ai-think-field:hover .mdc-notched-outline__trailing {
            border-color: var(--ai-think-accent) !important;
        }

        .ai-think-field.is-open {
            box-shadow: 0 0 0 2px var(--ai-think-glow), 0 8px 20px -6px rgba(0, 0, 0, 0.5) !important;
        }

        .ai-think-field.ai-think-just-changed {
            box-shadow: 0 0 0 2px var(--ai-think-glow), 0 0 18px var(--ai-think-glow) !important;
        }

        .ai-think-field .mat-mdc-select-arrow-wrapper {
            transition: color 0.25s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }

        .ai-think-field.is-open .mat-mdc-select-arrow-wrapper {
            color: var(--ai-think-accent) !important;
        }

        .ai-think-val-host {
            font-size: 0 !important;
            line-height: 0 !important;
            display: flex !important;
            align-items: center !important;
            min-width: 0 !important;
        }

        .ai-think-val-host > :not(.ai-think-trigger-ui) {
            display: none !important;
        }

        .ai-think-trigger-ui {
            display: inline-flex !important;
            align-items: center !important;
            gap: 9px !important;
            min-width: 0 !important;
            width: 100% !important;
            font-size: var(--ai-think-fs, 14px) !important;
            line-height: 1.3 !important;
        }

        /* 4-полосный индикатор интенсивности (общий для триггера и списка) */
        .ai-think-bars {
            display: inline-flex !important;
            align-items: flex-end !important;
            gap: 3px !important;
            height: 14px !important;
            flex-shrink: 0 !important;
        }

        .ai-think-bar {
            width: 3px !important;
            flex-shrink: 0 !important;
            border-radius: 99px !important;
            background: rgba(255, 255, 255, 0.14) !important;
            transform-origin: bottom center !important;
            transition:
                height 0.34s cubic-bezier(0.34, 1.56, 0.64, 1),
                background 0.28s ease,
                box-shadow 0.32s ease,
                opacity 0.24s ease,
                transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }

        .ai-think-bar:nth-child(1) { height: 5px !important; transition-delay: 0ms !important; }
        .ai-think-bar:nth-child(2) { height: 8px !important; transition-delay: 35ms !important; }
        .ai-think-bar:nth-child(3) { height: 11px !important; transition-delay: 70ms !important; }
        .ai-think-bar:nth-child(4) { height: 14px !important; transition-delay: 105ms !important; }

        .ai-think-bars[data-tier="minimal"] .ai-think-bar:nth-child(1) { height: 4px !important; }

        .ai-think-bars[data-tier="minimal"] .ai-think-bar.is-lit {
            background: #94a3b8 !important;
        }

        .ai-think-bars[data-tier="low"] .ai-think-bar.is-lit {
            background: #34d399 !important;
            box-shadow: 0 0 4px rgba(52, 211, 153, 0.32) !important;
        }

        .ai-think-bars[data-tier="medium"] .ai-think-bar.is-lit {
            background: #60a5fa !important;
            box-shadow: 0 0 4px rgba(96, 165, 250, 0.32) !important;
        }

        .ai-think-bars[data-tier="high"] .ai-think-bar.is-lit {
            background: #a78bfa !important;
            box-shadow: 0 0 4px rgba(167, 139, 250, 0.36) !important;
        }

        .ai-think-bars[data-tier="xhigh"] .ai-think-bar.is-lit {
            background: linear-gradient(180deg, #f472b6 0%, #a78bfa 100%) !important;
            box-shadow: 0 0 4px rgba(232, 121, 249, 0.38) !important;
        }

        @keyframes ai-xhigh-pulse {
            0%, 100% { opacity: 0.84; }
            50%      { opacity: 1; }
        }

        .ai-think-bars[data-tier="xhigh"] .ai-think-bar:nth-child(4).is-lit {
            animation: ai-xhigh-pulse 2.2s ease-in-out infinite !important;
        }

        .ai-think-bars.is-bumping .ai-think-bar.is-lit {
            transform: scaleY(1.14) !important;
        }

        .ai-think-label {
            display: block !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            font-weight: 500 !important;
            color: #e8eaed !important;
            transition:
                opacity 0.18s ease,
                transform 0.26s cubic-bezier(0.22, 1, 0.36, 1),
                filter 0.18s ease !important;
        }

        .ai-think-label.is-swapping-out {
            opacity: 0 !important;
            transform: translateY(-5px) !important;
        }

        .ai-think-label.is-swapping-in {
            opacity: 0 !important;
            transform: translateY(6px) !important;
            transition: none !important;
        }

        /* Выпадающая панель Thinking level */
        @keyframes ai-think-panel-in {
            from {
                opacity: 0;
                transform: translate3d(0, -8px, 0) scale(0.96);
            }
            to {
                opacity: 1;
                transform: translate3d(0, 0, 0) scale(1);
            }
        }

        @keyframes ai-think-panel-out {
            from {
                opacity: 1;
                transform: translate3d(0, 0, 0) scale(1);
            }
            to {
                opacity: 0;
                transform: translate3d(0, -6px, 0) scale(0.965);
            }
        }

        @keyframes ai-think-panel-out-up {
            from {
                opacity: 1;
                transform: translate3d(0, 0, 0) scale(1);
            }
            to {
                opacity: 0;
                transform: translate3d(0, 6px, 0) scale(0.965);
            }
        }

        @keyframes ai-think-opt-in {
            from {
                opacity: 0;
                transform: translate3d(-6px, 4px, 0);
            }
            to {
                opacity: 1;
                transform: translate3d(0, 0, 0);
            }
        }

        .mat-mdc-select-panel.ai-think-panel {
            position: relative !important;
            box-sizing: border-box !important;
            padding: 6px !important;
            border-radius: 12px !important;
            background: var(--mat-select-panel-background-color, var(--mat-sys-surface-container-high, #252629)) !important;
            border: 1px solid rgba(255, 255, 255, 0.09) !important;
            box-shadow:
                0 10px 28px -4px rgba(0, 0, 0, 0.6),
                0 3px 10px rgba(0, 0, 0, 0.35) !important;
            overflow-x: hidden !important;
            transform-origin: top center !important;
            animation: ai-think-panel-in 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        .mat-mdc-select-panel.ai-think-panel.ai-think-panel-ghost {
            animation: ai-think-panel-out 0.16s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
            pointer-events: none !important;
        }

        .mat-mdc-select-panel.ai-think-panel.ai-think-panel-ghost[data-dir="up"] {
            transform-origin: bottom center !important;
            animation-name: ai-think-panel-out-up !important;
        }

        .ai-think-panel-ghost .mat-mdc-option.ai-think-opt {
            opacity: 1 !important;
            animation: none !important;
            transform: none !important;
        }

        .ai-think-panel-ghost .ai-think-opt-check path {
            stroke-dashoffset: 0 !important;
            animation: none !important;
        }

        .ai-think-panel-ghost .ai-think-hover-pill {
            transition: none !important;
        }

        .ai-think-hover-pill {
            position: absolute !important;
            left: 6px !important;
            right: 6px !important;
            top: 0 !important;
            height: 44px;
            border-radius: 10px !important;
            background: rgba(255, 255, 255, 0.06) !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
            pointer-events: none !important;
            z-index: 1 !important;
            opacity: 0;
            transition:
                transform 0.26s cubic-bezier(0.22, 1, 0.36, 1),
                height 0.22s ease,
                opacity 0.18s ease,
                background-color 0.24s ease,
                border-color 0.24s ease !important;
        }

        .ai-think-hover-pill.no-anim {
            transition: none !important;
        }

        .ai-think-hover-pill.is-active {
            opacity: 1 !important;
        }

        .ai-think-hover-pill[data-tier="minimal"] {
            background: rgba(148, 163, 184, 0.1) !important;
            border-color: rgba(148, 163, 184, 0.22) !important;
        }

        .ai-think-hover-pill[data-tier="low"] {
            background: rgba(52, 211, 153, 0.1) !important;
            border-color: rgba(52, 211, 153, 0.24) !important;
        }

        .ai-think-hover-pill[data-tier="medium"] {
            background: rgba(96, 165, 250, 0.11) !important;
            border-color: rgba(96, 165, 250, 0.26) !important;
        }

        .ai-think-hover-pill[data-tier="high"] {
            background: rgba(167, 139, 250, 0.12) !important;
            border-color: rgba(167, 139, 250, 0.28) !important;
        }

        .ai-think-hover-pill[data-tier="xhigh"] {
            background: linear-gradient(90deg, rgba(232, 121, 249, 0.13) 0%, rgba(167, 139, 250, 0.12) 100%) !important;
            border-color: rgba(232, 121, 249, 0.32) !important;
        }

        .mat-mdc-option.ai-think-opt {
            position: relative !important;
            z-index: 2 !important;
            min-height: 44px !important;
            padding: 6px 10px !important;
            margin: 2px 0 !important;
            border-radius: 10px !important;
            background: transparent !important;
            display: flex !important;
            align-items: center !important;
            gap: 11px !important;
            opacity: 0;
            animation: ai-think-opt-in 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
            animation-delay: calc(var(--opt-idx, 0) * 28ms) !important;
            transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }

        .mat-mdc-option.ai-think-opt:active {
            transform: scale(0.975) !important;
        }

        .mat-mdc-option.ai-think-opt .mat-mdc-option-pseudo-checkbox,
        .mat-mdc-option.ai-think-opt .mat-pseudo-checkbox,
        .mat-mdc-option.ai-think-opt::before {
            display: none !important;
        }

        .mat-mdc-option.ai-think-opt .mat-ripple {
            border-radius: 10px !important;
        }

        .ai-think-opt-meter {
            position: relative !important;
            z-index: 2 !important;
            flex-shrink: 0 !important;
        }

        .ai-think-opt-label {
            position: relative !important;
            z-index: 2 !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
            font-size: 13px !important;
            font-weight: 500 !important;
            line-height: 1.25 !important;
            color: #d6d9e0 !important;
            transition: color 0.18s ease !important;
        }

        .mat-mdc-option.ai-think-opt[aria-selected="true"] .ai-think-opt-label,
        .mat-mdc-option.ai-think-opt:hover .ai-think-opt-label {
            color: #ffffff !important;
        }

        .ai-think-opt-label::after {
            content: attr(data-desc);
            display: block;
            font-size: 10.8px;
            font-weight: 400;
            line-height: 1.3;
            color: #8b92a1;
            margin-top: 1px;
            transition: color 0.18s ease;
        }

        .mat-mdc-option.ai-think-opt[aria-selected="true"] .ai-think-opt-label::after,
        .mat-mdc-option.ai-think-opt:hover .ai-think-opt-label::after {
            color: #b4bccb;
        }

        .ai-think-opt-check {
            position: relative !important;
            z-index: 2 !important;
            width: 16px !important;
            height: 16px !important;
            flex-shrink: 0 !important;
            opacity: 0 !important;
            transform: scale(0.6) !important;
            color: #a78bfa !important;
            transition: opacity 0.2s ease, transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.2s ease !important;
        }

        .ai-think-opt[data-tier="minimal"] .ai-think-opt-check { color: #94a3b8 !important; }
        .ai-think-opt[data-tier="low"] .ai-think-opt-check     { color: #34d399 !important; }
        .ai-think-opt[data-tier="medium"] .ai-think-opt-check  { color: #60a5fa !important; }
        .ai-think-opt[data-tier="high"] .ai-think-opt-check    { color: #a78bfa !important; }
        .ai-think-opt[data-tier="xhigh"] .ai-think-opt-check   { color: #e879f9 !important; }

        .mat-mdc-option.ai-think-opt[aria-selected="true"] .ai-think-opt-check {
            opacity: 1 !important;
            transform: scale(1) !important;
        }

        @keyframes ai-think-check-draw {
            to { stroke-dashoffset: 0; }
        }

        .ai-think-opt-check path {
            stroke-dasharray: 24;
            stroke-dashoffset: 24;
        }

        .mat-mdc-option.ai-think-opt[aria-selected="true"] .ai-think-opt-check path {
            animation: ai-think-check-draw 0.3s 0.04s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        /* КНОПКА ЧИСТОГО КОПИРОВАНИЯ BLOCKQUOTE (> ...) */
        ms-chat-turn blockquote.ai-has-bq-copy,
        ms-cmark-node blockquote.ai-has-bq-copy {
            position: relative !important;
            padding-right: 46px !important;
            min-height: 44px !important;
        }

        ms-chat-turn blockquote.ai-has-bq-copy > :nth-last-child(2):has(+ .ai-bq-copy-btn),
        ms-cmark-node blockquote.ai-has-bq-copy > :nth-last-child(2):has(+ .ai-bq-copy-btn) {
            margin-bottom: 0 !important;
        }

        .ai-bq-copy-btn {
            position: absolute !important;
            top: 8px !important;
            right: 8px !important;
            z-index: 3 !important;
            width: 28px !important;
            height: 28px !important;
            padding: 0 !important;
            margin: 0 !important;
            border-radius: 8px !important;
            border: 1px solid rgba(148, 163, 184, 0.24) !important;
            background: rgba(148, 163, 184, 0.08) !important;
            color: inherit !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            opacity: 0.48 !important;
            outline: none !important;
            user-select: none !important;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.16) !important;
            transition:
                opacity 0.2s ease,
                transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
                background-color 0.2s ease,
                border-color 0.2s ease,
                color 0.2s ease,
                box-shadow 0.22s ease !important;
        }

        blockquote.ai-has-bq-copy:hover > .ai-bq-copy-btn,
        blockquote.ai-has-bq-copy:focus-within > .ai-bq-copy-btn {
            opacity: 0.88 !important;
            border-color: rgba(148, 163, 184, 0.36) !important;
        }

        .ai-bq-copy-btn:hover,
        .ai-bq-copy-btn:focus-visible {
            opacity: 1 !important;
            background: rgba(138, 180, 248, 0.16) !important;
            border-color: rgba(138, 180, 248, 0.46) !important;
            color: #9ec1fa !important;
            transform: translateY(-1px) scale(1.04) !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28) !important;
        }

        .ai-bq-copy-btn:active {
            transform: scale(0.9) !important;
        }

        .ai-bq-copy-btn.is-copied {
            opacity: 1 !important;
            background: rgba(74, 222, 128, 0.16) !important;
            border-color: rgba(74, 222, 128, 0.48) !important;
            color: #4ade80 !important;
            box-shadow: 0 0 12px rgba(74, 222, 128, 0.26) !important;
            animation: ai-bq-pop 0.36s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }

        @keyframes ai-bq-pop {
            0%   { transform: scale(0.84); }
            55%  { transform: scale(1.08); }
            100% { transform: scale(1); }
        }

        .ai-bq-ico {
            position: absolute !important;
            width: 14px !important;
            height: 14px !important;
            pointer-events: none !important;
            transition:
                opacity 0.18s ease,
                transform 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }

        .ai-bq-ico-copy {
            opacity: 1 !important;
            transform: scale(1) rotate(0deg) !important;
        }

        .ai-bq-copy-btn.is-copied .ai-bq-ico-copy {
            opacity: 0 !important;
            transform: scale(0.55) rotate(-12deg) !important;
        }

        .ai-bq-ico-check {
            opacity: 0 !important;
            transform: scale(0.55) !important;
        }

        .ai-bq-copy-btn.is-copied .ai-bq-ico-check {
            opacity: 1 !important;
            transform: scale(1) !important;
        }

        .ai-bq-check-path {
            stroke-dasharray: 24;
            stroke-dashoffset: 24;
        }

        .ai-bq-copy-btn.is-copied .ai-bq-check-path {
            animation: ai-bq-draw 0.3s 0.05s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }

        @keyframes ai-bq-draw {
            to { stroke-dashoffset: 0; }
        }

        /* Мини-подсказка слева от кнопки без засорения DOM текстом */
        .ai-bq-copy-btn::after {
            content: attr(data-tip);
            position: absolute;
            right: calc(100% + 7px);
            top: 50%;
            transform: translate3d(5px, -50%, 0) scale(0.94);
            opacity: 0;
            pointer-events: none;
            white-space: nowrap;
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            font-size: 11px;
            font-weight: 500;
            line-height: 1;
            padding: 5px 8px;
            border-radius: 7px;
            color: #e8eaed;
            background: rgba(28, 30, 36, 0.96);
            border: 1px solid rgba(255, 255, 255, 0.12);
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
            transition:
                opacity 0.16s ease,
                transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                color 0.16s ease,
                border-color 0.16s ease !important;
        }

        .ai-bq-copy-btn:hover::after,
        .ai-bq-copy-btn:focus-visible::after {
            opacity: 1;
            transform: translate3d(0, -50%, 0) scale(1);
        }

        .ai-bq-copy-btn.is-copied::after {
            color: #86efac;
            border-color: rgba(74, 222, 128, 0.32);
        }

        /* Опциональная заморозка старых ходов без удаления из DOM */
        ms-chat-turn.ai-turn-frozen {
            display: none !important;
        }

        #ai-frozen-banner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin: 8px auto 16px;
            padding: 8px 14px;
            max-width: 760px;
            background: #23252a;
            border: 1px solid #3c4043;
            border-radius: 10px;
            color: #dcdcdc;
            font-size: 13px;
            font-family: system-ui, -apple-system, sans-serif;
        }

        #ai-frozen-banner .ai-frozen-actions {
            display: flex;
            gap: 8px;
        }

        #ai-frozen-banner button {
            background: #2b2d31;
            color: #8ab4f8;
            border: 1px solid #3c4043;
            border-radius: 6px;
            padding: 4px 10px;
            font-size: 12px;
            cursor: pointer;
        }

        #ai-frozen-banner button:hover {
            background: #35383e;
        }

        /* TOKEN COUNT FIX (всегда активен при наличии данных) */
        body.ai-probing-tokens .cdk-overlay-popover:has(xap-inline-dialog-container[aria-label="Token count tooltip"]),
        body.ai-probing-tokens .cdk-overlay-pane:has(.token-count-tooltip),
        body.ai-probing-tokens xap-inline-dialog-container[aria-label="Token count tooltip"] {
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
            transition: none !important;
            animation: none !important;
        }

        ms-token-count.ai-has-token-fix .v3-token-count-value {
            font-size: 0 !important;
            line-height: 0 !important;
            display: inline-flex !important;
            align-items: center !important;
            white-space: nowrap !important;
        }

        ms-token-count.ai-has-token-fix .v3-token-count-value > :not(#ai-fixed-token-badge) {
            display: none !important;
        }

        ms-token-count.ai-has-token-fix #ai-fixed-token-badge {
            display: inline-flex !important;
            align-items: baseline !important;
            gap: 4px !important;
            margin-right: 0 !important;
            font-size: var(--ai-tok-fs, 12.5px) !important;
            line-height: 1.35 !important;
            font-variant-numeric: tabular-nums !important;
            color: inherit !important;
        }

        #ai-fixed-token-badge .ai-tok-main {
            font-weight: 500;
            color: #e3e3e3;
        }

        #ai-fixed-token-badge .ai-tok-dim:empty {
            display: none !important;
        }

        #ai-fixed-token-badge .ai-tok-unit {
            opacity: 0.72;
        }

        /* Премиум-пилюля черновика (Dynamic Island + Drum Roller) */
        #ai-fixed-token-badge .ai-tok-draft {
            display: inline-grid;
            grid-template-columns: 0fr;
            align-items: center;
            vertical-align: middle;
            margin: 0;
            opacity: 0;
            filter: blur(4px);
            transform: translateY(3px) scale(0.86);
            transition:
                grid-template-columns 0.34s cubic-bezier(0.22, 1, 0.36, 1),
                opacity 0.24s ease,
                filter 0.26s ease,
                transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
                margin 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        #ai-fixed-token-badge .ai-tok-draft:not(.is-visible) {
            margin: 0 -2px !important;
        }

        #ai-fixed-token-badge .ai-tok-draft.is-visible {
            grid-template-columns: 1fr;
            margin: 0 4px 0 2px;
            opacity: 1;
            filter: blur(0);
            transform: translateY(0) scale(1);
        }

        #ai-fixed-token-badge .ai-tok-draft-inner {
            min-width: 0;
            overflow: hidden;
            display: inline-flex;
            align-items: center;
            height: 20px;
            padding: 0 7px;
            border-radius: 999px;
            background: rgba(138, 180, 248, 0.12);
            border: 1px solid rgba(138, 180, 248, 0.26);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
            color: #9ec1fa;
            font-size: 11.5px;
            font-weight: 500;
            line-height: 20px;
            white-space: nowrap;
            font-variant-numeric: tabular-nums;
            transition:
                background-color 0.3s ease,
                border-color 0.3s ease,
                box-shadow 0.3s ease;
        }

        #ai-fixed-token-badge .ai-tok-draft.is-pulsing .ai-tok-draft-inner {
            background: rgba(138, 180, 248, 0.22);
            border-color: rgba(138, 180, 248, 0.58);
            box-shadow:
                inset 0 1px 0 rgba(255, 255, 255, 0.14),
                0 0 12px rgba(138, 180, 248, 0.28);
        }

        .ai-roller-prefix {
            opacity: 0.72;
            margin-right: 1px;
        }

        .ai-roller-num {
            display: inline-flex;
            align-items: center;
            height: 1.35em;
        }

        .ai-roller-digit,
        .ai-roller-sep {
            display: inline-flex;
            justify-content: center;
            height: 1.35em;
            line-height: 1.35em;
            overflow: hidden;
            transition:
                width 0.26s cubic-bezier(0.22, 1, 0.36, 1),
                opacity 0.2s ease,
                transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ai-roller-digit {
            width: 0.62em;
        }

        .ai-roller-sep {
            width: 0.32em;
        }

        .ai-roller-digit.is-slot-hidden,
        .ai-roller-sep.is-slot-hidden {
            width: 0 !important;
            opacity: 0 !important;
            transform: translateY(5px) scale(0.75);
        }

        .ai-roller-strip {
            display: flex;
            flex-direction: column;
            will-change: transform;
            transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .ai-roller-strip > span {
            height: 1.35em;
            line-height: 1.35em;
            text-align: center;
            user-select: none;
        }

        #ai-fixed-token-badge .ai-tok-dim {
            opacity: 0.65;
            font-size: 0.94em;
        }

        /* Мягкое скрытие дублирующих нативных плашек "Copied" */
        .ai-native-toast-hidden {
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
            transform: scale(0.95) !important;
        }

        /* Тактильная анимация самих кнопок копирования */
        .ai-copy-animatable {
            transition: transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }

        .ai-copy-animatable mat-icon,
        .ai-copy-animatable span,
        .ai-copy-animatable svg {
            transition: color 0.16s ease, filter 0.16s ease, transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }

        .ai-copy-animatable.ai-copy-success {
            transform: scale(0.84) !important;
        }

        .ai-copy-animatable.ai-copy-success mat-icon,
        .ai-copy-animatable.ai-copy-success span,
        .ai-copy-animatable.ai-copy-success svg {
            color: #4ade80 !important;
            filter: drop-shadow(0 0 6px rgba(74, 222, 128, 0.7)) !important;
            transform: scale(1.14) !important;
        }

        /* СТЕК ПЛАШЕК COPY FEEDBACK (Sonner / Linear Style) */
        #ai-toast-stack {
            position: fixed;
            z-index: 999998;
            width: 296px;
            height: 48px;
            pointer-events: none;
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            contain: layout style;
        }

        #ai-toast-stack[data-pos="bottom-right"] {
            right: 24px;
            bottom: 24px;
        }

        #ai-toast-stack[data-pos="bottom-center"] {
            left: 50%;
            bottom: 22px;
            transform: translateX(-50%);
        }

        #ai-toast-stack[data-pos="top-center"] {
            left: 50%;
            top: 16px;
            transform: translateX(-50%);
        }

        .ai-toast-item {
            position: absolute;
            left: 0;
            width: 100%;
            height: 46px;
            padding: 0 13px;
            box-sizing: border-box;
            border-radius: 12px;
            background: linear-gradient(180deg, rgba(35, 37, 44, 0.97) 0%, rgba(23, 24, 29, 0.98) 100%);
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow:
                inset 0 1px 0 rgba(255, 255, 255, 0.09),
                0 12px 30px -6px rgba(0, 0, 0, 0.72),
                0 4px 12px rgba(0, 0, 0, 0.45);
            display: flex;
            align-items: center;
            gap: 10px;
            cursor: pointer;
            pointer-events: auto;
            overflow: hidden;
            user-select: none;
            will-change: transform, opacity;
            transition:
                transform 0.38s cubic-bezier(0.22, 1, 0.36, 1),
                opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1),
                border-color 0.2s ease;
            --i: 0;
        }

        #ai-toast-stack[data-pos="bottom-right"] .ai-toast-item,
        #ai-toast-stack[data-pos="bottom-center"] .ai-toast-item {
            bottom: 0;
            transform-origin: center bottom;
            transform: translate3d(0, calc(var(--i) * -10px), 0) scale(calc(1 - var(--i) * 0.055));
            opacity: calc(1 - var(--i) * 0.22);
            z-index: calc(40 - var(--i));
        }

        #ai-toast-stack[data-pos="top-center"] .ai-toast-item {
            top: 0;
            transform-origin: center top;
            transform: translate3d(0, calc(var(--i) * 10px), 0) scale(calc(1 - var(--i) * 0.055));
            opacity: calc(1 - var(--i) * 0.22);
            z-index: calc(40 - var(--i));
        }

        .ai-toast-item[data-overflow="1"] {
            opacity: 0 !important;
            pointer-events: none !important;
        }

        #ai-toast-stack:hover .ai-toast-item {
            opacity: 1 !important;
            border-color: rgba(74, 222, 128, 0.28);
        }

        #ai-toast-stack[data-pos="bottom-right"]:hover .ai-toast-item,
        #ai-toast-stack[data-pos="bottom-center"]:hover .ai-toast-item {
            transform: translate3d(0, calc(var(--i) * -54px), 0) scale(1);
        }

        #ai-toast-stack[data-pos="top-center"]:hover .ai-toast-item {
            transform: translate3d(0, calc(var(--i) * 54px), 0) scale(1);
        }

        #ai-toast-stack:hover .ai-toast-item::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            height: 14px;
            bottom: -12px;
        }
        #ai-toast-stack[data-pos="bottom-right"]:hover .ai-toast-item::after,
        #ai-toast-stack[data-pos="bottom-center"]:hover .ai-toast-item::after {
            top: -12px;
            bottom: auto;
        }

        #ai-toast-stack[data-pos="bottom-right"] .ai-toast-item.ai-toast-entering,
        #ai-toast-stack[data-pos="bottom-center"] .ai-toast-item.ai-toast-entering {
            opacity: 0 !important;
            transform: translate3d(0, 20px, 0) scale(0.92) !important;
        }

        #ai-toast-stack[data-pos="top-center"] .ai-toast-item.ai-toast-entering {
            opacity: 0 !important;
            transform: translate3d(0, -20px, 0) scale(0.92) !important;
        }

        .ai-toast-item.ai-toast-leaving {
            opacity: 0 !important;
            pointer-events: none !important;
            transform: translate3d(0, 8px, 0) scale(0.92) !important;
        }

        .ai-toast-icon {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: rgba(74, 222, 128, 0.14);
            border: 1px solid rgba(74, 222, 128, 0.35);
            color: #4ade80;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            box-shadow: 0 0 12px rgba(74, 222, 128, 0.22);
        }

        .ai-toast-check-path {
            stroke-dasharray: 26;
            stroke-dashoffset: 26;
            animation: ai-toast-draw-check 0.34s 0.06s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes ai-toast-draw-check {
            to { stroke-dashoffset: 0; }
        }

        .ai-toast-title {
            color: #f3f4f6;
            font-size: 13px;
            font-weight: 500;
            letter-spacing: -0.01em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            flex: 1;
        }

        .ai-toast-badge {
            font-size: 11px;
            font-weight: 500;
            color: #86efac;
            background: rgba(74, 222, 128, 0.11);
            border: 1px solid rgba(74, 222, 128, 0.22);
            padding: 2px 8px;
            border-radius: 999px;
            white-space: nowrap;
            max-width: 115px;
            overflow: hidden;
            text-overflow: ellipsis;
            flex-shrink: 0;
        }

        .ai-toast-progress {
            position: absolute;
            left: 0;
            bottom: 0;
            width: 100%;
            height: 2px;
            background: linear-gradient(90deg, rgba(74, 222, 128, 0.15), #4ade80);
            transform-origin: left center;
            animation: ai-toast-shrink var(--dur, 2600ms) linear forwards;
        }

        #ai-toast-stack:hover .ai-toast-progress {
            animation-play-state: paused !important;
        }

        @keyframes ai-toast-shrink {
            from { transform: scaleX(1); }
            to   { transform: scaleX(0); }
        }
    `;

    function injectStyles() {
        const existing = document.getElementById('ai-studio-opt-styles');
        if (existing) {
            if (document.head && existing.parentNode !== document.head) {
                document.head.appendChild(existing);
            }
            return;
        }
        const target = document.head || document.documentElement;
        if (!target) {
            requestAnimationFrame(injectStyles);
            return;
        }
        const style = document.createElement('style');
        style.id = 'ai-studio-opt-styles';
        style.textContent = CSS_RULES;
        target.appendChild(style);
    }

    injectStyles();

    /* ---------------- 2. АНТИ-SCROLL-FIGHTING И HOVER-ЗАЩИТА ---------------- */
    let isUserScrolling = false;
    let userScrollBlockTimer = null;
    let hoverDisableTimer = null;

    function markUserScrollActivity(e) {
        if (CFG.PREVENT_SCROLL_FIGHTING) {
            isUserScrolling = true;
            clearTimeout(userScrollBlockTimer);
            userScrollBlockTimer = setTimeout(() => { isUserScrolling = false; }, 800);
        }

        if (CFG.DISABLE_HOVER_ON_SCROLL && document.body) {
            if (e && e.target && e.target.nodeType === 1) {
                if (e.target.closest('ms-code-block pre, textarea, #ai-file-reader-modal, #ai-toast-stack')) return;
            }
            if (e && typeof e.buttons === 'number' && e.buttons !== 0) return;
            const sel = window.getSelection();
            if (sel && !sel.isCollapsed) return;

            if (!document.body.classList.contains('ai-is-scrolling')) {
                document.body.classList.add('ai-is-scrolling');
            }
            clearTimeout(hoverDisableTimer);
            hoverDisableTimer = setTimeout(() => {
                if (document.body) document.body.classList.remove('ai-is-scrolling');
            }, 130);
        }
    }

    if (CFG.PREVENT_SCROLL_FIGHTING) {
        const origScrollIntoView = Element.prototype.scrollIntoView;
        Element.prototype.scrollIntoView = function (...args) {
            if (isUserScrolling) {
                const chatRoot = document.querySelector('ms-autoscroll-container, ms-chat-session');
                if (chatRoot && chatRoot.contains(this)) {
                    return;
                }
            }
            return origScrollIntoView.apply(this, args);
        };
    }

    document.addEventListener('wheel', markUserScrollActivity, { passive: true, capture: true });
    document.addEventListener('touchmove', markUserScrollActivity, { passive: true, capture: true });
    document.addEventListener('keydown', (e) => {
        if (!CFG.PREVENT_SCROLL_FIGHTING) return;
        const active = document.activeElement;
        const inInput = active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT' || active.isContentEditable);
        if (inInput && !e.ctrlKey) return;
        if (e.key === 'PageUp' || e.key === 'PageDown' || e.key === 'Home' || e.key === 'End' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            isUserScrolling = true;
            clearTimeout(userScrollBlockTimer);
            userScrollBlockTimer = setTimeout(() => { isUserScrolling = false; }, 800);
        }
    }, { passive: true, capture: true });

    /* ---------------- 3. TOKEN COUNT FIX + ЖИВАЯ ОЦЕНКА ЧЕРНОВИКА ---------------- */
    let tokenProbeState = {
        probing: false,
        lastProbeAt: 0,
        scheduledTimer: null,
        safetyTimer: null,
        retries: 0,
        lastData: null,
        draftTokens: 0
    };

    function formatLimit(rawLimit) {
        if (!rawLimit) return '';
        const clean = rawLimit.replace(/[^\d]/g, '');
        if (!clean) return rawLimit;
        return Number(clean).toLocaleString('en-US');
    }

    function formatCompactK(rawNum) {
        const num = Number(String(rawNum).replace(/[^\d]/g, ''));
        if (!Number.isFinite(num) || num <= 0) return rawNum;
        if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
        return String(num);
    }

    function estimateGeminiTokens(text) {
        if (!text) return 0;
        const len = text.length;
        const sampleLen = Math.min(len, 5000);
        let weight = 0;

        for (let i = 0; i < sampleLen; i++) {
            weight += text.charCodeAt(i) <= 127 ? 0.27 : 0.55;
        }

        if (len > sampleLen) {
            weight = (weight / sampleLen) * len;
        }
        return Math.ceil(weight);
    }

    let draftSyncTimer = null;
    function syncDraftTokens() {
        if (!CFG.FIX_TOKEN_COUNT || !CFG.ESTIMATE_DRAFT_TOKENS) return;
        const ta = document.querySelector('textarea[aria-label="Type something"], ms-prompt-box textarea');
        const nextDraft = ta && ta.value ? estimateGeminiTokens(ta.value) : 0;
        if (nextDraft !== tokenProbeState.draftTokens) {
            tokenProbeState.draftTokens = nextDraft;
            renderTokenFixBadge();
        }
    }

    document.addEventListener('input', (e) => {
        if (!CFG.FIX_TOKEN_COUNT || !CFG.ESTIMATE_DRAFT_TOKENS) return;
        const t = e.target;
        if (!t || t.tagName !== 'TEXTAREA') return;
        if (!t.matches('textarea[aria-label="Type something"], ms-prompt-box textarea')) return;

        clearTimeout(draftSyncTimer);
        draftSyncTimer = setTimeout(syncDraftTokens, 75);
    }, true);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.tagName === 'TEXTAREA') {
            setTimeout(syncDraftTokens, 120);
        }
    }, true);

    let badgeRefs = null;
    let mainAnimRaf = null;
    let shownMainNum = null;
    let shownDraftNum = 0;
    let draftPulseTimer = null;

    function createRollerSlot(isSep, char) {
        const el = document.createElement('span');
        el.className = (isSep ? 'ai-roller-sep' : 'ai-roller-digit') + ' is-slot-hidden';

        if (isSep) {
            el.textContent = char;
        } else {
            const strip = document.createElement('span');
            strip.className = 'ai-roller-strip';
            for (let d = 0; d <= 9; d++) {
                const cell = document.createElement('span');
                cell.textContent = String(d);
                strip.appendChild(cell);
            }
            el._strip = strip;
            el.appendChild(strip);
        }
        return el;
    }

    function updateDraftRoller(numVal) {
        if (!badgeRefs || !badgeRefs.rollerNum) return;
        const container = badgeRefs.rollerNum;
        const slotMap = badgeRefs.slotMap;
        const str = numVal.toLocaleString('en-US');

        for (let k = 0; k < str.length; k++) {
            const ch = str[str.length - 1 - k];
            const isSep = ch === ',';
            let slot = slotMap.get(k);

            if (!slot) {
                slot = createRollerSlot(isSep, ch);
                slotMap.set(k, slot);
                container.prepend(slot);
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        slot.classList.remove('is-slot-hidden');
                        if (!isSep && slot._strip) {
                            slot._strip.style.transform = `translate3d(0, calc(${Number(ch)} * -1.35em), 0)`;
                        }
                    });
                });
            } else {
                if (slot._removeTimer) {
                    clearTimeout(slot._removeTimer);
                    slot._removeTimer = null;
                }
                slot.classList.remove('is-slot-hidden');
                if (!isSep && slot._strip) {
                    slot._strip.style.transform = `translate3d(0, calc(${Number(ch)} * -1.35em), 0)`;
                }
            }
        }

        for (const [k, slot] of slotMap.entries()) {
            if (k >= str.length && !slot._removeTimer) {
                slot.classList.add('is-slot-hidden');
                slot._removeTimer = setTimeout(() => {
                    if (slot.parentNode) slot.remove();
                    slotMap.delete(k);
                }, 260);
            }
        }
    }

    function animateNumberText(el, fromVal, toVal, formatter, rafSetter) {
        const start = performance.now();
        const duration = 260;
        const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const cur = Math.round(fromVal + (toVal - fromVal) * eased);
            el.textContent = formatter(cur);
            if (p < 1) {
                rafSetter(requestAnimationFrame(step));
            }
        };
        rafSetter(requestAnimationFrame(step));
    }

    function renderTokenFixBadge() {
        if (!CFG.FIX_TOKEN_COUNT || !tokenProbeState.lastData) return;
        const host = document.querySelector('ms-token-count');
        if (!host) return;

        const valEl = host.querySelector('.v3-token-count-value');
        if (!valEl) return;

        const d = tokenProbeState.lastData;
        const limitStr = d.limit ? formatLimit(d.limit) : '';
        let mainStr = '';
        let extraStr = '';

        if (CFG.TOKEN_DISPLAY_MODE === 'total' && (d.total || d.input)) {
            mainStr = d.total || d.input;
        } else if (CFG.TOKEN_DISPLAY_MODE === 'both' && (d.input || d.total)) {
            mainStr = d.input || d.total;
            if (d.total && d.input) extraStr = `(Σ ${formatCompactK(d.total)})`;
        } else {
            mainStr = d.input || d.total || '';
        }

        if (!mainStr) return;

        if (!host.classList.contains('ai-has-token-fix')) {
            try {
                const fs = getComputedStyle(valEl).fontSize;
                if (fs && parseFloat(fs) > 0) {
                    host.style.setProperty('--ai-tok-fs', fs);
                }
            } catch {}
        }

        let badge = host.querySelector('#ai-fixed-token-badge');
        if (!badge || !badgeRefs || badgeRefs.badge !== badge) {
            if (badge) badge.remove();
            badge = document.createElement('span');
            badge.id = 'ai-fixed-token-badge';

            const mainSpan = document.createElement('span');
            mainSpan.className = 'ai-tok-main';

            const draftSpan = document.createElement('span');
            draftSpan.className = 'ai-tok-draft';

            const draftInner = document.createElement('span');
            draftInner.className = 'ai-tok-draft-inner';

            const prefix = document.createElement('span');
            prefix.className = 'ai-roller-prefix';
            prefix.textContent = '+~';

            const rollerNum = document.createElement('span');
            rollerNum.className = 'ai-roller-num';

            draftInner.append(prefix, rollerNum);
            draftSpan.appendChild(draftInner);

            const dimSpan = document.createElement('span');
            dimSpan.className = 'ai-tok-dim';

            const extraSpan = document.createElement('span');
            extraSpan.className = 'ai-tok-dim';

            const unitSpan = document.createElement('span');
            unitSpan.className = 'ai-tok-unit';
            unitSpan.textContent = 'tokens';

            badge.append(mainSpan, draftSpan, dimSpan, extraSpan, unitSpan);
            valEl.prepend(badge);

            badgeRefs = {
                badge,
                mainSpan,
                draftSpan,
                rollerNum,
                slotMap: new Map(),
                dimSpan,
                extraSpan,
                unitSpan
            };
            shownMainNum = null;
            shownDraftNum = 0;
        }

        const targetMainNum = Number(mainStr.replace(/[^\d]/g, ''));
        if (Number.isFinite(targetMainNum) && targetMainNum > 0) {
            if (shownMainNum === null) {
                shownMainNum = targetMainNum;
                badgeRefs.mainSpan.textContent = mainStr;
            } else if (shownMainNum !== targetMainNum) {
                const fromM = shownMainNum;
                shownMainNum = targetMainNum;
                cancelAnimationFrame(mainAnimRaf);
                animateNumberText(
                    badgeRefs.mainSpan,
                    fromM,
                    targetMainNum,
                    (n) => n.toLocaleString('en-US'),
                    (id) => { mainAnimRaf = id; }
                );
            }
        } else {
            badgeRefs.mainSpan.textContent = mainStr;
        }

        const targetDraft = CFG.ESTIMATE_DRAFT_TOKENS ? tokenProbeState.draftTokens : 0;
        if (targetDraft > 0) {
            const wasHidden = !badgeRefs.draftSpan.classList.contains('is-visible');
            if (wasHidden) {
                updateDraftRoller(targetDraft);
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        if (tokenProbeState.draftTokens > 0 && badgeRefs) {
                            badgeRefs.draftSpan.classList.add('is-visible');
                        }
                    });
                });
            } else if (shownDraftNum !== targetDraft) {
                updateDraftRoller(targetDraft);
            }

            if (shownDraftNum !== targetDraft) {
                shownDraftNum = targetDraft;
                badgeRefs.draftSpan.classList.add('is-pulsing');
                clearTimeout(draftPulseTimer);
                draftPulseTimer = setTimeout(() => {
                    if (badgeRefs) badgeRefs.draftSpan.classList.remove('is-pulsing');
                }, 320);
            }
        } else {
            shownDraftNum = 0;
            badgeRefs.draftSpan.classList.remove('is-visible', 'is-pulsing');
        }

        badgeRefs.dimSpan.textContent = limitStr ? `/ ${limitStr}` : '';
        badgeRefs.extraSpan.textContent = extraStr;

        host.classList.add('ai-has-token-fix');
    }

    function finishSilentProbe() {
        if (!tokenProbeState.probing) return;
        tokenProbeState.probing = false;
        clearTimeout(tokenProbeState.safetyTimer);

        const trigger = document.querySelector('ms-token-count .v3-token-count-value');
        if (trigger) {
            const rect = trigger.getBoundingClientRect();
            const evtInit = {
                bubbles: true,
                cancelable: true,
                view: window,
                clientX: rect.left + rect.width / 2,
                clientY: rect.top + rect.height / 2
            };
            trigger.dispatchEvent(new PointerEvent('pointerleave', evtInit));
            trigger.dispatchEvent(new MouseEvent('mouseleave', evtInit));
            trigger.dispatchEvent(new PointerEvent('pointerout', evtInit));
            trigger.dispatchEvent(new MouseEvent('mouseout', evtInit));
        }

        const waitStarted = performance.now();
        const waitHide = () => {
            if (tokenProbeState.probing) return;
            const stillInDom = document.querySelector('.cdk-overlay-container xap-inline-dialog-container[aria-label="Token count tooltip"]');
            if (!stillInDom || performance.now() - waitStarted > 900) {
                setTimeout(() => {
                    if (!tokenProbeState.probing && document.body) {
                        document.body.classList.remove('ai-probing-tokens');
                    }
                }, 60);
            } else {
                requestAnimationFrame(waitHide);
            }
        };
        requestAnimationFrame(waitHide);
    }

    function parseTokenTooltip(tooltipEl) {
        if (!CFG.FIX_TOKEN_COUNT || !tooltipEl) return;
        const rows = tooltipEl.querySelectorAll('.tooltip-row');
        if (!rows.length) return;

        let usageText = '';
        let inputText = '';
        let totalText = '';

        for (let i = 0; i < rows.length; i++) {
            const spans = rows[i].querySelectorAll('span');
            if (spans.length < 2) continue;
            const label = (spans[0].textContent || '').trim().toLowerCase();
            const val = (spans[1].textContent || '').trim();
            if (label.includes('token usage')) usageText = val;
            else if (label.includes('input tokens')) inputText = val;
            else if (label.includes('total tokens')) totalText = val;
        }

        if (!usageText && !inputText && !totalText) return;

        const isBroken = usageText.includes('...') || !!document.querySelector('ms-token-count .loading-token-count-placeholder');
        const limitMatch = usageText.match(/\/\s*([\d,]+)/);
        const limit = limitMatch ? limitMatch[1] : '';

        if (inputText || totalText) {
            tokenProbeState.lastData = {
                isBroken,
                input: inputText,
                total: totalText,
                limit
            };
            tokenProbeState.retries = 0;
            syncDraftTokens();
            renderTokenFixBadge();
        }

        if (tokenProbeState.probing) {
            finishSilentProbe();
        }
    }

    function runSilentTokenProbe() {
        if (!CFG.FIX_TOKEN_COUNT || tokenProbeState.probing) return;
        const host = document.querySelector('ms-token-count');
        const trigger = host?.querySelector('.v3-token-count-value');
        if (!host || !trigger) return;

        const existingTooltip = document.querySelector('.cdk-overlay-container .token-count-tooltip');
        if (existingTooltip) {
            parseTokenTooltip(existingTooltip);
            return;
        }

        if (host.matches(':hover')) return;

        const now = performance.now();
        const elapsed = now - tokenProbeState.lastProbeAt;
        if (elapsed < 2200) {
            scheduleTokenProbe(2200 - elapsed + 60);
            return;
        }

        tokenProbeState.lastProbeAt = now;
        tokenProbeState.probing = true;

        if (document.body) document.body.classList.add('ai-probing-tokens');

        const rect = trigger.getBoundingClientRect();
        const evtInit = {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: rect.left + rect.width / 2,
            clientY: rect.top + rect.height / 2
        };

        trigger.dispatchEvent(new PointerEvent('pointerover', evtInit));
        trigger.dispatchEvent(new MouseEvent('mouseover', evtInit));
        trigger.dispatchEvent(new PointerEvent('pointerenter', evtInit));
        trigger.dispatchEvent(new MouseEvent('mouseenter', evtInit));

        clearTimeout(tokenProbeState.safetyTimer);
        tokenProbeState.safetyTimer = setTimeout(() => {
            finishSilentProbe();
            if ((!tokenProbeState.lastData || !tokenProbeState.lastData.input) && tokenProbeState.retries < 3) {
                tokenProbeState.retries++;
                scheduleTokenProbe(2400);
            }
        }, 1400);
    }

    function scheduleTokenProbe(delayMs = 800) {
        if (!CFG.FIX_TOKEN_COUNT) return;
        clearTimeout(tokenProbeState.scheduledTimer);
        tokenProbeState.scheduledTimer = setTimeout(runSilentTokenProbe, delayMs);
    }

    document.addEventListener('pointerenter', (e) => {
        if (e.isTrusted && e.target && e.target.closest && e.target.closest('ms-token-count')) {
            if (document.body) document.body.classList.remove('ai-probing-tokens');
            tokenProbeState.probing = false;
        }
    }, true);

    let observedTokenHost = null;
    let tokenHostObserver = null;
    let lastNativeTokenSig = '';

    function getNativeTokenSignature(host) {
        const valEl = host.querySelector('.v3-token-count-value');
        if (!valEl) return '';
        let out = '';
        for (let i = 0; i < valEl.childNodes.length; i++) {
            const n = valEl.childNodes[i];
            if (n.nodeType === 1 && n.id === 'ai-fixed-token-badge') continue;
            out += n.textContent || '';
        }
        if (valEl.querySelector('.loading-token-count-placeholder')) out += '|loading';
        return out.replace(/\s+/g, ' ').trim();
    }

    function ensureTokenHostObserver() {
        if (!CFG.FIX_TOKEN_COUNT) return;
        const host = document.querySelector('ms-token-count');
        if (!host) return;
        if (host === observedTokenHost && host.isConnected) return;

        if (tokenHostObserver) tokenHostObserver.disconnect();
        observedTokenHost = host;
        lastNativeTokenSig = getNativeTokenSignature(host);

        tokenHostObserver = new MutationObserver((muts) => {
            let hasExternalChange = false;
            for (let i = 0; i < muts.length; i++) {
                const t = muts[i].target;
                const el = t && t.nodeType === 1 ? t : t?.parentElement;
                if (el && el.closest('#ai-fixed-token-badge')) continue;
                hasExternalChange = true;
                break;
            }
            if (!hasExternalChange) return;

            renderTokenFixBadge();

            const sig = getNativeTokenSignature(host);
            const sigChanged = sig !== lastNativeTokenSig;
            lastNativeTokenSig = sig;

            if (!tokenProbeState.probing && (sigChanged || !tokenProbeState.lastData)) {
                if (tokenProbeState.draftTokens === 0 || !tokenProbeState.lastData) {
                    scheduleTokenProbe(sig.includes('loading') ? 900 : 450);
                }
            }
        });

        tokenHostObserver.observe(host, {
            childList: true,
            subtree: true,
            characterData: true
        });

        if (!tokenProbeState.lastData) {
            scheduleTokenProbe(500);
        }
    }

    /* ---------------- 3.5 ОТОБРАЖЕНИЕ НАЗВАНИЯ SYSTEM PROMPT В ПРАВОМ МЕНЮ ---------------- */
    const SYS_STORE_KEY = 'ai_opt_sys_prompts_v1';
    const DEFAULT_SYS_TITLE = 'System instructions';
    let sysState = {
        store: null,
        lastDisplayedTitle: DEFAULT_SYS_TITLE,
        lastActivePreset: false,
        pendingRevealAt: 0,
        resizeObs: null,
        observedWrap: null,
        drawerScanTimer: null,
        pulseTimer: null
    };

    function normalizeSysText(str) {
        return String(str || '')
            .replace(/[\u2026]+$/g, '')
            .replace(/\.{3}$/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function normalizeRawBody(str) {
        return String(str || '')
            .replace(/\r\n?/g, '\n')
            .trim()
            .slice(0, 1400);
    }

    function getChatStorageKey() {
        return location.pathname + location.search;
    }

    function loadSysStore() {
        if (sysState.store) return sysState.store;
        try {
            const raw = localStorage.getItem(SYS_STORE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    sysState.store = {
                        learned: Array.isArray(parsed.learned) ? parsed.learned : [],
                        byChat: parsed.byChat && typeof parsed.byChat === 'object' ? parsed.byChat : {}
                    };
                    return sysState.store;
                }
            }
        } catch {}
        sysState.store = { learned: [], byChat: {} };
        return sysState.store;
    }

    function saveSysStore() {
        if (!sysState.store) return;
        try {
            if (sysState.store.learned.length > 60) {
                sysState.store.learned = sysState.store.learned.slice(-60);
            }
            const chatKeys = Object.keys(sysState.store.byChat);
            if (chatKeys.length > 120) {
                for (let i = 0; i < chatKeys.length - 120; i++) {
                    delete sysState.store.byChat[chatKeys[i]];
                }
            }
            localStorage.setItem(SYS_STORE_KEY, JSON.stringify(sysState.store));
        } catch {}
    }

    function extractInstructionBodyFromObj(obj) {
        if (!obj || typeof obj !== 'object') return '';
        const directFields = ['text', 'instruction', 'instructions', 'content', 'prompt', 'body', 'value'];
        for (let i = 0; i < directFields.length; i++) {
            const v = obj[directFields[i]];
            if (typeof v === 'string' && v.trim()) return v;
            if (v && typeof v === 'object' && Array.isArray(v.parts) && typeof v.parts[0]?.text === 'string') {
                return v.parts.map(p => p.text || '').join('\n');
            }
        }
        if (obj.systemInstruction) {
            if (typeof obj.systemInstruction === 'string') return obj.systemInstruction;
            if (Array.isArray(obj.systemInstruction.parts)) {
                return obj.systemInstruction.parts.map(p => p.text || '').join('\n');
            }
        }
        if (Array.isArray(obj.parts) && typeof obj.parts[0]?.text === 'string') {
            return obj.parts.map(p => p.text || '').join('\n');
        }
        return '';
    }

    function collectPresetsFromValue(val, out, depth) {
        if (!val || depth > 3) return;
        if (Array.isArray(val)) {
            for (let i = 0; i < val.length; i++) {
                collectPresetsFromValue(val[i], out, depth + 1);
            }
            return;
        }
        if (typeof val !== 'object') return;

        const titleRaw = val.title ?? val.name ?? val.label;
        if (typeof titleRaw === 'string') {
            const t = titleRaw.trim();
            const body = extractInstructionBodyFromObj(val);
            if (t && t.length <= 180 && body) {
                const bodyNorm = normalizeSysText(body);
                if (bodyNorm.length >= 4) {
                    out.push({ title: t, bodyNorm, bodyRaw: normalizeRawBody(body) });
                }
            }
        }

        const keys = Object.keys(val);
        for (let i = 0; i < keys.length; i++) {
            const child = val[keys[i]];
            if (child && typeof child === 'object') {
                collectPresetsFromValue(child, out, depth + 1);
            }
        }
    }

    function getAllKnownPresets() {
        const map = new Map();
        const addItem = (title, bodyNorm, bodyRaw) => {
            if (!title || !bodyNorm) return;
            const key = `${title}\u0000${bodyNorm.slice(0, 80)}`;
            const prev = map.get(key);
            const bestRaw = (bodyRaw && (!prev || !prev.bodyRaw || bodyRaw.length >= prev.bodyRaw.length))
                ? bodyRaw
                : (prev?.bodyRaw || '');
            map.set(key, { title, bodyNorm, bodyRaw: bestRaw });
        };

        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (!k || k === SYS_STORE_KEY || k.startsWith('ai_opt_')) continue;
                const v = localStorage.getItem(k);
                if (!v || v.length < 18 || (v[0] !== '[' && v[0] !== '{')) continue;
                try {
                    const parsed = JSON.parse(v);
                    const found = [];
                    collectPresetsFromValue(parsed, found, 0);
                    for (let j = 0; j < found.length; j++) {
                        addItem(found[j].title, found[j].bodyNorm, found[j].bodyRaw);
                    }
                } catch {}
            }
        } catch {}

        const store = loadSysStore();
        for (let i = 0; i < store.learned.length; i++) {
            const it = store.learned[i];
            if (it && it.title && it.bodyNorm) addItem(it.title, it.bodyNorm, it.bodyRaw || '');
        }

        return Array.from(map.values());
    }

    function rememberPromptSelection(title, bodyText, opts = {}) {
        const rawCleanTitle = (title || '').trim();
        const validTitle = (rawCleanTitle && rawCleanTitle !== DEFAULT_SYS_TITLE && !/^\+\s*Create new/i.test(rawCleanTitle))
            ? rawCleanTitle
            : '';
        const bodyNorm = normalizeSysText(bodyText);
        const bodyRaw = normalizeRawBody(bodyText);
        const store = loadSysStore();
        const chatKey = getChatStorageKey();

        if (!bodyNorm) {
            if (opts.allowClear && store.byChat[chatKey]) {
                delete store.byChat[chatKey];
                saveSysStore();
            }
            return;
        }

        const prevRec = store.byChat[chatKey];
        const prevDisplayed = sysState.lastActivePreset ? sysState.lastDisplayedTitle : '';
        const prevTitle = prevRec?.title || prevDisplayed;

        store.byChat[chatKey] = {
            title: validTitle,
            prefix: bodyNorm.slice(0, 120),
            bodyNorm: bodyNorm.slice(0, 600),
            bodyRaw,
            updatedAt: Date.now()
        };

        if (validTitle) {
            const idx = store.learned.findIndex(x => x.title === validTitle);
            const entry = { title: validTitle, bodyNorm: bodyNorm.slice(0, 600), bodyRaw };
            if (idx >= 0) store.learned[idx] = entry;
            else store.learned.push(entry);

            if (validTitle !== prevTitle) {
                sysState.pendingRevealAt = performance.now();
            }
        }

        saveSysStore();
    }

    function readDrawerAndLearn(allowClear = false) {
        if (!CFG.SHOW_SYSTEM_PROMPT_TITLE) return;
        const drawerTextarea = document.querySelector(
            'textarea[placeholder*="Optional tone" i], ' +
            'textarea[aria-label*="System instructions" i], ' +
            'ms-system-instructions textarea, ' +
            'ms-system-instructions-panel textarea'
        );
        if (!drawerTextarea) return;

        if (!drawerTextarea._aiMountedAt) {
            drawerTextarea._aiMountedAt = performance.now();
        }

        const drawerRoot =
            drawerTextarea.closest('ms-system-instructions, ms-system-instructions-panel, section, aside') ||
            drawerTextarea.parentElement?.parentElement?.parentElement ||
            document.body;

        const titleInput = drawerRoot.querySelector(
            'input[placeholder*="Title" i], input[aria-label*="Title" i], input[type="text"], input:not([type])'
        );
        const selectEl = drawerRoot.querySelector('mat-select, [role="combobox"], button[aria-haspopup="listbox"]');

        const bodyText = drawerTextarea.value || '';
        let title = titleInput ? (titleInput.value || '').trim() : '';

        if (!title && selectEl) {
            const selTxt = (selectEl.textContent || '').replace(/\s+/g, ' ').trim();
            if (selTxt && !/create new instruction/i.test(selTxt)) {
                title = selTxt;
            }
        }

        if (!normalizeSysText(bodyText)) {
            const isReadyToClear = allowClear || (performance.now() - drawerTextarea._aiMountedAt > 250);
            rememberPromptSelection('', '', { allowClear: isReadyToClear });
        } else {
            rememberPromptSelection(title, bodyText);
        }
    }

    function resolveActivePromptInfo(previewText) {
        const normPreview = normalizeSysText(previewText);
        if (!normPreview || /^Optional tone and style instructions/i.test(normPreview)) {
            return { title: '', bodyRaw: '' };
        }

        const store = loadSysStore();
        const chatKey = getChatStorageKey();
        const chatRec = store.byChat[chatKey];

        if (chatRec) {
            const cmpLen = Math.min(normPreview.length, chatRec.bodyNorm ? chatRec.bodyNorm.length : 120, 120);
            if (cmpLen >= 8 && normPreview.slice(0, cmpLen) === (chatRec.bodyNorm || chatRec.prefix || '').slice(0, cmpLen)) {
                if (chatRec.title && chatRec.bodyRaw) {
                    return { title: chatRec.title, bodyRaw: chatRec.bodyRaw };
                }
                if (!chatRec.title && chatRec.bodyRaw) {
                    return { title: '', bodyRaw: chatRec.bodyRaw };
                }
            }
        }

        const presets = getAllKnownPresets();
        const exactMatches = [];
        const prefixMatches = [];
        const previewHead = normPreview.slice(0, 60);

        for (let i = 0; i < presets.length; i++) {
            const p = presets[i];
            if (p.bodyNorm === normPreview) {
                exactMatches.push(p);
            } else if (
                p.bodyNorm.startsWith(normPreview) ||
                normPreview.startsWith(p.bodyNorm) ||
                (previewHead.length >= 16 && p.bodyNorm.startsWith(previewHead))
            ) {
                prefixMatches.push(p);
            }
        }

        const picked =
            exactMatches.length ? exactMatches[exactMatches.length - 1] :
            prefixMatches.length ? prefixMatches[prefixMatches.length - 1] :
            null;

        if (chatRec && chatRec.title) {
            const cmpLen = Math.min(normPreview.length, chatRec.bodyNorm ? chatRec.bodyNorm.length : 120, 120);
            if (cmpLen >= 8 && normPreview.slice(0, cmpLen) === (chatRec.bodyNorm || chatRec.prefix || '').slice(0, cmpLen)) {
                return {
                    title: chatRec.title,
                    bodyRaw: chatRec.bodyRaw || (picked ? picked.bodyRaw : '')
                };
            }
        }

        if (picked) {
            return { title: picked.title, bodyRaw: picked.bodyRaw || '' };
        }

        return { title: '', bodyRaw: '' };
    }

    function findSystemInstructionsCard() {
        const direct = document.querySelector(
            'button[data-test-system-instructions-card], ' +
            '.system-instructions-card, ' +
            'ms-system-instructions-card button, ' +
            'ms-system-instructions-card, ' +
            '[data-ai-sys-card="1"]'
        );
        if (direct) return direct;

        const candidates = document.querySelectorAll('ms-run-settings button, aside button, [class*="settings"] button');
        for (let i = 0; i < candidates.length; i++) {
            const btn = candidates[i];
            if (btn.closest('ms-chat-turn')) continue;
            const txt = (btn.textContent || '').trim();
            if (txt.startsWith(DEFAULT_SYS_TITLE)) {
                return btn;
            }
        }
        return null;
    }

    function getNativeSubtitleText(subtitleEl) {
        if (!subtitleEl) return '';
        let out = '';
        for (let i = 0; i < subtitleEl.childNodes.length; i++) {
            const n = subtitleEl.childNodes[i];
            if (n.nodeType === 1 && n.classList.contains('ai-sys-preview-text')) continue;
            out += n.textContent || '';
        }
        return out;
    }

    function ensureSysCardStructure(card) {
        if (!card) return null;
        card.dataset.aiSysCard = '1';
        card.classList.add('ai-sys-card');

        let titleEl = card.querySelector('[data-ai-sys-title="1"], .title');
        if (!titleEl) {
            const nodes = card.querySelectorAll('div, span, h3, h4, p');
            for (let i = 0; i < nodes.length; i++) {
                const el = nodes[i];
                if (el.children.length === 0 && (el.textContent || '').trim() === DEFAULT_SYS_TITLE) {
                    titleEl = el;
                    break;
                }
            }
        }
        if (!titleEl) return null;
        titleEl.dataset.aiSysTitle = '1';

        let subtitleEl = card.querySelector('[data-ai-sys-subtitle="1"], .subtitle');
        if (!subtitleEl && titleEl.nextElementSibling) {
            subtitleEl = titleEl.nextElementSibling;
        }
        if (subtitleEl) subtitleEl.dataset.aiSysSubtitle = '1';

        if (!titleEl.classList.contains('ai-sys-title-host')) {
            try {
                const cs = getComputedStyle(titleEl);
                const fs = parseFloat(cs.fontSize);
                if (Number.isFinite(fs) && fs >= 10 && fs <= 22) {
                    titleEl.style.setProperty('--ai-sys-base-fs', `${fs}px`);
                }
            } catch {}
            titleEl.classList.add('ai-sys-title-host');
        }

        let wrap = titleEl.querySelector(':scope > .ai-sys-title-wrap');
        if (!wrap) {
            wrap = document.createElement('span');
            wrap.className = 'ai-sys-title-wrap';

            const dot = document.createElement('span');
            dot.className = 'ai-sys-dot';
            dot.setAttribute('aria-hidden', 'true');

            const textEl = document.createElement('span');
            textEl.className = 'ai-sys-title-text';
            textEl.textContent = sysState.lastDisplayedTitle || DEFAULT_SYS_TITLE;

            wrap.append(dot, textEl);
            titleEl.appendChild(wrap);
        }

        const textEl = wrap.querySelector('.ai-sys-title-text');
        if (wrap !== sysState.observedWrap && typeof ResizeObserver !== 'undefined') {
            if (sysState.resizeObs) sysState.resizeObs.disconnect();
            sysState.observedWrap = wrap;
            sysState.resizeObs = new ResizeObserver(() => {
                fitSystemTitleFont(card, wrap, textEl);
            });
            sysState.resizeObs.observe(wrap);
        }

        return { card, titleEl, subtitleEl, wrap, textEl };
    }

    function fitSystemTitleFont(card, wrap, textEl) {
        if (!card || !wrap || !textEl || !wrap.isConnected) return;
        const baseFs = parseFloat(getComputedStyle(wrap).getPropertyValue('--ai-sys-base-fs')) || 14;
        textEl.style.setProperty('--ai-sys-fit-fs', `${baseFs}px`);
        textEl.style.letterSpacing = '';

        const hasPreset = card.classList.contains('ai-sys-has-preset');
        const dotReserve = hasPreset ? 11 : 0;
        const avail = wrap.clientWidth - dotReserve;

        if (avail <= 24) {
            requestAnimationFrame(() => {
                if (wrap.isConnected) fitSystemTitleFont(card, wrap, textEl);
            });
            return;
        }

        let needed = textEl.scrollWidth;
        if (needed <= avail) return;

        let fitFs = Math.max(8, Math.floor((baseFs * (avail / needed)) * 10) / 10);
        textEl.style.setProperty('--ai-sys-fit-fs', `${fitFs}px`);
        if (fitFs < 11) textEl.style.letterSpacing = '-0.015em';

        let guard = 0;
        while (textEl.scrollWidth > avail && fitFs > 8 && guard < 14) {
            fitFs = Math.max(8, +(fitFs - 0.3).toFixed(1));
            textEl.style.setProperty('--ai-sys-fit-fs', `${fitFs}px`);
            guard++;
        }
    }

    function applySysTitleAnimated(refs, nextTitle, isPreset, forceReveal) {
        const { card, wrap, textEl } = refs;
        const current = textEl.textContent || '';

        if (isPreset) card.classList.add('ai-sys-has-preset');
        else card.classList.remove('ai-sys-has-preset');

        const titleChanged = current !== nextTitle;
        const justChosen = Boolean(forceReveal);

        if (!titleChanged && !justChosen) {
            fitSystemTitleFont(card, wrap, textEl);
            return;
        }

        clearTimeout(textEl._swapTimer);

        if (justChosen && !titleChanged) {
            sysState.pendingRevealAt = 0;
            textEl.classList.remove('is-swapping-out');
            textEl.classList.add('is-swapping-in');
            fitSystemTitleFont(card, wrap, textEl);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    textEl.classList.remove('is-swapping-in');
                });
            });
            triggerSysUpdatePulse(card);
            return;
        }

        textEl.classList.remove('is-swapping-in');
        textEl.classList.add('is-swapping-out');

        textEl._swapTimer = setTimeout(() => {
            textEl.textContent = nextTitle;
            sysState.lastDisplayedTitle = nextTitle;
            sysState.lastActivePreset = isPreset;

            textEl.classList.remove('is-swapping-out');
            textEl.classList.add('is-swapping-in');
            fitSystemTitleFont(card, wrap, textEl);

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    textEl.classList.remove('is-swapping-in');
                });
            });

            if (isPreset) {
                sysState.pendingRevealAt = 0;
                triggerSysUpdatePulse(card);
            }
        }, 160);
    }

    function applySysSubtitleFormatted(subtitleEl, bodyRaw) {
        if (!subtitleEl) return;
        let previewEl = subtitleEl.querySelector(':scope > .ai-sys-preview-text');

        if (!bodyRaw) {
            subtitleEl.classList.remove('ai-sys-sub-host');
            if (previewEl) previewEl.remove();
            return;
        }

        subtitleEl.classList.add('ai-sys-sub-host');
        if (!previewEl) {
            previewEl = document.createElement('span');
            previewEl.className = 'ai-sys-preview-text';
            subtitleEl.appendChild(previewEl);
        }
        if (previewEl.textContent !== bodyRaw) {
            previewEl.textContent = bodyRaw;
        }
    }

    function triggerSysUpdatePulse(card) {
        card.classList.add('ai-sys-just-updated');
        clearTimeout(sysState.pulseTimer);
        sysState.pulseTimer = setTimeout(() => {
            if (card.isConnected) card.classList.remove('ai-sys-just-updated');
        }, 700);
    }

    function syncSystemPromptCard() {
        if (!CFG.SHOW_SYSTEM_PROMPT_TITLE) return;
        readDrawerAndLearn();

        const card = findSystemInstructionsCard();
        if (!card) return;

        const refs = ensureSysCardStructure(card);
        if (!refs) return;

        const nativePreview = getNativeSubtitleText(refs.subtitleEl);
        const info = resolveActivePromptInfo(nativePreview);
        const isPreset = Boolean(info.title);
        const targetTitle = isPreset ? info.title : DEFAULT_SYS_TITLE;

        const wasFreshCard = !card._aiSysMounted;
        card._aiSysMounted = true;

        const shouldRevealFresh = wasFreshCard && isPreset && (performance.now() - sysState.pendingRevealAt < 4500);
        applySysTitleAnimated(refs, targetTitle, isPreset, shouldRevealFresh);
        applySysSubtitleFormatted(refs.subtitleEl, info.bodyRaw);
    }

    document.addEventListener('input', (e) => {
        if (!CFG.SHOW_SYSTEM_PROMPT_TITLE) return;
        const t = e.target;
        if (!t || (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA')) return;
        if (t.closest('ms-chat-turn, ms-prompt-box, #ai-file-reader-modal')) return;
        clearTimeout(sysState.drawerScanTimer);
        sysState.drawerScanTimer = setTimeout(() => readDrawerAndLearn(true), 90);
    }, true);

    document.addEventListener('click', (e) => {
        if (!CFG.SHOW_SYSTEM_PROMPT_TITLE) return;
        const t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('mat-option, [role="option"], [role="menuitem"], ms-system-instructions, ms-system-instructions-panel')) {
            setTimeout(() => {
                readDrawerAndLearn(true);
                syncSystemPromptCard();
            }, 90);
            setTimeout(() => {
                readDrawerAndLearn(true);
                syncSystemPromptCard();
            }, 260);
        }
    }, true);

    window.addEventListener('storage', () => {
        if (CFG.SHOW_SYSTEM_PROMPT_TITLE) syncSystemPromptCard();
    });

    /* ---------------- 3.6 ПРЕМИАЛЬНЫЙ ВЫБОР THINKING LEVEL ---------------- */
    const THINKING_OPTION_RE = /^(minimal|low|medium|high|extra\s*high|off|none|auto|dynamic)$/i;
    let thinkState = {
        observedTrigger: null,
        triggerObserver: null,
        syncingTrigger: false,
        lastPanelId: '',
        lastClickAt: 0,
        hasMinimal: false,
        lastLevel: '',
        changeTimer: null,
        bumpTimer: null,
        detachHooked: false,
        openPanel: null,
        openRect: null,
        ghostSpawned: false
    };

    function getThinkingTierMeta(rawText, hasMinimal) {
        const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
        const low = clean.toLowerCase();

        if (low === 'minimal') {
            return {
                tier: 'minimal',
                bars: 1,
                accent: '#94a3b8',
                glow: 'rgba(148, 163, 184, 0.18)',
                desc: 'Near-zero · Instant'
            };
        }
        if (low === 'low') {
            return {
                tier: 'low',
                bars: hasMinimal ? 2 : 1,
                accent: '#34d399',
                glow: 'rgba(52, 211, 153, 0.22)',
                desc: 'Fast · Light reasoning'
            };
        }
        if (low === 'medium') {
            return {
                tier: 'medium',
                bars: hasMinimal ? 3 : 2,
                accent: '#60a5fa',
                glow: 'rgba(96, 165, 250, 0.24)',
                desc: 'Balanced · Everyday tasks'
            };
        }
        if (low === 'high') {
            return {
                tier: 'high',
                bars: hasMinimal ? 4 : 3,
                accent: '#a78bfa',
                glow: 'rgba(167, 139, 250, 0.26)',
                desc: 'Deep · Complex logic'
            };
        }
        if (low.includes('extra')) {
            return {
                tier: 'xhigh',
                bars: 4,
                accent: '#e879f9',
                glow: 'rgba(232, 121, 249, 0.26)',
                desc: 'Maximum · Hardest tasks'
            };
        }
        if (low === 'dynamic' || low === 'auto') {
            return {
                tier: 'medium',
                bars: 3,
                accent: '#60a5fa',
                glow: 'rgba(96, 165, 250, 0.24)',
                desc: 'Adaptive reasoning'
            };
        }
        return {
            tier: 'minimal',
            bars: 0,
            accent: '#94a3b8',
            glow: 'rgba(148, 163, 184, 0.16)',
            desc: 'Reasoning disabled'
        };
    }

    function createBarsMeter(extraClass) {
        const box = document.createElement('span');
        box.className = 'ai-think-bars' + (extraClass ? ` ${extraClass}` : '');
        box.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 4; i++) {
            const b = document.createElement('span');
            b.className = 'ai-think-bar';
            box.appendChild(b);
        }
        return box;
    }

    function updateBarsMeter(box, meta) {
        if (!box || !meta) return;
        box.dataset.tier = meta.tier;
        const bars = box.children;
        for (let i = 0; i < bars.length; i++) {
            if (i < meta.bars) bars[i].classList.add('is-lit');
            else bars[i].classList.remove('is-lit');
        }
    }

    function findThinkingTrigger() {
        if (thinkState.observedTrigger && thinkState.observedTrigger.isConnected) {
            return thinkState.observedTrigger;
        }

        const direct = document.querySelector(
            'mat-select[aria-label*="Thinking" i], ' +
            '[role="combobox"][aria-label*="Thinking" i], ' +
            '[data-ai-think-trigger="1"]'
        );
        if (direct && !direct.closest('ms-chat-turn')) return direct;

        const sidebarRoots = document.querySelectorAll('ms-run-settings, aside, [class*="settings"]');
        for (let r = 0; r < sidebarRoots.length; r++) {
            const root = sidebarRoots[r];
            if (root.closest('ms-chat-turn')) continue;
            const els = root.querySelectorAll('div, span, label, p');
            for (let i = 0; i < els.length; i++) {
                const el = els[i];
                if (el.children.length > 1) continue;
                const txt = (el.textContent || '').trim();
                if (!/^Thinking level$/i.test(txt)) continue;

                let cur = el.parentElement;
                for (let step = 0; step < 3 && cur && cur !== root; step++) {
                    const sel = cur.querySelector('mat-select, [role="combobox"], button[aria-haspopup="listbox"]');
                    if (sel) return sel;
                    cur = cur.parentElement;
                }
            }
        }
        return null;
    }

    function resolveThinkingValHost(trigger) {
        const std =
            trigger.querySelector('.mat-mdc-select-value-text') ||
            trigger.querySelector('.mat-mdc-select-value');
        if (std) return std;

        const spans = trigger.querySelectorAll('span');
        for (let i = 0; i < spans.length; i++) {
            const s = spans[i];
            if (s.closest('.ai-think-trigger-ui') || s.children.length > 0) continue;
            if (THINKING_OPTION_RE.test((s.textContent || '').trim())) {
                return s.parentElement || s;
            }
        }
        return null;
    }

    function getNativeTriggerText(valHost) {
        if (!valHost) return '';
        let out = '';
        for (let i = 0; i < valHost.childNodes.length; i++) {
            const n = valHost.childNodes[i];
            if (n.nodeType === 1 && n.classList.contains('ai-think-trigger-ui')) continue;
            out += n.textContent || '';
        }
        return out.replace(/\s+/g, ' ').trim();
    }

    function captureOpenPanelRect() {
        const panel = thinkState.openPanel;
        if (!panel || !panel.isConnected) return;
        const r = panel.getBoundingClientRect();
        if (r.width >= 10 && r.height >= 10) {
            thinkState.openRect = r;
        }
    }

    function clearThinkingPanelGhosts() {
        const ghosts = document.querySelectorAll('.ai-think-panel-ghost');
        for (let i = 0; i < ghosts.length; i++) {
            ghosts[i].remove();
        }
    }

    function spawnThinkingPanelGhost(panel) {
        if (!CFG.ENHANCE_THINKING_LEVEL || !panel) return;
        if (thinkState.ghostSpawned || panel.dataset.aiGhostSpawned === '1') return;

        let rect = null;
        if (panel.isConnected) {
            const liveRect = panel.getBoundingClientRect();
            if (liveRect.width >= 10 && liveRect.height >= 10) rect = liveRect;
        }
        if (!rect && panel === thinkState.openPanel) {
            rect = thinkState.openRect;
        }
        if (!rect || rect.width < 10 || rect.height < 10) return;

        thinkState.ghostSpawned = true;
        panel.dataset.aiGhostSpawned = '1';
        if (thinkState.openPanel === panel) {
            thinkState.openPanel = null;
            thinkState.openRect = null;
        }

        let dir = 'down';
        if (thinkState.observedTrigger && thinkState.observedTrigger.isConnected) {
            const trigRect = thinkState.observedTrigger.getBoundingClientRect();
            if (rect.bottom <= trigRect.top + 8) dir = 'up';
        }

        clearThinkingPanelGhosts();

        const ghost = panel.cloneNode(true);
        ghost.removeAttribute('id');
        ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        ghost.querySelectorAll('.mat-ripple-element').forEach(el => el.remove());

        const origPill = panel.querySelector(':scope > .ai-think-hover-pill');
        const ghostPill = ghost.querySelector(':scope > .ai-think-hover-pill');
        if (origPill && ghostPill) {
            try {
                const pillCs = getComputedStyle(origPill);
                ghostPill.style.transform = pillCs.transform;
                ghostPill.style.opacity = pillCs.opacity;
            } catch {}
        }

        if (panel.isConnected) {
            panel.style.setProperty('opacity', '0', 'important');
            panel.style.setProperty('pointer-events', 'none', 'important');
            panel.style.setProperty('animation', 'none', 'important');
            panel.style.setProperty('transition', 'none', 'important');
        }

        if (ghost.classList.contains('mdc-menu-surface')) {
            ghost.classList.add('mdc-menu-surface--open');
        }
        ghost.classList.add('ai-think-panel-ghost');
        ghost.dataset.dir = dir;
        ghost.style.cssText = `
            display: block !important;
            visibility: visible !important;
            position: fixed !important;
            left: ${rect.left}px !important;
            top: ${rect.top}px !important;
            width: ${rect.width}px !important;
            height: ${rect.height}px !important;
            min-width: 0 !important;
            max-width: none !important;
            min-height: 0 !important;
            max-height: none !important;
            margin: 0 !important;
            box-sizing: border-box !important;
            pointer-events: none !important;
            overflow: hidden !important;
            z-index: 99997 !important;
        `;

        const host = document.querySelector('.cdk-overlay-container') || document.body;
        if (!host) return;
        host.appendChild(ghost);
        ghost.scrollTop = panel.scrollTop;

        const cleanup = () => {
            if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
        };
        ghost.addEventListener('animationend', cleanup, { once: true });
        setTimeout(cleanup, 240);
    }

    function installThinkingDetachHook() {
        if (!CFG.ENHANCE_THINKING_LEVEL || thinkState.detachHooked) return;
        thinkState.detachHooked = true;

        const origRemoveChild = Node.prototype.removeChild;
        Node.prototype.removeChild = function (child) {
            try {
                const panel = thinkState.openPanel;
                if (
                    panel &&
                    !thinkState.ghostSpawned &&
                    child &&
                    child.nodeType === 1 &&
                    !child.classList?.contains('ai-think-panel-ghost') &&
                    (child === panel || child.contains(panel))
                ) {
                    spawnThinkingPanelGhost(panel);
                }
            } catch {}
            return origRemoveChild.call(this, child);
        };

        const origRemove = Element.prototype.remove;
        Element.prototype.remove = function () {
            try {
                const panel = thinkState.openPanel;
                if (
                    panel &&
                    !thinkState.ghostSpawned &&
                    !this.classList?.contains('ai-think-panel-ghost') &&
                    (this === panel || this.contains(panel))
                ) {
                    spawnThinkingPanelGhost(panel);
                }
            } catch {}
            return origRemove.call(this);
        };
    }

    installThinkingDetachHook();

    function syncThinkingTriggerUI(trigger) {
        if (!CFG.ENHANCE_THINKING_LEVEL || !trigger || !trigger.isConnected || thinkState.syncingTrigger) return;
        thinkState.syncingTrigger = true;

        try {
            trigger.dataset.aiThinkTrigger = '1';

            const field = trigger.closest('.mat-mdc-form-field') || trigger;
            field.classList.add('ai-think-field');

            const isOpen = trigger.getAttribute('aria-expanded') === 'true';
            field.classList.toggle('is-open', isOpen);

            if (!isOpen && thinkState.openPanel && !thinkState.ghostSpawned) {
                spawnThinkingPanelGhost(thinkState.openPanel);
            }

            const valHost = resolveThinkingValHost(trigger);
            if (!valHost) return;

            if (!valHost.classList.contains('ai-think-val-host')) {
                try {
                    const fs = getComputedStyle(valHost).fontSize;
                    if (fs && parseFloat(fs) > 0) {
                        valHost.style.setProperty('--ai-think-fs', fs);
                    }
                } catch {}
                valHost.classList.add('ai-think-val-host');
            }

            let ui = valHost.querySelector(':scope > .ai-think-trigger-ui');
            if (!ui) {
                ui = document.createElement('span');
                ui.className = 'ai-think-trigger-ui';
                const meter = createBarsMeter('');
                const label = document.createElement('span');
                label.className = 'ai-think-label';
                ui.append(meter, label);
                valHost.appendChild(ui);
            }

            const meterEl = ui.querySelector('.ai-think-bars');
            const labelEl = ui.querySelector('.ai-think-label');

            const rawLevel = getNativeTriggerText(valHost);
            if (!rawLevel) return;

            const meta = getThinkingTierMeta(rawLevel, thinkState.hasMinimal);
            field.style.setProperty('--ai-think-accent', meta.accent);
            field.style.setProperty('--ai-think-glow', meta.glow);

            const prevLevel = labelEl.textContent || '';
            updateBarsMeter(meterEl, meta);

            if (!prevLevel) {
                labelEl.textContent = rawLevel;
                thinkState.lastLevel = rawLevel;
                return;
            }

            if (prevLevel !== rawLevel) {
                thinkState.lastLevel = rawLevel;
                clearTimeout(labelEl._swapTimer);

                meterEl.classList.add('is-bumping');
                clearTimeout(thinkState.bumpTimer);
                thinkState.bumpTimer = setTimeout(() => {
                    if (meterEl.isConnected) meterEl.classList.remove('is-bumping');
                }, 340);

                field.classList.add('ai-think-just-changed');
                clearTimeout(thinkState.changeTimer);
                thinkState.changeTimer = setTimeout(() => {
                    if (field.isConnected) field.classList.remove('ai-think-just-changed');
                }, 680);

                labelEl.classList.remove('is-swapping-in');
                labelEl.classList.add('is-swapping-out');

                labelEl._swapTimer = setTimeout(() => {
                    labelEl.textContent = rawLevel;
                    labelEl.classList.remove('is-swapping-out');
                    labelEl.classList.add('is-swapping-in');
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            labelEl.classList.remove('is-swapping-in');
                        });
                    });
                }, 140);
            }
        } finally {
            thinkState.syncingTrigger = false;
        }
    }

    function ensureThinkingTriggerObserver() {
        if (!CFG.ENHANCE_THINKING_LEVEL) return;
        const trigger = findThinkingTrigger();
        if (!trigger) return;

        syncThinkingTriggerUI(trigger);

        if (trigger === thinkState.observedTrigger && trigger.isConnected) return;
        if (thinkState.triggerObserver) thinkState.triggerObserver.disconnect();

        thinkState.observedTrigger = trigger;
        thinkState.hasMinimal = false;

        thinkState.triggerObserver = new MutationObserver((muts) => {
            if (thinkState.syncingTrigger) return;
            let external = false;
            for (let i = 0; i < muts.length; i++) {
                const t = muts[i].target;
                const el = t && t.nodeType === 1 ? t : t?.parentElement;
                if (el && el.closest('.ai-think-trigger-ui')) continue;
                external = true;
                break;
            }
            if (external) {
                thinkingDirty = true;
                scheduleFlush();
            }
        });

        thinkState.triggerObserver.observe(trigger, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['aria-expanded', 'aria-controls']
        });
    }

    function isThinkingPanel(panel) {
        if (!panel || !panel.isConnected) return false;
        if (panel.classList.contains('ai-think-panel-ghost')) return false;
        if (panel.classList.contains('ai-think-panel')) return true;

        if (thinkState.lastPanelId && panel.id === thinkState.lastPanelId) return true;
        if (thinkState.observedTrigger) {
            const ctrl = thinkState.observedTrigger.getAttribute('aria-controls');
            if (ctrl && panel.id === ctrl) return true;
        }

        const opts = panel.querySelectorAll('mat-option, [role="option"]');
        if (opts.length < 2 || opts.length > 6) return false;

        for (let i = 0; i < opts.length; i++) {
            const txt = (opts[i].textContent || '').replace(/\s+/g, ' ').trim();
            if (!THINKING_OPTION_RE.test(txt)) return false;
        }
        return true;
    }

    function moveThinkPillToOption(panel, pill, opt, instant) {
        if (!panel || !pill || !opt || !opt.isConnected) return;
        if (instant) pill.classList.add('no-anim');

        pill.style.transform = `translate3d(0, ${opt.offsetTop}px, 0)`;
        pill.style.height = `${opt.offsetHeight}px`;
        pill.dataset.tier = opt.dataset.tier || 'medium';
        if (!pill.classList.contains('is-active')) pill.classList.add('is-active');

        if (instant) {
            requestAnimationFrame(() => {
                if (pill.isConnected) pill.classList.remove('no-anim');
            });
        }
    }

    function enhanceThinkingPanel(panel) {
        if (!CFG.ENHANCE_THINKING_LEVEL || !panel || !panel.isConnected) return;
        if (panel.classList.contains('ai-think-panel-ghost')) return;
        if (panel.dataset.aiThinkPanelDone === '1') return;
        if (!isThinkingPanel(panel)) return;

        const opts = panel.querySelectorAll('mat-option, [role="option"]');
        if (!opts.length) return;

        clearThinkingPanelGhosts();
        installThinkingDetachHook();

        thinkState.openPanel = panel;
        thinkState.openRect = null;
        thinkState.ghostSpawned = false;

        panel.dataset.aiThinkPanelDone = '1';
        panel.classList.add('ai-think-panel');

        let hasMinimal = false;
        for (let i = 0; i < opts.length; i++) {
            if (/^minimal$/i.test((opts[i].textContent || '').trim())) {
                hasMinimal = true;
                break;
            }
        }
        thinkState.hasMinimal = hasMinimal;
        if (thinkState.observedTrigger) syncThinkingTriggerUI(thinkState.observedTrigger);

        let pill = panel.querySelector(':scope > .ai-think-hover-pill');
        if (!pill) {
            pill = document.createElement('div');
            pill.className = 'ai-think-hover-pill';
            pill.setAttribute('aria-hidden', 'true');
            panel.prepend(pill);
        }

        let selectedOpt = null;
        for (let i = 0; i < opts.length; i++) {
            const opt = opts[i];
            const rawText = (opt.textContent || '').replace(/\s+/g, ' ').trim();
            const meta = getThinkingTierMeta(rawText, hasMinimal);

            opt.classList.add('ai-think-opt');
            opt.dataset.tier = meta.tier;
            opt.style.setProperty('--opt-idx', String(i));

            if (opt.getAttribute('aria-selected') === 'true') {
                selectedOpt = opt;
            }

            const primarySpan = opt.querySelector('.mdc-list-item__primary-text');
            if (primarySpan) {
                primarySpan.classList.add('ai-think-opt-label');
                primarySpan.dataset.desc = meta.desc;
            }

            if (!opt.querySelector('.ai-think-opt-meter')) {
                const meter = createBarsMeter('ai-think-opt-meter');
                updateBarsMeter(meter, meta);
                if (primarySpan && primarySpan.parentElement === opt) {
                    opt.insertBefore(meter, primarySpan);
                } else {
                    opt.insertBefore(meter, opt.firstChild);
                }
            }

            if (!opt.querySelector('.ai-think-opt-check')) {
                const checkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                checkSvg.setAttribute('viewBox', '0 0 24 24');
                checkSvg.setAttribute('fill', 'none');
                checkSvg.setAttribute('stroke', 'currentColor');
                checkSvg.setAttribute('stroke-width', '2.5');
                checkSvg.setAttribute('stroke-linecap', 'round');
                checkSvg.setAttribute('stroke-linejoin', 'round');
                checkSvg.setAttribute('aria-hidden', 'true');
                checkSvg.setAttribute('class', 'ai-think-opt-check');
                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', 'M5 12.75l4.5 4.5 9.5-9.5');
                checkSvg.appendChild(path);
                opt.appendChild(checkSvg);
            }

            opt.addEventListener('mouseenter', () => {
                captureOpenPanelRect();
                moveThinkPillToOption(panel, pill, opt, false);
            });
        }

        panel.addEventListener('mouseleave', () => {
            captureOpenPanelRect();
            const currentSelected = panel.querySelector('.ai-think-opt[aria-selected="true"]');
            if (currentSelected) moveThinkPillToOption(panel, pill, currentSelected, false);
            else pill.classList.remove('is-active');
        });

        panel.addEventListener('keydown', (ev) => {
            if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp' || ev.key === 'Home' || ev.key === 'End') {
                requestAnimationFrame(() => {
                    const active = panel.querySelector('.ai-think-opt.mat-mdc-option-active, .ai-think-opt.mdc-list-item--selected');
                    if (active) moveThinkPillToOption(panel, pill, active, false);
                });
            }
        });

        requestAnimationFrame(() => {
            if (!panel.isConnected) return;
            captureOpenPanelRect();
            const targetOpt = selectedOpt || panel.querySelector('.ai-think-opt');
            if (targetOpt) moveThinkPillToOption(panel, pill, targetOpt, true);
        });
    }

    document.addEventListener('pointerdown', () => {
        if (!CFG.ENHANCE_THINKING_LEVEL) return;
        captureOpenPanelRect();
    }, true);

    document.addEventListener('click', (e) => {
        if (!CFG.ENHANCE_THINKING_LEVEL) return;
        const trig = e.target && e.target.closest ? e.target.closest('[data-ai-think-trigger="1"]') : null;
        if (trig) {
            thinkState.lastClickAt = performance.now();
            thinkState.lastPanelId = trig.getAttribute('aria-controls') || '';
        }
    }, true);

    /* ---------------- 4. ПРЕМИАЛЬНЫЙ COPY FEEDBACK (СТЕК + КНОПКИ) ---------------- */
    const activeToasts = [];
    let toastStackEl = null;
    let isStackHovered = false;
    let lastManualCopy = { at: 0, matchedNative: false, toastRef: null };

    function copyTextReliable(text) {
        if (!text) return Promise.resolve(false);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopyText(text));
        }
        return Promise.resolve(fallbackCopyText(text));
    }

    function fallbackCopyText(text) {
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return ok;
        } catch {
            return false;
        }
    }

    function ensureToastStack() {
        if (toastStackEl && toastStackEl.isConnected) return toastStackEl;
        if (!document.body) return null;

        toastStackEl = document.getElementById('ai-toast-stack');
        if (!toastStackEl) {
            toastStackEl = document.createElement('div');
            toastStackEl.id = 'ai-toast-stack';
            toastStackEl.dataset.pos = CFG.TOAST_POSITION || 'bottom-right';
            document.body.appendChild(toastStackEl);

            toastStackEl.addEventListener('mouseenter', () => {
                isStackHovered = true;
                const now = performance.now();
                for (let i = 0; i < activeToasts.length; i++) {
                    const t = activeToasts[i];
                    if (t.timerId) {
                        clearTimeout(t.timerId);
                        t.timerId = null;
                        t.remaining = Math.max(200, t.remaining - (now - t.startedAt));
                    }
                }
            });

            toastStackEl.addEventListener('mouseleave', () => {
                isStackHovered = false;
                for (let i = 0; i < activeToasts.length; i++) {
                    scheduleToastRemoval(activeToasts[i]);
                }
            });
        }
        return toastStackEl;
    }

    function updateStackIndices() {
        for (let i = 0; i < activeToasts.length; i++) {
            const t = activeToasts[i];
            t.el.style.setProperty('--i', i);
            if (i >= 3) t.el.setAttribute('data-overflow', '1');
            else t.el.removeAttribute('data-overflow');
        }
    }

    function removeToast(toastObj) {
        if (toastObj.removed) return;
        toastObj.removed = true;
        if (toastObj.timerId) clearTimeout(toastObj.timerId);

        const idx = activeToasts.indexOf(toastObj);
        if (idx !== -1) activeToasts.splice(idx, 1);

        toastObj.el.classList.add('ai-toast-leaving');
        updateStackIndices();

        setTimeout(() => {
            if (toastObj.el.parentNode) toastObj.el.remove();
        }, 280);
    }

    function scheduleToastRemoval(toastObj) {
        if (toastObj.removed || isStackHovered) return;
        if (toastObj.timerId) clearTimeout(toastObj.timerId);
        toastObj.startedAt = performance.now();
        toastObj.timerId = setTimeout(() => removeToast(toastObj), toastObj.remaining);
    }

    function showCopyToast(title, badgeText) {
        if (!CFG.COPY_ANIMATIONS) return null;
        const stack = ensureToastStack();
        if (!stack) return null;

        while (activeToasts.length >= 4) {
            removeToast(activeToasts[activeToasts.length - 1]);
        }

        const el = document.createElement('div');
        el.className = 'ai-toast-item ai-toast-entering';

        const iconBox = document.createElement('div');
        iconBox.className = 'ai-toast-icon';
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '14');
        svg.setAttribute('height', '14');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2.6');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        const poly = document.createElementNS(svgNS, 'polyline');
        poly.setAttribute('class', 'ai-toast-check-path');
        poly.setAttribute('points', '4.5 12.75 9.5 17.5 19.5 6.5');
        svg.appendChild(poly);
        iconBox.appendChild(svg);

        const titleEl = document.createElement('span');
        titleEl.className = 'ai-toast-title';
        titleEl.textContent = title || 'Скопировано';

        el.appendChild(iconBox);
        el.appendChild(titleEl);

        let badgeEl = null;
        if (badgeText) {
            badgeEl = document.createElement('span');
            badgeEl.className = 'ai-toast-badge';
            badgeEl.textContent = badgeText;
            el.appendChild(badgeEl);
        }

        const progressEl = document.createElement('div');
        progressEl.className = 'ai-toast-progress';
        progressEl.style.setProperty('--dur', `${CFG.TOAST_DURATION_MS}ms`);
        el.appendChild(progressEl);

        const toastObj = {
            el,
            titleEl,
            badgeEl,
            remaining: CFG.TOAST_DURATION_MS,
            startedAt: performance.now(),
            timerId: null,
            removed: false
        };

        el.addEventListener('click', () => removeToast(toastObj));

        activeToasts.unshift(toastObj);
        stack.appendChild(el);
        updateStackIndices();

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                el.classList.remove('ai-toast-entering');
            });
        });

        scheduleToastRemoval(toastObj);
        return toastObj;
    }

    function detectCopyButton(target) {
        if (!target || !target.closest) return null;

        const direct = target.closest(
            'ms-code-block button[data-test-id="copy-icon-button"], ' +
            'button[data-test-id*="copy" i], ' +
            'button[aria-label*="Copy" i], ' +
            'button[mattooltip*="Copy" i]'
        );
        if (direct && !direct.closest('#ai-file-reader-modal, .ai-bq-copy-btn, .ai-md-code-btn')) return direct;

        const mdSpan = target.closest('.copy-markdown-button');
        if (mdSpan) {
            return mdSpan.closest('button, [role="menuitem"]') || mdSpan;
        }

        const anyBtn = target.closest('button, [role="menuitem"]');
        if (!anyBtn || anyBtn.closest('#ai-file-reader-modal, #ai-toast-stack, .ai-bq-copy-btn, .ai-md-code-btn')) return null;

        if (anyBtn.querySelector('.copy-markdown-button')) return anyBtn;

        const icon = anyBtn.querySelector('mat-icon, .material-symbols-outlined, .material-icons, .google-symbols');
        if (icon) {
            const iconName = (icon.textContent || '').trim();
            if (iconName === 'content_copy' || iconName === 'file_copy') return anyBtn;
        }

        const btnText = (anyBtn.textContent || '').trim();
        if (btnText.length > 0 && btnText.length <= 48 && /\bcopy\b|копировать/i.test(btnText)) {
            return anyBtn;
        }

        return null;
    }

    function getCopyContext(btn) {
        const codeBlock = btn.closest('ms-code-block');
        if (codeBlock) {
            const codeEl = codeBlock.querySelector('code[class*="language-"]');
            if (codeEl) {
                const match = codeEl.className.match(/language-([a-z0-9_+-]+)/i);
                if (match && match[1]) {
                    return { title: 'Скопировано', badge: `Код · ${match[1].toLowerCase()}` };
                }
            }
            return { title: 'Скопировано', badge: 'Код' };
        }

        const txt = (btn.textContent || '').toLowerCase();
        const aria = (btn.getAttribute('aria-label') || '').toLowerCase();
        if (btn.classList.contains('copy-markdown-button') || btn.querySelector('.copy-markdown-button') || txt.includes('markdown') || aria.includes('markdown')) {
            return { title: 'Скопировано', badge: 'Markdown' };
        }

        if (btn.closest('ms-chat-turn') || btn.closest('.mat-mdc-menu-panel')) {
            return { title: 'Скопировано', badge: 'Сообщение' };
        }

        return { title: 'Скопировано', badge: 'Буфер' };
    }

    document.addEventListener('click', (e) => {
        const target = e.target;
        if (!target || !target.closest) return;

        if (CFG.AUTO_COLLAPSE_CODE && e.isTrusted) {
            const expandBtn = target.closest('ms-code-block button[data-test-id="expand-icon-button"]');
            if (expandBtn) {
                const block = expandBtn.closest('ms-code-block');
                if (block) block.dataset.userManuallyOpened = 'true';
            }
        }

        if (CFG.COPY_ANIMATIONS) {
            const copyBtn = detectCopyButton(target);
            if (copyBtn) {
                copyBtn.classList.add('ai-copy-animatable');
                copyBtn.classList.remove('ai-copy-success');
                requestAnimationFrame(() => {
                    copyBtn.classList.add('ai-copy-success');
                });
                clearTimeout(copyBtn._aiCopyTimer);
                copyBtn._aiCopyTimer = setTimeout(() => {
                    copyBtn.classList.remove('ai-copy-success');
                }, 460);

                const ctx = getCopyContext(copyBtn);
                const toastRef = showCopyToast(ctx.title, ctx.badge);
                lastManualCopy = {
                    at: performance.now(),
                    matchedNative: false,
                    toastRef
                };
            }
        }
    }, true);

    /* ---------------- 5. ЧИСТОЕ КОПИРОВАНИЕ BLOCKQUOTE (> ...) ---------------- */
    const BLOCK_TAGS = new Set([
        'P', 'DIV', 'SECTION', 'ARTICLE', 'BLOCKQUOTE',
        'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
        'UL', 'OL', 'LI', 'PRE', 'MS-CODE-BLOCK', 'MS-CMARK-NODE',
        'TABLE', 'HR'
    ]);

    function normalizeInlineChunk(raw) {
        return raw.replace(/[ \t]*\n[ \t]*/g, '\n').trim();
    }

    function extractInlineText(node, isPreWrap) {
        if (!node) return '';
        if (node.nodeType === 3) {
            const val = node.nodeValue || '';
            return isPreWrap
                ? val.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ')
                : val.replace(/[\t\r\n ]+/g, ' ');
        }
        if (node.nodeType !== 1) return '';

        const tag = node.tagName;
        if (
            node.classList.contains('ai-bq-copy-btn') ||
            tag === 'BUTTON' || tag === 'SCRIPT' || tag === 'STYLE' ||
            tag === 'NOSCRIPT' || tag === 'TEMPLATE' || tag === 'SVG' ||
            tag === 'MAT-ICON' ||
            node.classList.contains('material-symbols-outlined') ||
            node.classList.contains('material-icons')
        ) {
            return '';
        }

        if (tag === 'BR') return '\n';
        if (tag === 'IMG') return node.getAttribute('alt') || '';

        if (node.classList.contains('katex')) {
            const tex = node.querySelector('.katex-mathml annotation[encoding="application/x-tex"]');
            if (tex && tex.textContent) return tex.textContent.trim();
            const htmlMath = node.querySelector('.katex-html');
            return (htmlMath ? htmlMath.textContent : node.textContent) || '';
        }

        if (tag === 'CODE') {
            return (node.textContent || '').replace(/[\t\r\n ]+/g, ' ');
        }

        let out = '';
        for (let i = 0; i < node.childNodes.length; i++) {
            out += extractInlineText(node.childNodes[i], isPreWrap);
        }
        return out;
    }

    function extractListBlock(listEl, depth, isPreWrap) {
        const isOrdered = listEl.tagName === 'OL';
        let index = isOrdered ? (Number(listEl.getAttribute('start')) || 1) : 0;
        const lines = [];
        const baseIndent = '  '.repeat(depth);

        for (let i = 0; i < listEl.children.length; i++) {
            const li = listEl.children[i];
            if (li.tagName !== 'LI') continue;

            const marker = isOrdered ? `${index++}. ` : '- ';
            const contIndent = baseIndent + ' '.repeat(marker.length);
            const parts = extractListItemParts(li, depth, isPreWrap);

            if (!parts.length) continue;

            let firstWritten = false;
            for (let p = 0; p < parts.length; p++) {
                const part = parts[p];
                if (!part.text) continue;

                if (part.type === 'list') {
                    lines.push(part.text);
                } else {
                    const subLines = part.text.split('\n');
                    if (!firstWritten) {
                        lines.push(baseIndent + marker + subLines[0]);
                        for (let s = 1; s < subLines.length; s++) {
                            lines.push(contIndent + subLines[s]);
                        }
                        firstWritten = true;
                    } else {
                        const indented = subLines.map(line => (line ? contIndent + line : '')).join('\n');
                        lines.push('');
                        lines.push(indented);
                    }
                }
            }
        }

        return lines.join('\n');
    }

    function extractListItemParts(li, depth, isPreWrap) {
        const parts = [];
        let inlineBuf = '';

        const flushInline = () => {
            const cleaned = normalizeInlineChunk(inlineBuf);
            inlineBuf = '';
            if (cleaned) parts.push({ type: 'text', text: cleaned });
        };

        for (let i = 0; i < li.childNodes.length; i++) {
            const child = li.childNodes[i];
            if (child.nodeType === 3) {
                inlineBuf += extractInlineText(child, isPreWrap);
            } else if (child.nodeType === 1) {
                const cTag = child.tagName;
                if (cTag === 'UL' || cTag === 'OL') {
                    flushInline();
                    const nested = extractListBlock(child, depth + 1, isPreWrap);
                    if (nested) parts.push({ type: 'list', text: nested });
                } else if (BLOCK_TAGS.has(cTag)) {
                    flushInline();
                    const subBlocks = extractBlockNodes(child, isPreWrap);
                    for (let b = 0; b < subBlocks.length; b++) {
                        parts.push({ type: 'text', text: subBlocks[b] });
                    }
                } else {
                    inlineBuf += extractInlineText(child, isPreWrap);
                }
            }
        }
        flushInline();
        return parts;
    }

    function extractTableBlock(tableEl, isPreWrap) {
        const rows = [];
        const trs = tableEl.querySelectorAll('tr');
        for (let i = 0; i < trs.length; i++) {
            const cells = [];
            const cellNodes = trs[i].children;
            for (let j = 0; j < cellNodes.length; j++) {
                const cell = cellNodes[j];
                if (cell.tagName !== 'TH' && cell.tagName !== 'TD') continue;
                cells.push(normalizeInlineChunk(extractInlineText(cell, isPreWrap)).replace(/\n+/g, ' '));
            }
            if (cells.length) rows.push(cells.join(' | '));
        }
        return rows.join('\n');
    }

    function extractBlockNodes(container, isPreWrap) {
        const blocks = [];
        let inlineBuf = '';

        const flushInline = () => {
            const cleaned = normalizeInlineChunk(inlineBuf);
            inlineBuf = '';
            if (cleaned) blocks.push(cleaned);
        };

        for (let i = 0; i < container.childNodes.length; i++) {
            const child = container.childNodes[i];

            if (child.nodeType === 3) {
                inlineBuf += extractInlineText(child, isPreWrap);
                continue;
            }
            if (child.nodeType !== 1) continue;

            const tag = child.tagName;
            if (
                child.classList.contains('ai-bq-copy-btn') ||
                tag === 'BUTTON' || tag === 'SCRIPT' || tag === 'STYLE' ||
                tag === 'NOSCRIPT' || tag === 'TEMPLATE' || tag === 'SVG' ||
                tag === 'MAT-ICON' ||
                child.classList.contains('material-symbols-outlined') ||
                child.classList.contains('material-icons')
            ) {
                continue;
            }

            if (tag === 'MS-CODE-BLOCK' || tag === 'PRE') {
                flushInline();
                const codeTarget = child.querySelector('pre code') || child.querySelector('pre') || child.querySelector('code') || child;
                const codeText = (codeTarget.textContent || '').replace(/\r\n?/g, '\n').replace(/^\n+|\n+$/g, '');
                if (codeText) blocks.push(codeText);
            } else if (tag === 'UL' || tag === 'OL') {
                flushInline();
                const listText = extractListBlock(child, 0, isPreWrap);
                if (listText) blocks.push(listText);
            } else if (tag === 'TABLE') {
                flushInline();
                const tableText = extractTableBlock(child, isPreWrap);
                if (tableText) blocks.push(tableText);
            } else if (tag === 'HR') {
                flushInline();
                blocks.push('---');
            } else if (BLOCK_TAGS.has(tag)) {
                flushInline();
                const inner = extractBlockNodes(child, isPreWrap);
                for (let b = 0; b < inner.length; b++) blocks.push(inner[b]);
            } else {
                inlineBuf += extractInlineText(child, isPreWrap);
            }
        }

        flushInline();
        return blocks;
    }

    function extractCleanBlockquoteText(bq) {
        if (!bq) return '';
        let isPreWrap = false;
        try {
            const ws = getComputedStyle(bq).whiteSpace || '';
            isPreWrap = ws.startsWith('pre');
        } catch {}

        const blocks = extractBlockNodes(bq, isPreWrap);
        return blocks.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
    }

    function createBqCopyButton(bq) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ai-bq-copy-btn ai-bq-animatable';
        btn.setAttribute('aria-label', 'Скопировать цитату без разметки');
        btn.dataset.tip = 'Копировать';
        const svgNS = 'http://www.w3.org/2000/svg';
        const svgCopy = document.createElementNS(svgNS, 'svg');
        svgCopy.setAttribute('class', 'ai-bq-ico ai-bq-ico-copy');
        svgCopy.setAttribute('viewBox', '0 0 24 24');
        svgCopy.setAttribute('fill', 'none');
        svgCopy.setAttribute('stroke', 'currentColor');
        svgCopy.setAttribute('stroke-width', '1.9');
        svgCopy.setAttribute('stroke-linecap', 'round');
        svgCopy.setAttribute('stroke-linejoin', 'round');
        svgCopy.setAttribute('aria-hidden', 'true');
        const rect = document.createElementNS(svgNS, 'rect');
        rect.setAttribute('x', '9');
        rect.setAttribute('y', '9');
        rect.setAttribute('width', '11');
        rect.setAttribute('height', '11');
        rect.setAttribute('rx', '2.2');
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', 'M5 15H4.2A2.2 2.2 0 0 1 2 12.8V4.2A2.2 2.2 0 0 1 4.2 2h8.6A2.2 2.2 0 0 1 15 4.2V5');
        svgCopy.append(rect, path);

        const svgCheck = document.createElementNS(svgNS, 'svg');
        svgCheck.setAttribute('class', 'ai-bq-ico ai-bq-ico-check');
        svgCheck.setAttribute('viewBox', '0 0 24 24');
        svgCheck.setAttribute('fill', 'none');
        svgCheck.setAttribute('stroke', 'currentColor');
        svgCheck.setAttribute('stroke-width', '2.5');
        svgCheck.setAttribute('stroke-linecap', 'round');
        svgCheck.setAttribute('stroke-linejoin', 'round');
        svgCheck.setAttribute('aria-hidden', 'true');
        const poly = document.createElementNS(svgNS, 'polyline');
        poly.setAttribute('class', 'ai-bq-check-path');
        poly.setAttribute('points', '4.5 12.75 9.5 17.5 19.5 6.5');
        svgCheck.appendChild(poly);

        btn.append(svgCopy, svgCheck);

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const cleanText = extractCleanBlockquoteText(bq);
            if (!cleanText) return;

            copyTextReliable(cleanText).then((ok) => {
                if (!ok) return;

                btn.classList.remove('is-copied');
                void btn.offsetWidth;
                btn.classList.add('is-copied');
                btn.dataset.tip = 'Скопировано!';

                clearTimeout(btn._bqResetTimer);
                btn._bqResetTimer = setTimeout(() => {
                    btn.classList.remove('is-copied');
                    btn.dataset.tip = 'Копировать';
                }, 1600);

                showCopyToast('Скопировано', 'Цитата');
            });
        });

        return btn;
    }

    function processBlockquote(bq) {
        if (!CFG.COPY_BLOCKQUOTE_BUTTON || !bq || !bq.isConnected) return;
        if (!bq.closest('ms-chat-turn, ms-cmark-node')) return;
        if (bq.parentElement && bq.parentElement.closest('blockquote')) return;

        let btn = bq.querySelector(':scope > .ai-bq-copy-btn');
        if (!btn) {
            btn = createBqCopyButton(bq);
            bq.classList.add('ai-has-bq-copy');
            bq.appendChild(btn);
        } else {
            if (!bq.classList.contains('ai-has-bq-copy')) {
                bq.classList.add('ai-has-bq-copy');
            }
            if (bq.lastElementChild !== btn) {
                bq.appendChild(btn);
            }
        }
    }

    /* ---------------- 6. МОДАЛЬНОЕ ОКНО И ЧТЕНИЕ ВЛОЖЕНИЙ ---------------- */
    let modalEl = null;

    function ensureModal() {
        if (modalEl && modalEl.isConnected) return modalEl;
        modalEl = document.getElementById('ai-file-reader-modal');
        if (!modalEl) {
            modalEl = document.createElement('div');
            modalEl.id = 'ai-file-reader-modal';
            modalEl.style.cssText = `
                display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                background: rgba(0, 0, 0, 0.78); z-index: 999999; align-items: center;
                justify-content: center;
            `;
            const box = document.createElement('div');
            box.style.cssText = 'background: #1e1f22; border: 1px solid #3c4043; border-radius: 12px; width: 80vw; max-width: 900px; height: 80vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 12px 32px rgba(0,0,0,0.6);';

            const head = document.createElement('div');
            head.style.cssText = 'padding: 12px 20px; background: #2b2d31; border-bottom: 1px solid #3c4043; display: flex; justify-content: space-between; align-items: center;';

            const titleSpan = document.createElement('span');
            titleSpan.id = 'ai-modal-title';
            titleSpan.style.cssText = 'color: #e3e3e3; font-weight: 600; font-family: monospace; font-size: 14px;';
            titleSpan.textContent = 'Документ';

            const actions = document.createElement('div');
            actions.style.cssText = 'display: flex; gap: 10px;';

            const copyBtn = document.createElement('button');
            copyBtn.id = 'ai-modal-copy';
            copyBtn.type = 'button';
            copyBtn.style.cssText = 'background: #3c4043; color: #fff; border: none; padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 12px;';
            copyBtn.textContent = 'Копировать';

            const closeBtn = document.createElement('button');
            closeBtn.id = 'ai-modal-close';
            closeBtn.type = 'button';
            closeBtn.style.cssText = 'background: #da373c; color: #fff; border: none; padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 12px;';
            closeBtn.textContent = 'Закрыть';

            const ta = document.createElement('textarea');
            ta.id = 'ai-modal-text';
            ta.readOnly = true;
            ta.style.cssText = 'flex: 1; background: #141517; color: #dcdcdc; border: none; padding: 16px; font-family: Consolas, monospace; font-size: 13px; line-height: 1.5; resize: none; outline: none; white-space: pre;';

            actions.append(copyBtn, closeBtn);
            head.append(titleSpan, actions);
            box.append(head, ta);
            modalEl.appendChild(box);
            document.body.appendChild(modalEl);

            const closeModal = () => { modalEl.style.display = 'none'; };
            modalEl.querySelector('#ai-modal-close').onclick = closeModal;
            modalEl.onclick = (ev) => { if (ev.target === modalEl) closeModal(); };
            modalEl.querySelector('#ai-modal-copy').onclick = () => {
                const text = modalEl.querySelector('#ai-modal-text').value;
                copyTextReliable(text).then((ok) => {
                    if (!ok) return;
                    const copyBtn = modalEl.querySelector('#ai-modal-copy');
                    copyBtn.textContent = 'Скопировано!';
                    setTimeout(() => { copyBtn.textContent = 'Копировать'; }, 1500);
                    showCopyToast('Скопировано', 'Документ');
                });
            };
        }
        return modalEl;
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalEl && modalEl.style.display === 'flex') {
            modalEl.style.display = 'none';
        }
    });

    function initFileCard(card) {
        if (!CFG.ENABLE_FILE_READER) return;
        if (!card.isConnected || card.dataset.readerAttached === 'true') return;

        const textLen = card.textContent ? card.textContent.trim().length : 0;
        if (textLen < 30) return;

        card.dataset.readerAttached = 'true';

        const titleNode = card.querySelector('[class*="title"], [class*="name"], span');
        const filename = titleNode ? titleNode.textContent.trim() : 'Документ';

        const readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.textContent = 'Просмотр';
        readBtn.style.cssText = `
            margin-left: auto; margin-right: 8px; background: #2b2d31; color: #8ab4f8;
            border: 1px solid #3c4043; border-radius: 4px; padding: 2px 8px;
            font-size: 11px; cursor: pointer; z-index: 10; flex-shrink: 0;
        `;

        readBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            const modal = ensureModal();

            const prevDisplay = readBtn.style.display;
            readBtn.style.display = 'none';
            const rawContent = (card.innerText || card.textContent || '').trim();
            readBtn.style.display = prevDisplay;

            modal.querySelector('#ai-modal-title').textContent = filename;
            modal.querySelector('#ai-modal-text').value = rawContent;
            modal.style.display = 'flex';
        });

        const footer = card.querySelector('[class*="footer"], [class*="bottom"], [class*="info"]') || card;
        footer.appendChild(readBtn);
    }

    /* ---------------- 7. ОПЦИОНАЛЬНАЯ ЗАМОРОЗКА СТАРЫХ ХОДОВ ---------------- */
    let lastUrlKey = '';
    let userExpandedAll = false;
    let userExtraVisible = 0;

    function updateTurnWindow() {
        const banner = document.getElementById('ai-frozen-banner');
        if (CFG.MAX_VISIBLE_TURNS <= 0 || userExpandedAll) {
            if (banner) banner.remove();
            const frozen = document.querySelectorAll('ms-chat-turn.ai-turn-frozen');
            for (let i = 0; i < frozen.length; i++) frozen[i].classList.remove('ai-turn-frozen');
            return;
        }

        const turns = document.querySelectorAll('ms-chat-turn');
        const keep = CFG.MAX_VISIBLE_TURNS + userExtraVisible;
        const hideCount = turns.length - keep;

        if (hideCount <= 0) {
            if (banner) banner.remove();
            for (let i = 0; i < turns.length; i++) turns[i].classList.remove('ai-turn-frozen');
            return;
        }

        for (let i = 0; i < turns.length; i++) {
            if (i < hideCount) turns[i].classList.add('ai-turn-frozen');
            else turns[i].classList.remove('ai-turn-frozen');
        }

        const firstTurn = turns[0];
        const parent = firstTurn.parentElement;
        if (!parent) return;

        let b = banner;
        if (!b) {
            b = document.createElement('div');
            b.id = 'ai-frozen-banner';
            const fText = document.createElement('span');
            fText.className = 'ai-frozen-text';
            const fActions = document.createElement('div');
            fActions.className = 'ai-frozen-actions';
            const btnMore = document.createElement('button');
            btnMore.type = 'button';
            btnMore.dataset.act = 'more';
            btnMore.textContent = '+10 сообщений';
            const btnAll = document.createElement('button');
            btnAll.type = 'button';
            btnAll.dataset.act = 'all';
            btnAll.textContent = 'Показать все';
            fActions.append(btnMore, btnAll);
            b.append(fText, fActions);
            b.addEventListener('click', (ev) => {
                const actBtn = ev.target.closest('button[data-act]');
                if (!actBtn) return;
                if (actBtn.dataset.act === 'more') {
                    userExtraVisible += 10;
                    updateTurnWindow();
                } else if (actBtn.dataset.act === 'all') {
                    userExpandedAll = true;
                    updateTurnWindow();
                }
            });
            parent.insertBefore(b, firstTurn);
        } else if (b.parentElement !== parent) {
            parent.insertBefore(b, firstTurn);
        }

        const textSpan = b.querySelector('.ai-frozen-text');
        if (textSpan) {
            textSpan.textContent = `Скрыто старых сообщений для ускорения: ${hideCount}`;
        }
    }

    /* ---------------- 8. ПЕРЕХВАТ ПЛАШЕК И ОПТИМИЗИРОВАННЫЙ OBSERVER ---------------- */
    const SNACK_SELECTOR = 'snack-bar-container, mat-snack-bar-container, .mat-mdc-snack-bar-container, simple-snack-bar, .mat-mdc-simple-snack-bar, [class*="snack-bar"], [class*="snackbar"]';
    const pendingCodeBlocks = new Set();
    const pendingFileCards = new Set();
    const pendingBlockquotes = new Set();
    const pendingThinkingPanels = new Set();
    const pendingThoughtChecks = new Set();
    let turnsDirty = false;
    let sysPromptDirty = false;
    let thinkingDirty = false;
    let flushScheduled = false;

    function isThoughtChunkActive(chunk) {
        if (!chunk || !chunk.isConnected) return false;
        if (chunk.querySelector('.thinking-shimmer')) return true;
        const titleEl = chunk.querySelector('mat-panel-title');
        return titleEl ? /\bThinking\b/.test((titleEl.textContent || '').trim()) : false;
    }

    function triggerThoughtFinished(chunk) {
        if (!chunk || !chunk.isConnected) return;
        chunk.dataset.aiWasThinking = 'done';
        clearTimeout(chunk._aiThoughtEnterTimer);
        chunk.classList.remove('ai-thought-entering', 'ai-thought-just-finished');
        if (chunk._aiThoughtObs) {
            chunk._aiThoughtObs.disconnect();
            chunk._aiThoughtObs = null;
        }
        requestAnimationFrame(() => {
            if (!chunk.isConnected) return;
            chunk.classList.add('ai-thought-just-finished');
            clearTimeout(chunk._aiThoughtDoneTimer);
            chunk._aiThoughtDoneTimer = setTimeout(() => {
                if (chunk.isConnected) chunk.classList.remove('ai-thought-just-finished');
            }, 1150);
        });
    }

    function checkThoughtChunkState(chunk) {
        if (!CFG.ENHANCE_THOUGHT_PANEL || !chunk || !chunk.isConnected) return;
        if (!chunk.querySelector('mat-expansion-panel-header')) return;

        const thinking = isThoughtChunkActive(chunk);

        if (!chunk.dataset.aiThoughtEntered) {
            chunk.dataset.aiThoughtEntered = '1';
            if (thinking) {
                chunk.classList.add('ai-thought-entering');
                clearTimeout(chunk._aiThoughtEnterTimer);
                chunk._aiThoughtEnterTimer = setTimeout(() => {
                    if (chunk.isConnected) chunk.classList.remove('ai-thought-entering');
                }, 740);
            }
        }

        if (thinking) {
            chunk.dataset.aiWasThinking = '1';
            if (!chunk._aiThoughtObs) {
                const obs = new MutationObserver(() => {
                    if (!chunk.isConnected) {
                        obs.disconnect();
                        chunk._aiThoughtObs = null;
                        return;
                    }
                    if (!isThoughtChunkActive(chunk) && chunk.dataset.aiWasThinking === '1') {
                        triggerThoughtFinished(chunk);
                    }
                });
                obs.observe(chunk, {
                    childList: true,
                    subtree: true,
                    characterData: true,
                    attributes: true,
                    attributeFilter: ['class']
                });
                chunk._aiThoughtObs = obs;
            }
        } else if (chunk.dataset.aiWasThinking === '1') {
            triggerThoughtFinished(chunk);
        }
    }

    function handleNativeToast(el) {
        if (!CFG.COPY_ANIMATIONS || !el.isConnected) return;
        if (el.id === 'ai-toast-stack' || el.closest('#ai-toast-stack')) return;

        const text = (el.textContent || '').trim();
        if (!text || !/\bcopied\b|скопировано/i.test(text)) return;

        const rootSnack = el.closest('mat-snack-bar-container, snack-bar-container') || el;
        rootSnack.classList.add('ai-native-toast-hidden');

        if (rootSnack.dataset.aiToastHandled === '1') return;
        rootSnack.dataset.aiToastHandled = '1';

        const now = performance.now();
        const modelMatch = text.match(/^Copied\s+(.+?)\s+to\s+clipboard$/i);

        if (now - lastManualCopy.at < 500 && !lastManualCopy.matchedNative) {
            lastManualCopy.matchedNative = true;
            if (modelMatch && modelMatch[1] && lastManualCopy.toastRef && !lastManualCopy.toastRef.removed) {
                if (lastManualCopy.toastRef.badgeEl) {
                    lastManualCopy.toastRef.badgeEl.textContent = modelMatch[1];
                }
            }
            return;
        }

        if (modelMatch && modelMatch[1]) {
            showCopyToast('Скопировано', modelMatch[1]);
        } else if (text.toLowerCase().includes('markdown')) {
            showCopyToast('Скопировано', 'Markdown');
        } else {
            showCopyToast('Скопировано', 'Буфер');
        }
    }

    function processCodeBlock(block) {
        if (!CFG.AUTO_COLLAPSE_CODE || !block.isConnected) return;
        if (block.dataset.userManuallyOpened === 'true' || block.dataset.autoCollapsedDone === 'true') return;

        const btn = block.querySelector('button[data-test-id="expand-icon-button"]');
        if (!btn) return;

        const icon = btn.querySelector('span, mat-icon');
        if (!icon) return;

        const iconText = icon.textContent.trim();
        if (iconText === 'expand_less') {
            block.dataset.autoCollapsedDone = 'true';
            btn.click();
        } else if (iconText === 'expand_more') {
            block.dataset.autoCollapsedDone = 'true';
        }
    }

    function flushQueue() {
        flushScheduled = false;

        const curUrlKey = location.pathname + location.search;
        if (curUrlKey !== lastUrlKey) {
            lastUrlKey = curUrlKey;
            userExpandedAll = false;
            userExtraVisible = 0;
            turnsDirty = true;
            sysPromptDirty = true;
            thinkingDirty = true;

            tokenProbeState.lastData = null;
            tokenProbeState.retries = 0;
            tokenProbeState.draftTokens = 0;
            observedTokenHost = null;
            lastNativeTokenSig = '';
            if (tokenHostObserver) {
                tokenHostObserver.disconnect();
                tokenHostObserver = null;
            }
            const oldBadge = document.getElementById('ai-fixed-token-badge');
            if (oldBadge) oldBadge.remove();
            document.querySelector('ms-token-count')?.classList.remove('ai-has-token-fix');
            ensureTokenHostObserver();
            scheduleTokenProbe(900);
        }

        if (pendingFileCards.size > 0) {
            pendingFileCards.forEach(initFileCard);
            pendingFileCards.clear();
        }

        if (pendingBlockquotes.size > 0) {
            pendingBlockquotes.forEach(processBlockquote);
            pendingBlockquotes.clear();
        }

        if (pendingCodeBlocks.size > 0) {
            let processed = 0;
            for (const block of pendingCodeBlocks) {
                pendingCodeBlocks.delete(block);
                processCodeBlock(block);
                processed++;
                if (processed >= 6) break;
            }
            if (pendingCodeBlocks.size > 0) {
                scheduleFlush();
            }
        }

        if (turnsDirty) {
            turnsDirty = false;
            updateTurnWindow();
            syncDraftTokens();
        }

        if (sysPromptDirty) {
            sysPromptDirty = false;
            syncSystemPromptCard();
        }

        if (thinkingDirty) {
            thinkingDirty = false;
            ensureThinkingTriggerObserver();
        }

        if (pendingThinkingPanels.size > 0) {
            pendingThinkingPanels.forEach(enhanceThinkingPanel);
            pendingThinkingPanels.clear();
        }

        if (pendingThoughtChecks.size > 0) {
            pendingThoughtChecks.forEach(checkThoughtChunkState);
            pendingThoughtChecks.clear();
        }
    }

    function scheduleFlush() {
        if (flushScheduled) return;
        flushScheduled = true;
        requestAnimationFrame(flushQueue);
    }

    function startObserver() {
        injectStyles();

        if (CFG.ENHANCE_THOUGHT_PANEL && document.body) {
            document.body.classList.add('ai-enhance-thoughts');
        }

        document.querySelectorAll('ms-code-block').forEach(b => pendingCodeBlocks.add(b));
        document.querySelectorAll('ms-file-chunk').forEach(f => pendingFileCards.add(f));
        if (CFG.COPY_BLOCKQUOTE_BUTTON) {
            document.querySelectorAll('ms-chat-turn blockquote, ms-cmark-node blockquote').forEach(bq => pendingBlockquotes.add(bq));
        }
        if (CFG.ENHANCE_THOUGHT_PANEL) {
            document.querySelectorAll('ms-thought-chunk').forEach(tc => pendingThoughtChecks.add(tc));
        }
        if (CFG.MAX_VISIBLE_TURNS > 0) turnsDirty = true;
        if (CFG.SHOW_SYSTEM_PROMPT_TITLE) sysPromptDirty = true;
        if (CFG.ENHANCE_THINKING_LEVEL) thinkingDirty = true;
        scheduleFlush();

        if (CFG.FIX_TOKEN_COUNT) {
            ensureTokenHostObserver();
        }

        const observer = new MutationObserver((mutations) => {
            let hasWork = false;
            const skipTargetCache = new WeakMap();

            for (let i = 0; i < mutations.length; i++) {
                const m = mutations[i];
                if (m.type !== 'childList' || m.addedNodes.length === 0) continue;

                const targetEl = m.target && m.target.nodeType === 1 ? m.target : null;
                if (targetEl) {
                    let shouldSkip = skipTargetCache.get(targetEl);
                    if (shouldSkip === undefined) {
                        shouldSkip = Boolean(targetEl.closest(
                            'ms-code-block pre, ms-code-block code, pre.ai-md-code-pre, ' +
                            '.ai-md-fallback-view, .ai-bq-copy-btn, #ai-fixed-token-badge, ' +
                            '.ai-sys-title-wrap, .ai-think-trigger-ui, .ai-think-opt-meter, .ai-think-opt-check'
                        ));
                        skipTargetCache.set(targetEl, shouldSkip);
                    }
                    if (shouldSkip) continue;
                    if (CFG.COPY_ANIMATIONS) {
                        const snack = targetEl.closest(SNACK_SELECTOR);
                        if (snack) handleNativeToast(snack);
                    }
                    if (CFG.FIX_TOKEN_COUNT && targetEl.closest('.cdk-overlay-container')) {
                        const tokTip = targetEl.closest('.token-count-tooltip') || targetEl.querySelector('.token-count-tooltip');
                        if (tokTip) parseTokenTooltip(tokTip);
                    }
                    if (CFG.ENHANCE_THINKING_LEVEL && targetEl.closest('.cdk-overlay-container')) {
                        const selPanel = targetEl.closest('.mat-mdc-select-panel, [role="listbox"]') || targetEl.querySelector('.mat-mdc-select-panel, [role="listbox"]');
                        if (selPanel && selPanel.dataset.aiThinkPanelDone !== '1') {
                            pendingThinkingPanels.add(selPanel);
                            hasWork = true;
                        }
                    }
                    if (CFG.ENHANCE_THOUGHT_PANEL) {
                        const pTc = targetEl.closest('ms-thought-chunk');
                        if (pTc) {
                            pendingThoughtChecks.add(pTc);
                            hasWork = true;
                        }
                    }
                    if (!targetEl.closest('ms-chat-turn')) {
                        if (CFG.SHOW_SYSTEM_PROMPT_TITLE && targetEl.closest('[data-ai-sys-card="1"], ms-run-settings, ms-system-instructions, ms-system-instructions-panel, aside')) {
                            sysPromptDirty = true;
                            hasWork = true;
                        }
                        if (CFG.ENHANCE_THINKING_LEVEL && targetEl.closest('ms-run-settings, aside, [class*="settings"]')) {
                            thinkingDirty = true;
                            hasWork = true;
                        }
                    }
                }

                for (let j = 0; j < m.addedNodes.length; j++) {
                    const node = m.addedNodes[j];

                    if (node.nodeType !== 1) {
                        if (node.nodeType === 3 && targetEl) {
                            const btn = targetEl.parentElement;
                            if (btn && btn.getAttribute('data-test-id') === 'expand-icon-button') {
                                const codeBlock = btn.closest('ms-code-block');
                                if (codeBlock && codeBlock.dataset.autoCollapsedDone !== 'true') {
                                    pendingCodeBlocks.add(codeBlock);
                                    hasWork = true;
                                }
                            }
                            if (CFG.COPY_BLOCKQUOTE_BUTTON) {
                                const pBq = targetEl.closest('blockquote');
                                if (pBq && !pBq.querySelector(':scope > .ai-bq-copy-btn')) {
                                    pendingBlockquotes.add(pBq);
                                    hasWork = true;
                                }
                            }
                            if (CFG.ENHANCE_THOUGHT_PANEL) {
                                const pTc = targetEl.closest('ms-thought-chunk');
                                if (pTc) {
                                    pendingThoughtChecks.add(pTc);
                                    hasWork = true;
                                }
                            }
                        }
                        continue;
                    }

                    if (node.classList && (
                        node.classList.contains('ai-bq-copy-btn') ||
                        node.classList.contains('ai-sys-title-wrap') ||
                        node.classList.contains('ai-think-trigger-ui') ||
                        node.classList.contains('ai-think-hover-pill') ||
                        node.classList.contains('ai-think-opt-meter') ||
                        node.classList.contains('ai-think-opt-check')
                    )) continue;
                    if (node.id === 'ai-fixed-token-badge') continue;

                    const tag = node.tagName;
                    if (CFG.ENHANCE_THOUGHT_PANEL && tag === 'MS-THOUGHT-CHUNK') {
                        pendingThoughtChecks.add(node);
                        hasWork = true;
                    }

                    if (tag === 'MS-CODE-BLOCK') {
                        pendingCodeBlocks.add(node);
                        hasWork = true;
                    } else if (tag === 'MS-FILE-CHUNK') {
                        pendingFileCards.add(node);
                        hasWork = true;
                    } else if (tag === 'BLOCKQUOTE') {
                        if (CFG.COPY_BLOCKQUOTE_BUTTON) {
                            pendingBlockquotes.add(node);
                            hasWork = true;
                        }
                    } else if (tag === 'MS-CHAT-TURN') {
                        if (CFG.MAX_VISIBLE_TURNS > 0) turnsDirty = true;
                        node.querySelectorAll('ms-code-block').forEach(b => pendingCodeBlocks.add(b));
                        node.querySelectorAll('ms-file-chunk').forEach(f => pendingFileCards.add(f));
                        if (CFG.COPY_BLOCKQUOTE_BUTTON) {
                            node.querySelectorAll('blockquote').forEach(bq => pendingBlockquotes.add(bq));
                        }
                        if (CFG.ENHANCE_THOUGHT_PANEL) {
                            node.querySelectorAll('ms-thought-chunk').forEach(tc => pendingThoughtChecks.add(tc));
                        }
                        hasWork = true;
                        if (CFG.FIX_TOKEN_COUNT) {
                            setTimeout(syncDraftTokens, 150);
                            scheduleTokenProbe(1200);
                        }
                    } else if (tag === 'MS-TOKEN-COUNT') {
                        if (CFG.FIX_TOKEN_COUNT) {
                            ensureTokenHostObserver();
                            renderTokenFixBadge();
                            scheduleTokenProbe(600);
                        }
                    } else if (!node.closest('ms-chat-turn')) {
                        if (CFG.COPY_ANIMATIONS) {
                            if (node.matches(SNACK_SELECTOR)) {
                                handleNativeToast(node);
                            } else {
                                const innerSnacks = node.querySelectorAll(SNACK_SELECTOR);
                                for (let s = 0; s < innerSnacks.length; s++) handleNativeToast(innerSnacks[s]);
                            }
                        }
                        if (CFG.FIX_TOKEN_COUNT) {
                            const tokTip = node.matches('.token-count-tooltip') ? node : node.querySelector('.token-count-tooltip');
                            if (tokTip) parseTokenTooltip(tokTip);
                            if (node.querySelector('ms-token-count')) {
                                ensureTokenHostObserver();
                                renderTokenFixBadge();
                                scheduleTokenProbe(600);
                            }
                        }
                        if (CFG.ENHANCE_THINKING_LEVEL) {
                            const selPanel = node.matches('.mat-mdc-select-panel, [role="listbox"]')
                                ? node
                                : node.querySelector('.mat-mdc-select-panel, [role="listbox"]');
                            if (selPanel && selPanel.dataset.aiThinkPanelDone !== '1') {
                                pendingThinkingPanels.add(selPanel);
                                hasWork = true;
                            }

                            if (
                                tag === 'MS-RUN-SETTINGS' || tag === 'MAT-SELECT' ||
                                (node.firstElementChild && node.querySelector('mat-select, [role="combobox"]'))
                            ) {
                                thinkingDirty = true;
                                hasWork = true;
                            }
                        }
                        if (CFG.SHOW_SYSTEM_PROMPT_TITLE) {
                            if (
                                tag === 'MS-RUN-SETTINGS' || tag === 'MS-SYSTEM-INSTRUCTIONS' ||
                                tag === 'MS-SYSTEM-INSTRUCTIONS-PANEL' || tag === 'MS-SYSTEM-INSTRUCTIONS-CARD' ||
                                node.matches('button[data-test-system-instructions-card], .system-instructions-card') ||
                                (node.firstElementChild && node.querySelector('button[data-test-system-instructions-card], .system-instructions-card, textarea[placeholder*="Optional tone" i]'))
                            ) {
                                sysPromptDirty = true;
                                hasWork = true;
                            }
                        }
                    }

                    if (
                        tag === 'DIV' || tag === 'SECTION' || tag === 'MAIN' ||
                        tag === 'MS-CHAT-SESSION' || tag === 'MS-PROMPT-RENDERER' || tag === 'MS-CHUNK-EDITOR' ||
                        tag === 'MS-PROMPT-CHUNK' || tag === 'MS-TEXT-CHUNK' || tag === 'MS-THOUGHT-CHUNK' || tag === 'MS-CMARK-NODE'
                    ) {
                        const codes = node.querySelectorAll('ms-code-block');
                        for (let k = 0; k < codes.length; k++) pendingCodeBlocks.add(codes[k]);
                        const files = node.querySelectorAll('ms-file-chunk');
                        for (let k = 0; k < files.length; k++) pendingFileCards.add(files[k]);
                        if (CFG.COPY_BLOCKQUOTE_BUTTON) {
                            const bqs = node.querySelectorAll('blockquote');
                            for (let k = 0; k < bqs.length; k++) pendingBlockquotes.add(bqs[k]);
                        }
                        if (CFG.ENHANCE_THOUGHT_PANEL) {
                            const tcs = node.querySelectorAll('ms-thought-chunk');
                            for (let k = 0; k < tcs.length; k++) pendingThoughtChecks.add(tcs[k]);
                            if (tag === 'MS-TEXT-CHUNK') {
                                const turn = node.closest('ms-chat-turn');
                                const tc = turn?.querySelector('ms-thought-chunk');
                                if (tc) pendingThoughtChecks.add(tc);
                            }
                            if (tcs.length) hasWork = true;
                        }
                        if (codes.length || files.length || (CFG.COPY_BLOCKQUOTE_BUTTON && pendingBlockquotes.size > 0)) hasWork = true;
                        if (CFG.MAX_VISIBLE_TURNS > 0 && node.querySelector('ms-chat-turn')) {
                            turnsDirty = true;
                            hasWork = true;
                        }
                    } else if (tag !== 'MS-CODE-BLOCK' && tag !== 'MS-FILE-CHUNK' && tag !== 'MS-CHAT-TURN' && tag !== 'BLOCKQUOTE') {
                        if (CFG.AUTO_COLLAPSE_CODE) {
                            const pCode = node.closest('ms-code-block');
                            if (pCode && pCode.dataset.autoCollapsedDone !== 'true' && pCode.dataset.userManuallyOpened !== 'true') {
                                pendingCodeBlocks.add(pCode);
                                hasWork = true;
                            }
                        }
                        if (CFG.ENABLE_FILE_READER) {
                            const pFile = node.closest('ms-file-chunk');
                            if (pFile && pFile.dataset.readerAttached !== 'true') {
                                pendingFileCards.add(pFile);
                                hasWork = true;
                            }
                        }
                        if (CFG.COPY_BLOCKQUOTE_BUTTON) {
                            if (node.firstElementChild) {
                                const innerBqs = node.querySelectorAll('blockquote');
                                for (let k = 0; k < innerBqs.length; k++) {
                                    pendingBlockquotes.add(innerBqs[k]);
                                    hasWork = true;
                                }
                            }
                            const pBq = node.closest('blockquote');
                            if (pBq) {
                                pendingBlockquotes.add(pBq);
                                hasWork = true;
                            }
                        }
                        if (CFG.ENHANCE_THOUGHT_PANEL) {
                            const pTc = node.closest('ms-thought-chunk');
                            if (pTc) {
                                pendingThoughtChecks.add(pTc);
                                hasWork = true;
                            }
                        }
                    }
                }
            }

            if (hasWork) scheduleFlush();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    if (document.body) {
        startObserver();
    } else {
        document.addEventListener('DOMContentLoaded', startObserver, { once: true });
    }

    /* ---------------- 9. АВТОНОМНОЕ ВОССТАНОВЛЕНИЕ СЫРОГО MARKDOWN НА ДЛИННЫХ ОТВЕТАХ ---------------- */
    (function initRawMarkdownFix() {
        const RAW_MD_CSS = `
            ms-text-chunk.ai-has-raw-md-fix {
                display: block !important;
                font-size: 0 !important;
                line-height: 0 !important;
            }

            ms-text-chunk.ai-has-raw-md-fix > :not(.ai-md-fallback-view) {
                display: none !important;
            }

            .ai-md-fallback-view {
                display: block !important;
                visibility: visible !important;
                opacity: 1 !important;
                height: auto !important;
                max-height: none !important;
                overflow: visible !important;
                font-size: 14px !important;
                line-height: 1.62 !important;
                color: #e3e3e3 !important;
                white-space: normal !important;
                word-break: break-word !important;
            }

            .ai-md-fallback-view > :first-child { margin-top: 0 !important; }
            .ai-md-fallback-view > :last-child  { margin-bottom: 0 !important; }

            .ai-md-fallback-view p {
                margin: 0 0 10px 0 !important;
            }

            .ai-md-fallback-view h1,
            .ai-md-fallback-view h2,
            .ai-md-fallback-view h3,
            .ai-md-fallback-view h4,
            .ai-md-fallback-view h5,
            .ai-md-fallback-view h6 {
                color: #f3f4f6 !important;
                font-weight: 600 !important;
                line-height: 1.35 !important;
                margin: 18px 0 8px 0 !important;
            }

            .ai-md-fallback-view h1 { font-size: 1.45em !important; }
            .ai-md-fallback-view h2 { font-size: 1.28em !important; }
            .ai-md-fallback-view h3 { font-size: 1.15em !important; }
            .ai-md-fallback-view h4 { font-size: 1.05em !important; }
            .ai-md-fallback-view h5,
            .ai-md-fallback-view h6 { font-size: 0.98em !important; color: #d6dae2 !important; }

            .ai-md-fallback-view strong {
                font-weight: 600 !important;
                color: #f4f6f8 !important;
            }

            .ai-md-fallback-view em { font-style: italic !important; }
            .ai-md-fallback-view del { opacity: 0.72 !important; }

            .ai-md-fallback-view hr {
                border: none !important;
                border-top: 1px solid rgba(255, 255, 255, 0.12) !important;
                margin: 16px 0 !important;
            }

            .ai-md-fallback-view ul,
            .ai-md-fallback-view ol {
                margin: 6px 0 10px 0 !important;
                padding-left: 22px !important;
            }

            .ai-md-fallback-view li { margin: 4px 0 !important; }
            .ai-md-fallback-view li > ul,
            .ai-md-fallback-view li > ol { margin: 4px 0 !important; }

            .ai-md-fallback-view blockquote {
                margin: 10px 0 !important;
                padding: 10px 14px !important;
                border-left: 3px solid rgba(138, 180, 248, 0.45) !important;
                background: rgba(138, 180, 248, 0.055) !important;
                border-radius: 0 8px 8px 0 !important;
            }

            .ai-md-fallback-view a {
                color: #8ab4f8 !important;
                text-decoration: underline !important;
                text-underline-offset: 2px !important;
            }

            .ai-md-fallback-view code:not(pre code) {
                font-family: Consolas, 'JetBrains Mono', 'Fira Code', monospace !important;
                font-size: 0.88em !important;
                background: rgba(255, 255, 255, 0.08) !important;
                border: 1px solid rgba(255, 255, 255, 0.09) !important;
                color: #e2e8f0 !important;
                padding: 1px 5px !important;
                border-radius: 5px !important;
            }

            .ai-md-table-wrap {
                overflow-x: auto !important;
                margin: 10px 0 !important;
                border: 1px solid rgba(255, 255, 255, 0.1) !important;
                border-radius: 8px !important;
            }

            .ai-md-fallback-view table {
                width: 100% !important;
                border-collapse: collapse !important;
                font-size: 13px !important;
            }

            .ai-md-fallback-view th,
            .ai-md-fallback-view td {
                padding: 7px 11px !important;
                border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
                border-right: 1px solid rgba(255, 255, 255, 0.06) !important;
                text-align: left !important;
            }

            .ai-md-fallback-view th {
                background: rgba(255, 255, 255, 0.05) !important;
                font-weight: 600 !important;
                color: #f1f3f4 !important;
            }

            .ai-md-fallback-view tr:last-child td { border-bottom: none !important; }

            .ai-md-code {
                margin: 10px 0 !important;
                border: 1px solid rgba(255, 255, 255, 0.1) !important;
                border-radius: 10px !important;
                background: #141518 !important;
                overflow: hidden !important;
            }

            .ai-md-code-head {
                display: flex !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 10px !important;
                padding: 6px 10px 6px 12px !important;
                background: #1e2025 !important;
                border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
                font-size: 12px !important;
                color: #9aa0a6 !important;
                user-select: none !important;
            }

            .ai-md-code.is-collapsed .ai-md-code-head {
                border-bottom-color: transparent !important;
            }

            .ai-md-code-lang {
                font-family: Consolas, 'JetBrains Mono', monospace !important;
                font-size: 11.5px !important;
                color: #c4c7c5 !important;
            }

            .ai-md-code-actions {
                display: inline-flex !important;
                align-items: center !important;
                gap: 4px !important;
            }

            .ai-md-code-btn {
                display: inline-flex !important;
                align-items: center !important;
                background: transparent !important;
                border: 1px solid transparent !important;
                border-radius: 6px !important;
                color: #9aa0a6 !important;
                padding: 3px 8px !important;
                font-size: 11.5px !important;
                cursor: pointer !important;
                transition: background-color 0.15s ease, color 0.15s ease !important;
            }

            .ai-md-code-btn:hover {
                background: rgba(255, 255, 255, 0.08) !important;
                color: #e8eaed !important;
            }

            .ai-md-code-btn.is-copied { color: #4ade80 !important; }

            .ai-md-code-pre {
                contain: layout style paint !important;
                margin: 0 !important;
                padding: 12px 14px !important;
                max-height: 450px !important;
                overflow: auto !important;
                font-family: Consolas, 'JetBrains Mono', 'Fira Code', monospace !important;
                font-size: 13px !important;
                line-height: 1.5 !important;
                color: #e2e8f0 !important;
                white-space: pre !important;
                tab-size: 4 !important;
            }

            .ai-md-code.is-collapsed .ai-md-code-pre { display: none !important; }
        `;

        const RE_FENCE_START = /^[ \t]*(`{3,}|~{3,})([^\n]*)$/;
        const RE_BLANK       = /^[ \t]*$/;
        const RE_HR          = /^[ \t]*(?:---|\*\*\*|___)[ \t]*$/;
        const RE_HEADING     = /^[ \t]*(#{1,6})[ \t]+(.+?)[ \t]*#*$/;
        const RE_QUOTE       = /^[ \t]*>[ \t]?/;
        const RE_LIST        = /^([ \t]*)([-*+]|\d+\.)[ \t]+(.+)$/;
        const RE_TABLE_SEP   = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;
        const INLINE_RE_SRC  = '\\u0000MDC(\\d+)\\u0000|\\[([^\\]\\n]+)\\]\\((https?:\\/\\/[^\\s)]+)\\)|\\*\\*\\*([^*\\n]+?)\\*\\*\\*|\\*\\*([^*\\n]+?)\\*\\*|__([^_\\n]+?)__|~~([^~\\n]+?)~~|(^|[\\s(>\\[,;:])\\*([^*\\n]+?)\\*(?=[\\s).,;:<\\]!?]|$)|(^|[\\s(>\\[,;:])_([^_\\n]+?)_(?=[\\s).,;:<\\]!?]|$)';

        function injectRawMdStyles() {
            if (document.getElementById('ai-studio-raw-md-styles')) return;
            const target = document.head || document.documentElement;
            if (!target) {
                requestAnimationFrame(injectRawMdStyles);
                return;
            }
            const st = document.createElement('style');
            st.id = 'ai-studio-raw-md-styles';
            st.textContent = RAW_MD_CSS;
            target.appendChild(st);
        }

        // Линейный O(N) разбор инлайн-кода без backtracking на непарных бэктиках
        function extractInlineCodeLinear(rawText, codeTokens) {
            const s = String(rawText || '');
            if (!s.includes('`')) return s;

            let out = '';
            let i = 0;
            const len = s.length;

            while (i < len) {
                if (s[i] !== '`') {
                    const next = s.indexOf('`', i);
                    if (next === -1) {
                        out += s.slice(i);
                        break;
                    }
                    out += s.slice(i, next);
                    i = next;
                }

                let tickLen = 0;
                while (i + tickLen < len && s[i + tickLen] === '`') tickLen++;
                const closeSeq = '`'.repeat(tickLen);
                const nlLimit = s.indexOf('\n', i + tickLen);

                let searchFrom = i + tickLen;
                let closeIdx = -1;
                while (searchFrom < len) {
                    const cand = s.indexOf(closeSeq, searchFrom);
                    if (cand === -1 || (nlLimit !== -1 && cand > nlLimit)) break;
                    const after = cand + tickLen;
                    if (s[cand - 1] !== '`' && (after >= len || s[after] !== '`')) {
                        closeIdx = cand;
                        break;
                    }
                    searchFrom = cand + 1;
                    while (searchFrom < len && s[searchFrom] === '`') searchFrom++;
                }

                if (closeIdx !== -1) {
                    const idx = codeTokens.length;
                    codeTokens.push(s.slice(i + tickLen, closeIdx).trim());
                    out += `\u0000MDC${idx}\u0000`;
                    i = closeIdx + tickLen;
                } else {
                    out += closeSeq;
                    i += tickLen;
                }
            }

            return out;
        }

        function appendInlineRuns(parent, s, codeTokens, depth) {
            if (!s) return;
            if (depth >= 5) {
                parent.appendChild(document.createTextNode(
                    codeTokens.length ? s.replace(/\u0000MDC(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || '') : s
                ));
                return;
            }

            const re = new RegExp(INLINE_RE_SRC, 'g');
            let lastPos = 0;
            let m;

            while ((m = re.exec(s)) !== null) {
                if (m.index > lastPos) {
                    parent.appendChild(document.createTextNode(s.slice(lastPos, m.index)));
                }

                if (m[1] !== undefined) {
                    const codeEl = document.createElement('code');
                    codeEl.textContent = codeTokens[Number(m[1])] || '';
                    parent.appendChild(codeEl);
                } else if (m[2] !== undefined) {
                    const a = document.createElement('a');
                    a.href = m[3];
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    appendInlineRuns(a, m[2], codeTokens, depth + 1);
                    parent.appendChild(a);
                } else if (m[4] !== undefined) {
                    const strong = document.createElement('strong');
                    const em = document.createElement('em');
                    appendInlineRuns(em, m[4], codeTokens, depth + 1);
                    strong.appendChild(em);
                    parent.appendChild(strong);
                } else if (m[5] !== undefined || m[6] !== undefined) {
                    const strong = document.createElement('strong');
                    appendInlineRuns(strong, m[5] !== undefined ? m[5] : m[6], codeTokens, depth + 1);
                    parent.appendChild(strong);
                } else if (m[7] !== undefined) {
                    const del = document.createElement('del');
                    appendInlineRuns(del, m[7], codeTokens, depth + 1);
                    parent.appendChild(del);
                } else if (m[9] !== undefined || m[11] !== undefined) {
                    const prefix = m[9] !== undefined ? m[8] : m[10];
                    const inner = m[9] !== undefined ? m[9] : m[11];
                    if (prefix) parent.appendChild(document.createTextNode(prefix));
                    const em = document.createElement('em');
                    appendInlineRuns(em, inner, codeTokens, depth + 1);
                    parent.appendChild(em);
                }

                lastPos = re.lastIndex;
            }

            if (lastPos < s.length) {
                parent.appendChild(document.createTextNode(s.slice(lastPos)));
            }
        }

        function appendInlineMdDom(parent, rawText) {
            const str = String(rawText || '');
            if (!str) return;
            if (str.length > 6000) {
                parent.appendChild(document.createTextNode(str));
                return;
            }
            const codeTokens = [];
            const work = extractInlineCodeLinear(str, codeTokens);
            appendInlineRuns(parent, work, codeTokens, 0);
        }

        function isFenceClose(line, ch, len) {
            const t = line.trim();
            if (t.length < len) return false;
            for (let k = 0; k < t.length; k++) {
                if (t[k] !== ch) return false;
            }
            return true;
        }

        function isTableSeparator(line) {
            return RE_TABLE_SEP.test(line);
        }

        function splitTableRow(line) {
            return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
        }

        function isParagraphStopLine(lines, idx) {
            const ln = lines[idx];
            return (
                RE_BLANK.test(ln) ||
                RE_FENCE_START.test(ln) ||
                RE_HR.test(ln) ||
                RE_HEADING.test(ln) ||
                RE_QUOTE.test(ln) ||
                RE_LIST.test(ln) ||
                (ln.includes('|') && idx + 1 < lines.length && isTableSeparator(lines[idx + 1]))
            );
        }

        function createCodeBlockEl(idx, lang, codeLines, closed, state) {
            const codeBody = codeLines.join('\n');
            const lineCount = codeLines.length;
            const manualState = state?.blockCollapsed?.get(idx);
            const isCollapsed = manualState !== undefined
                ? manualState
                : (CFG.AUTO_COLLAPSE_CODE && closed && lineCount >= 8);

            const box = document.createElement('div');
            box.className = 'ai-md-code' + (isCollapsed ? ' is-collapsed' : '');
            box.dataset.mdCodeIdx = String(idx);
            box.dataset.lang = lang.toLowerCase();

            const head = document.createElement('div');
            head.className = 'ai-md-code-head';

            const langSpan = document.createElement('span');
            langSpan.className = 'ai-md-code-lang';
            langSpan.textContent = `${lang || 'code'} · ${lineCount} lines`;

            const actions = document.createElement('span');
            actions.className = 'ai-md-code-actions';

            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = 'ai-md-code-btn';
            toggleBtn.dataset.mdAct = 'toggle';
            toggleBtn.textContent = isCollapsed ? 'Развернуть' : 'Свернуть';

            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'ai-md-code-btn';
            copyBtn.dataset.mdAct = 'copy';
            copyBtn.textContent = 'Копировать';

            actions.append(toggleBtn, copyBtn);
            head.append(langSpan, actions);

            const pre = document.createElement('pre');
            pre.className = 'ai-md-code-pre';
            const codeEl = document.createElement('code');
            codeEl.textContent = codeBody;
            pre.appendChild(codeEl);

            box.append(head, pre);
            return box;
        }

        function createParserContext(lines, state, depth, target) {
            return {
                lines,
                state,
                depth,
                target,
                i: 0,
                codeBlockIndex: 0
            };
        }

        function parseNextBlocksDom(ctx, timeBudgetMs) {
            const { lines, state, depth, target } = ctx;
            const listStack = [];
            let topListEl = null;
            const startedAt = timeBudgetMs > 0 ? performance.now() : 0;

            const closeAllLists = () => {
                if (topListEl) {
                    target.appendChild(topListEl);
                    topListEl = null;
                }
                listStack.length = 0;
            };

            while (ctx.i < lines.length) {
                if (timeBudgetMs > 0 && listStack.length === 0 && target.childElementCount > 0 && (performance.now() - startedAt >= timeBudgetMs)) {
                    return false;
                }

                const iterStart = ctx.i;
                const line = lines[ctx.i];

                // 1. Блок кода ```lang ... ```
                const fenceMatch = line.match(RE_FENCE_START);
                if (fenceMatch) {
                    closeAllLists();
                    const fenceChar = fenceMatch[1][0];
                    const fenceLen = fenceMatch[1].length;
                    const lang = (fenceMatch[2] || '').trim().split(/\s+/)[0] || '';
                    const codeLines = [];
                    let closed = false;
                    ctx.i++;

                    while (ctx.i < lines.length) {
                        if (isFenceClose(lines[ctx.i], fenceChar, fenceLen)) {
                            closed = true;
                            ctx.i++;
                            break;
                        }
                        codeLines.push(lines[ctx.i]);
                        ctx.i++;
                    }

                    target.appendChild(createCodeBlockEl(ctx.codeBlockIndex++, lang, codeLines, closed, state));
                    continue;
                }

                // 2. Пустая строка
                if (RE_BLANK.test(line)) {
                    ctx.i++;
                    continue;
                }

                // 3. Разделитель
                if (RE_HR.test(line)) {
                    closeAllLists();
                    target.appendChild(document.createElement('hr'));
                    ctx.i++;
                    continue;
                }

                // 4. Заголовки
                const headMatch = line.match(RE_HEADING);
                if (headMatch) {
                    closeAllLists();
                    const h = document.createElement(`h${headMatch[1].length}`);
                    appendInlineMdDom(h, headMatch[2]);
                    target.appendChild(h);
                    ctx.i++;
                    continue;
                }

                // 5. Цитаты (с защитой глубины рекурсии)
                if (RE_QUOTE.test(line)) {
                    closeAllLists();
                    const bqLines = [];
                    while (ctx.i < lines.length && RE_QUOTE.test(lines[ctx.i])) {
                        bqLines.push(lines[ctx.i].replace(RE_QUOTE, ''));
                        ctx.i++;
                    }
                    const bq = document.createElement('blockquote');
                    if (depth >= 12) {
                        const p = document.createElement('p');
                        for (let k = 0; k < bqLines.length; k++) {
                            if (k > 0) p.appendChild(document.createElement('br'));
                            appendInlineMdDom(p, bqLines[k]);
                        }
                        bq.appendChild(p);
                    } else {
                        const innerCtx = createParserContext(bqLines, state, depth + 1, bq);
                        parseNextBlocksDom(innerCtx, 0);
                    }
                    target.appendChild(bq);
                    continue;
                }

                // 6. Таблицы
                if (line.includes('|') && ctx.i + 1 < lines.length && isTableSeparator(lines[ctx.i + 1])) {
                    closeAllLists();
                    const headers = splitTableRow(line);
                    ctx.i += 2;
                    const rows = [];
                    while (ctx.i < lines.length && lines[ctx.i].includes('|') && !RE_BLANK.test(lines[ctx.i])) {
                        rows.push(splitTableRow(lines[ctx.i]));
                        ctx.i++;
                    }

                    const wrap = document.createElement('div');
                    wrap.className = 'ai-md-table-wrap';
                    const table = document.createElement('table');

                    const thead = document.createElement('thead');
                    const headTr = document.createElement('tr');
                    for (let h = 0; h < headers.length; h++) {
                        const th = document.createElement('th');
                        appendInlineMdDom(th, headers[h]);
                        headTr.appendChild(th);
                    }
                    thead.appendChild(headTr);

                    const tbody = document.createElement('tbody');
                    for (let r = 0; r < rows.length; r++) {
                        const tr = document.createElement('tr');
                        for (let c = 0; c < headers.length; c++) {
                            const td = document.createElement('td');
                            appendInlineMdDom(td, rows[r][c] || '');
                            tr.appendChild(td);
                        }
                        tbody.appendChild(tr);
                    }

                    table.append(thead, tbody);
                    wrap.appendChild(table);
                    target.appendChild(wrap);
                    continue;
                }

                // 7. Списки (с вложенностью, чистые DOM-узлы)
                const listMatch = line.match(RE_LIST);
                if (listMatch) {
                    const indent = listMatch[1].replace(/\t/g, '    ').length;
                    const tag = /^\d+\./.test(listMatch[2]) ? 'ol' : 'ul';

                    while (listStack.length > 0 && listStack[listStack.length - 1].indent > indent) {
                        listStack.pop();
                    }

                    if (listStack.length === 0 || listStack[listStack.length - 1].indent < indent) {
                        const listEl = document.createElement(tag);
                        if (listStack.length === 0) {
                            topListEl = listEl;
                        } else {
                            const parentTop = listStack[listStack.length - 1];
                            (parentTop.lastLi || parentTop.el).appendChild(listEl);
                        }
                        listStack.push({ tag, indent, el: listEl, lastLi: null });
                    } else if (listStack[listStack.length - 1].tag !== tag) {
                        listStack.pop();
                        const listEl = document.createElement(tag);
                        if (listStack.length === 0) {
                            if (topListEl) target.appendChild(topListEl);
                            topListEl = listEl;
                        } else {
                            const parentTop = listStack[listStack.length - 1];
                            (parentTop.lastLi || parentTop.el).appendChild(listEl);
                        }
                        listStack.push({ tag, indent, el: listEl, lastLi: null });
                    }

                    const itemLines = [listMatch[3]];
                    ctx.i++;
                    while (ctx.i < lines.length && !isParagraphStopLine(lines, ctx.i)) {
                        itemLines.push(lines[ctx.i].trim());
                        ctx.i++;
                    }

                    const li = document.createElement('li');
                    for (let k = 0; k < itemLines.length; k++) {
                        if (k > 0) li.appendChild(document.createElement('br'));
                        appendInlineMdDom(li, itemLines[k]);
                    }
                    const curTop = listStack[listStack.length - 1];
                    curTop.el.appendChild(li);
                    curTop.lastLi = li;
                    continue;
                }

                // 8. Обычный абзац
                closeAllLists();
                const paraLines = [];
                while (ctx.i < lines.length && !isParagraphStopLine(lines, ctx.i)) {
                    paraLines.push(lines[ctx.i]);
                    ctx.i++;
                }
                if (paraLines.length) {
                    const p = document.createElement('p');
                    for (let k = 0; k < paraLines.length; k++) {
                        if (k > 0) p.appendChild(document.createElement('br'));
                        appendInlineMdDom(p, paraLines[k]);
                    }
                    target.appendChild(p);
                }

                // Гарантия шага: бесконечный цикл исключён
                if (ctx.i <= iterStart) {
                    const p = document.createElement('p');
                    appendInlineMdDom(p, lines[iterStart]);
                    target.appendChild(p);
                    ctx.i = iterStart + 1;
                }
            }

            closeAllLists();
            return true;
        }

        function isModelChatTurn(turn) {
            if (!turn) return false;
            if (turn.querySelector('[data-turn-role="User"], .user-prompt-container')) return false;
            if (turn.querySelector('[data-turn-role="Model"], .model-prompt-container, ms-thought-chunk')) return true;
            const roleEl = turn.querySelector('.author-label, [data-turn-role]');
            if (roleEl && /model/i.test(roleEl.textContent || '')) return true;
            return Boolean(turn.querySelector('button[aria-label*="Good response" i], button[aria-label*="Bad response" i], button[aria-label*="Rerun" i]'));
        }

        function extractRawMarkdownFromDom(root) {
            let out = '';
            const BLOCK_BR = new Set(['DIV', 'P', 'PRE', 'LI', 'BLOCKQUOTE', 'SECTION', 'ARTICLE']);

            const walk = (node) => {
                if (!node) return;
                if (node.nodeType === 3) {
                    out += node.nodeValue || '';
                    return;
                }
                if (node.nodeType !== 1) return;
                if (node.classList.contains('ai-md-fallback-view')) return;
                const tag = node.tagName;
                if (tag === 'BUTTON' || tag === 'MAT-ICON' || tag === 'SVG' || tag === 'SCRIPT' || tag === 'STYLE') return;
                if (tag === 'BR') {
                    out += '\n';
                    return;
                }
                const beforeLen = out.length;
                for (let i = 0; i < node.childNodes.length; i++) {
                    walk(node.childNodes[i]);
                }
                if (BLOCK_BR.has(tag) && out.length > beforeLen && !out.endsWith('\n')) {
                    out += '\n';
                }
            };

            walk(root);
            return out;
        }

        function hasNativeMarkdownRendered(chunk) {
            return Boolean(chunk.querySelector(
                ':scope > :not(.ai-md-fallback-view) h1, ' +
                ':scope > :not(.ai-md-fallback-view) h2, ' +
                ':scope > :not(.ai-md-fallback-view) h3, ' +
                ':scope > :not(.ai-md-fallback-view) h4, ' +
                ':scope > :not(.ai-md-fallback-view) h5, ' +
                ':scope > :not(.ai-md-fallback-view) h6, ' +
                ':scope > :not(.ai-md-fallback-view) strong, ' +
                ':scope > :not(.ai-md-fallback-view) ul, ' +
                ':scope > :not(.ai-md-fallback-view) ol, ' +
                ':scope > :not(.ai-md-fallback-view) pre, ' +
                ':scope > :not(.ai-md-fallback-view) ms-code-block, ' +
                ':scope > :not(.ai-md-fallback-view) blockquote, ' +
                ':scope > :not(.ai-md-fallback-view) table, ' +
                ':scope > :not(.ai-md-fallback-view) hr'
            ));
        }

        function isBrokenPlainMarkdown(rawText) {
            if (!rawText || rawText.length < 80) return false;

            let score = 0;
            if (/(?:^|\n)[ \t]*(?:```|~~~)[a-z0-9_+-]*[ \t]*\n/i.test(rawText)) score += 2;
            if (/(?:^|\n)[ \t]*#{1,6}[ \t]+\S/.test(rawText)) score += 2;
            if (/(?:^|\n)[ \t]*(?:---|\*\*\*|___)[ \t]*(?:\n|$)/.test(rawText)) score += 1;
            if (/(?:^|\n)[ \t]*(?:[-*+]|\d+\.)[ \t]+\S/.test(rawText)) score += 1;
            if (/`[^`\n]{2,80}`/.test(rawText)) score += 1;

            const boldMatches = rawText.match(/\*\*[^*\n]{2,120}\*\*/g);
            if (boldMatches) score += boldMatches.length >= 2 ? 2 : 1;

            return score >= 2;
        }

        function attachFallbackViewDelegation(view) {
            if (view._aiDelegated) return;
            view._aiDelegated = true;

            view.addEventListener('click', (e) => {
                const btn = e.target && e.target.closest ? e.target.closest('.ai-md-code-btn[data-md-act]') : null;
                if (!btn) return;
                e.preventDefault();
                e.stopPropagation();

                const box = btn.closest('.ai-md-code');
                if (!box) return;
                const act = btn.dataset.mdAct;

                if (act === 'toggle') {
                    const collapsed = box.classList.toggle('is-collapsed');
                    btn.textContent = collapsed ? 'Развернуть' : 'Свернуть';
                    const chunk = view.closest('ms-text-chunk');
                    const idx = Number(box.dataset.mdCodeIdx);
                    if (chunk?._aiRawMdState && Number.isFinite(idx)) {
                        chunk._aiRawMdState.blockCollapsed.set(idx, collapsed);
                    }
                } else if (act === 'copy') {
                    const codeEl = box.querySelector('.ai-md-code-pre code');
                    const text = codeEl ? codeEl.textContent : '';
                    if (!text) return;
                    copyTextReliable(text).then((ok) => {
                        if (!ok) return;
                        btn.classList.add('is-copied');
                        btn.textContent = 'Скопировано';
                        clearTimeout(btn._rstTimer);
                        btn._rstTimer = setTimeout(() => {
                            btn.classList.remove('is-copied');
                            btn.textContent = 'Копировать';
                        }, 1500);
                        const lang = box.dataset.lang;
                        showCopyToast('Скопировано', lang ? `Код · ${lang}` : 'Код');
                    });
                }
            });
        }

        function clearChunkFallback(chunk) {
            if (!chunk) return;
            chunk.classList.remove('ai-has-raw-md-fix');
            const state = chunk._aiRawMdState;
            if (state) {
                clearTimeout(state.timer);
                state.timer = null;
                if (state.asyncTask) {
                    state.asyncTask.cancelled = true;
                    state.asyncTask = null;
                }
                state.lastRaw = '';
            }
            const oldView = chunk.querySelector(':scope > .ai-md-fallback-view');
            if (oldView) oldView.remove();
        }

        function commitStagingToChunk(chunk, state, rawText, staging) {
            if (!chunk.isConnected || CFG.FIX_RAW_MARKDOWN === false) return;

            const hasVisible = staging.textContent.trim().length > 0 || staging.querySelector('hr, pre, code, table') !== null;
            if (!hasVisible) {
                clearChunkFallback(chunk);
                return;
            }

            const oldView = chunk.querySelector(':scope > .ai-md-fallback-view');
            if (oldView) oldView.replaceWith(staging);
            else chunk.appendChild(staging);

            chunk.classList.add('ai-has-raw-md-fix');
            state.lastRaw = rawText;
            state.lastRenderAt = performance.now();

            if (CFG.COPY_BLOCKQUOTE_BUTTON && typeof processBlockquote === 'function') {
                staging.querySelectorAll('blockquote').forEach(processBlockquote);
            }
        }

        function ensureRawChunkObserver(chunk) {
            if (chunk._aiRawMdObs) return;
            const obs = new MutationObserver((muts) => {
                if (!chunk.isConnected) {
                    obs.disconnect();
                    chunk._aiRawMdObs = null;
                    return;
                }
                let external = false;
                for (let i = 0; i < muts.length; i++) {
                    const t = muts[i].target;
                    const el = t && t.nodeType === 1 ? t : t?.parentElement;
                    if (el && el.closest('.ai-md-fallback-view, ms-code-block pre, ms-code-block code')) continue;
                    external = true;
                    break;
                }
                if (!external) return;

                if (chunk.classList.contains('ai-has-raw-md-fix') && !chunk.querySelector(':scope > .ai-md-fallback-view')) {
                    chunk.classList.remove('ai-has-raw-md-fix');
                }

                const state = chunk._aiRawMdState || (chunk._aiRawMdState = {
                    lastRaw: '', lastRenderAt: 0, timer: null, asyncTask: null, blockCollapsed: new Map()
                });

                const approxLen = state.lastRaw.length || (chunk.textContent ? chunk.textContent.length : 0);
                const minInterval = approxLen > 120000 ? 1200 : (approxLen > 45000 ? 800 : 450);
                const elapsed = performance.now() - state.lastRenderAt;

                clearTimeout(state.timer);
                state.timer = setTimeout(() => {
                    state.timer = null;
                    checkRawMarkdownChunk(chunk);
                }, elapsed > minInterval ? 80 : minInterval);
            });

            obs.observe(chunk, { childList: true, subtree: true, characterData: true });
            chunk._aiRawMdObs = obs;
        }

        function checkRawMarkdownChunk(chunk) {
            if (!chunk || !chunk.isConnected) return;
            if (CFG.FIX_RAW_MARKDOWN === false) {
                clearChunkFallback(chunk);
                return;
            }
            if (chunk.closest('ms-thought-chunk')) return;
            const turn = chunk.closest('ms-chat-turn');
            if (!turn || !isModelChatTurn(turn)) return;

            // Ранний выход ДО обхода DOM: если нативный Markdown/код уже отрендерен, ничего не парсим
            if (hasNativeMarkdownRendered(chunk)) {
                clearChunkFallback(chunk);
                return;
            }

            ensureRawChunkObserver(chunk);

            let rawText = '';
            try {
                rawText = extractRawMarkdownFromDom(chunk);
            } catch (err) {
                console.warn('[AI Studio+] Raw Markdown extract error:', err);
                clearChunkFallback(chunk);
                return;
            }

            const state = chunk._aiRawMdState || (chunk._aiRawMdState = {
                lastRaw: '', lastRenderAt: 0, timer: null, asyncTask: null, blockCollapsed: new Map()
            });

            if (!isBrokenPlainMarkdown(rawText)) {
                clearChunkFallback(chunk);
                return;
            }

            const existingView = chunk.querySelector(':scope > .ai-md-fallback-view');
            if (existingView && state.lastRaw === rawText && existingView.textContent.trim().length > 0) {
                chunk.classList.add('ai-has-raw-md-fix');
                return;
            }

            if (state.asyncTask) {
                if (state.asyncTask.rawText === rawText) return;
                state.asyncTask.cancelled = true;
                state.asyncTask = null;
            }

            const lines = rawText.replace(/\r\n?/g, '\n').split('\n');
            const useAsync = lines.length > 1200 || rawText.length > 60000;

            const staging = document.createElement('div');
            staging.className = 'ai-md-fallback-view';
            attachFallbackViewDelegation(staging);

            if (!useAsync) {
                try {
                    const ctx = createParserContext(lines, state, 0, staging);
                    parseNextBlocksDom(ctx, 0);
                    commitStagingToChunk(chunk, state, rawText, staging);
                } catch (err) {
                    console.warn('[AI Studio+] Raw Markdown sync render error:', err);
                    clearChunkFallback(chunk);
                }
                return;
            }

            // Асинхронный time-sliced DOM-рендер без innerHTML для сверхдлинных сообщений
            const task = { rawText, cancelled: false };
            state.asyncTask = task;
            const ctx = createParserContext(lines, state, 0, staging);

            const step = () => {
                if (task.cancelled || !chunk.isConnected || CFG.FIX_RAW_MARKDOWN === false) return;
                try {
                    const done = parseNextBlocksDom(ctx, 10);
                    if (!done) {
                        requestAnimationFrame(step);
                        return;
                    }
                    if (state.asyncTask === task) state.asyncTask = null;
                    commitStagingToChunk(chunk, state, rawText, staging);
                } catch (err) {
                    console.warn('[AI Studio+] Raw Markdown async render error:', err);
                    if (state.asyncTask === task) state.asyncTask = null;
                    clearChunkFallback(chunk);
                }
            };
            requestAnimationFrame(step);
        }

        const pendingChunks = new Set();
        let flushRaf = null;
        let flushDelayTimer = null;

        function runRawFlush() {
            flushRaf = null;
            flushDelayTimer = null;
            pendingChunks.forEach(checkRawMarkdownChunk);
            pendingChunks.clear();
        }

        function scheduleRawFlush(throttled) {
            if (flushRaf) return;
            if (!throttled) {
                if (flushDelayTimer) {
                    clearTimeout(flushDelayTimer);
                    flushDelayTimer = null;
                }
                flushRaf = requestAnimationFrame(runRawFlush);
                return;
            }
            if (!flushDelayTimer) {
                flushDelayTimer = setTimeout(() => {
                    flushDelayTimer = null;
                    if (!flushRaf && pendingChunks.size) {
                        flushRaf = requestAnimationFrame(runRawFlush);
                    }
                }, 250);
            }
        }

        function rescanAllChunks() {
            document.querySelectorAll('ms-text-chunk').forEach(tc => pendingChunks.add(tc));
            if (pendingChunks.size) scheduleRawFlush(false);
        }

        document.addEventListener('ai-opt-raw-md-toggle', rescanAllChunks);

        function startRawMdObserver() {
            injectRawMdStyles();
            rescanAllChunks();

            const IGNORE_SELECTOR = 'ms-code-block, pre, code, .ai-md-fallback-view, ms-thought-chunk, ms-run-settings, aside, .cdk-overlay-container, #ai-toast-stack, #ai-cc-popover';

            const obs = new MutationObserver((mutations) => {
                let hasImmediate = false;
                let hasThrottled = false;
                const skipTargetCache = new WeakMap();

                const getChunkIfRelevant = (el) => {
                    if (!el) return null;
                    let cached = skipTargetCache.get(el);
                    if (cached !== undefined) return cached;
                    const res = el.closest(IGNORE_SELECTOR) ? null : el.closest('ms-text-chunk');
                    skipTargetCache.set(el, res);
                    return res;
                };

                for (let i = 0; i < mutations.length; i++) {
                    const m = mutations[i];
                    if (m.type === 'characterData') {
                        const pTc = getChunkIfRelevant(m.target?.parentElement);
                        if (pTc) {
                            pendingChunks.add(pTc);
                            hasThrottled = true;
                        }
                        continue;
                    }
                    if (m.type !== 'childList' || m.addedNodes.length === 0) continue;

                    const targetEl = m.target && m.target.nodeType === 1 ? m.target : null;
                    if (targetEl) {
                        const pTc = getChunkIfRelevant(targetEl);
                        if (pTc) {
                            pendingChunks.add(pTc);
                            hasThrottled = true;
                        } else if (targetEl.closest(IGNORE_SELECTOR)) {
                            continue;
                        }
                    }

                    for (let j = 0; j < m.addedNodes.length; j++) {
                        const node = m.addedNodes[j];
                        if (node.nodeType !== 1) continue;
                        if (node.classList?.contains('ai-md-fallback-view')) continue;
                        const tag = node.tagName;
                        if (tag === 'MS-TEXT-CHUNK') {
                            pendingChunks.add(node);
                            hasImmediate = true;
                        } else if (tag === 'MS-CODE-BLOCK' || tag === 'PRE' || tag === 'CODE' || tag === 'SPAN') {
                            continue;
                        } else if (node.firstElementChild && !node.closest(IGNORE_SELECTOR)) {
                            const tcs = node.querySelectorAll('ms-text-chunk');
                            for (let k = 0; k < tcs.length; k++) pendingChunks.add(tcs[k]);
                            if (tcs.length) hasImmediate = true;
                        }
                    }
                }
                if (hasImmediate) scheduleRawFlush(false);
                else if (hasThrottled) scheduleRawFlush(true);
            });

            obs.observe(document.body, { childList: true, subtree: true, characterData: true });
        }

        injectRawMdStyles();
        if (document.body) {
            startRawMdObserver();
        } else {
            document.addEventListener('DOMContentLoaded', startRawMdObserver, { once: true });
        }
    })();
    
/* ---------------- 10. АВТОНОМНАЯ АНИМАЦИЯ ПЛАШЕК TOOLS В ЧАТЕ ---------------- */
    (function initToolChipsAnimation() {
        if (CFG.ANIMATE_TOOL_CHIPS === false) return;

        const TOOL_CHIP_CSS = `
            .ai-tool-chip-entering {
                overflow: hidden !important;
                white-space: nowrap !important;
                min-width: 0 !important;
                flex-shrink: 0 !important;
                box-sizing: border-box !important;
            }

            .ai-tool-chip-sheen {
                position: relative !important;
                overflow: hidden !important;
            }

            @keyframes ai-tool-sheen-sweep {
                0%   { opacity: 0; transform: translate3d(-120%, 0, 0) skewX(-20deg); }
                25%  { opacity: 1; }
                100% { opacity: 0; transform: translate3d(240%, 0, 0) skewX(-20deg); }
            }

            .ai-tool-chip-sheen::after {
                content: '';
                position: absolute;
                top: -20%;
                bottom: -20%;
                left: 0;
                width: 48%;
                pointer-events: none;
                z-index: 4;
                background: linear-gradient(
                    90deg,
                    transparent 0%,
                    rgba(138, 180, 248, 0.24) 45%,
                    rgba(255, 255, 255, 0.22) 55%,
                    transparent 100%
                );
                animation: ai-tool-sheen-sweep 0.52s 0.04s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
            }

            .ai-tool-chip-ghost {
                overflow: hidden !important;
                white-space: nowrap !important;
                box-sizing: border-box !important;
                pointer-events: none !important;
                transition: none !important;
                animation: none !important;
            }
        `;

        function injectToolChipStyles() {
            if (document.getElementById('ai-studio-tool-chip-styles')) return;
            const target = document.head || document.documentElement;
            if (!target) {
                requestAnimationFrame(injectToolChipStyles);
                return;
            }
            const st = document.createElement('style');
            st.id = 'ai-studio-tool-chip-styles';
            st.textContent = TOOL_CHIP_CSS;
            target.appendChild(st);
        }

        // Element -> { rect, label, rootStyles, childStyles }
        const toolChipMap = new Map();
        let toolChipsInitialized = false;
        let toolDetachHooked = false;
        let lastUrlKey = location.pathname + location.search;
        let syncMicroQueued = false;

        function findPromptToolbarRoot() {
            const direct = document.querySelector('ms-prompt-box, ms-prompt-input-wrapper');
            if (direct && direct.isConnected && direct.clientHeight > 0) return direct;

            const textareas = document.querySelectorAll('textarea');
            for (let i = 0; i < textareas.length; i++) {
                const ta = textareas[i];
                if (ta.clientHeight === 0) continue;
                if (ta.closest('ms-chat-turn, ms-run-settings, ms-system-instructions, #ai-file-reader-modal')) continue;

                let cur = ta.parentElement;
                for (let step = 0; step < 6 && cur && cur !== document.body; step++) {
                    const btns = cur.querySelectorAll('button');
                    for (let b = 0; b < btns.length; b++) {
                        const txt = (btns[b].textContent || '').replace(/\s+/g, ' ').trim();
                        if (/\bTools\b/.test(txt) || /^Run(?:\s|$)/.test(txt)) {
                            return cur;
                        }
                    }
                    cur = cur.parentElement;
                }
            }
            return null;
        }

        function getCleanChipLabel(el) {
            if (!el) return '';
            const clone = el.cloneNode(true);
            clone.querySelectorAll('mat-icon, .material-icons, .material-symbols-outlined, svg, button[aria-label*="remove" i], button[aria-label*="close" i], button[aria-label*="delete" i], button[aria-label*="clear" i]').forEach(n => n.remove());
            return (clone.textContent || '').replace(/[×✕✖]/g, '').replace(/\s+/g, ' ').trim();
        }

        function isCloseMarker(el) {
            if (!el || el.nodeType !== 1) return false;
            const txt = (el.textContent || '').trim().toLowerCase();
            if (txt === 'close' || txt === 'cancel' || txt === 'clear' || txt === '×' || txt === '✕' || txt === '✖') {
                return true;
            }
            const meta = (
                (el.getAttribute('aria-label') || '') + ' ' +
                (el.getAttribute('mattooltip') || '') + ' ' +
                (el.getAttribute('title') || '') + ' ' +
                (el.getAttribute('data-test-id') || '')
            ).toLowerCase();
            if (/\b(remove|close|clear|delete|disable|cancel|dismiss)\b/.test(meta)) return true;

            if (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') {
                const svg = el.querySelector('svg');
                if (svg && !el.textContent.trim()) {
                    const r = svg.getBoundingClientRect();
                    if (r.width > 0 && r.width <= 20 && r.height > 0 && r.height <= 20) return true;
                }
            }
            return false;
        }

        function isControlElement(el) {
            if (!el) return false;
            const checkBtn = (btn) => {
                const t = (btn.textContent || '').replace(/\s+/g, ' ').trim();
                return /^(?:build|handyman|construction|tune|manufacturing)?\s*Tools$/i.test(t) || /^Run(?:\s|$)/i.test(t);
            };
            if ((el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') && checkBtn(el)) {
                return true;
            }
            const btns = el.querySelectorAll('button, [role="button"]');
            for (let i = 0; i < btns.length; i++) {
                if (checkBtn(btns[i])) return true;
            }
            return false;
        }

        function collectToolChips(root) {
            if (!root || !root.isConnected) return [];
            const found = new Set();
            const candidates = [];

            const markers = root.querySelectorAll(
                'mat-icon, .material-icons, .material-symbols-outlined, ' +
                'button, [role="button"], mat-chip-row, mat-chip, [aria-label], [class*="chip" i]'
            );

            for (let i = 0; i < markers.length; i++) {
                const m = markers[i];
                if (m.closest('ms-file-chunk, textarea, .ai-tool-chip-ghost')) continue;

                const isChipTag = m.tagName === 'MAT-CHIP-ROW' || m.tagName === 'MAT-CHIP';
                if (!isChipTag && !isCloseMarker(m)) continue;

                let cur = isChipTag ? m : m.parentElement;
                for (let step = 0; step < 4 && cur && cur !== root; step++) {
                    if (cur.tagName === 'TEXTAREA' || cur.querySelector('textarea') || isControlElement(cur)) break;

                    const isEntering = cur.classList.contains('ai-tool-chip-entering') || toolChipMap.has(cur);
                    const r = cur.getBoundingClientRect();
                    const widthOk = isEntering ? (r.width <= 540) : (r.width >= 55 && r.width <= 540);
                    if (widthOk && r.height >= 20 && r.height <= 54) {
                        const label = getCleanChipLabel(cur);
                        if (label.length >= 3 && label.length <= 70) {
                            candidates.push(cur);
                            break;
                        }
                    }
                    cur = cur.parentElement;
                }
            }

            for (let i = 0; i < candidates.length; i++) {
                const c = candidates[i];
                let containsOther = false;
                for (let j = 0; j < candidates.length; j++) {
                    if (i !== j && c !== candidates[j] && c.contains(candidates[j])) {
                        containsOther = true;
                        break;
                    }
                }
                if (!containsOther) found.add(c);
            }

            return Array.from(found);
        }

        const ROOT_STYLE_PROPS = [
            'display', 'alignItems', 'justifyContent', 'gap', 'padding',
            'backgroundColor', 'backgroundImage', 'color', 'border',
            'borderRadius', 'fontFamily', 'fontSize', 'fontWeight',
            'lineHeight', 'letterSpacing', 'boxShadow'
        ];

        const CHILD_STYLE_PROPS = [
            'display', 'alignItems', 'justifyContent', 'gap', 'padding', 'margin',
            'color', 'backgroundColor', 'borderRadius', 'fontFamily', 'fontSize',
            'fontWeight', 'lineHeight', 'width', 'height', 'flexShrink', 'fill', 'stroke'
        ];

        function snapshotStyles(chip) {
            const rootStyles = {};
            const childStyles = [];
            try {
                const cs = getComputedStyle(chip);
                for (let i = 0; i < ROOT_STYLE_PROPS.length; i++) {
                    const p = ROOT_STYLE_PROPS[i];
                    rootStyles[p] = cs[p];
                }
                const kids = chip.querySelectorAll('*');
                for (let k = 0; k < kids.length; k++) {
                    const kcs = getComputedStyle(kids[k]);
                    const obj = {};
                    for (let i = 0; i < CHILD_STYLE_PROPS.length; i++) {
                        const p = CHILD_STYLE_PROPS[i];
                        obj[p] = kcs[p];
                    }
                    childStyles.push(obj);
                }
            } catch {}
            return { rootStyles, childStyles };
        }

        function applySnapshotStyles(el, map) {
            if (!el || !map) return;
            for (const key in map) {
                el.style[key] = map[key];
            }
        }

        function captureToolChipSnapshots() {
            for (const [chip, entry] of toolChipMap.entries()) {
                if (!chip.isConnected || chip.classList.contains('ai-tool-chip-entering')) continue;
                const r = chip.getBoundingClientRect();
                if (r.width >= 10 && r.height >= 10) {
                    entry.rect = r;
                    const snap = snapshotStyles(chip);
                    entry.rootStyles = snap.rootStyles;
                    entry.childStyles = snap.childStyles;
                }
            }
        }

        function spawnToolChipGhost(chip, entry, hideOriginal) {
            if (!chip || chip.dataset.aiChipGhostDone === '1') return;

            let rect = null;
            let rootStyles = entry?.rootStyles;
            let childStyles = entry?.childStyles;

            if (chip.isConnected && !chip.classList.contains('ai-tool-chip-entering')) {
                const r = chip.getBoundingClientRect();
                if (r.width >= 10 && r.height >= 10) {
                    rect = r;
                    const snap = snapshotStyles(chip);
                    rootStyles = snap.rootStyles;
                    childStyles = snap.childStyles;
                }
            }
            if (!rect) rect = entry?.rect;
            if (!rect || rect.width < 10 || rect.height < 10) return;

            chip.dataset.aiChipGhostDone = '1';

            const ghost = chip.cloneNode(true);
            ghost.classList.remove('ai-tool-chip-entering', 'ai-tool-chip-sheen');
            ghost.classList.add('ai-tool-chip-ghost');
            ghost.removeAttribute('id');
            ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
            ghost.querySelectorAll('.mat-ripple-element').forEach(el => el.remove());

            applySnapshotStyles(ghost, rootStyles);
            if (childStyles && childStyles.length) {
                const dstKids = ghost.querySelectorAll('*');
                for (let i = 0; i < dstKids.length && i < childStyles.length; i++) {
                    applySnapshotStyles(dstKids[i], childStyles[i]);
                }
            }

            ghost.style.position = 'fixed';
            ghost.style.left = `${rect.left}px`;
            ghost.style.top = `${rect.top}px`;
            ghost.style.width = `${rect.width}px`;
            ghost.style.height = `${rect.height}px`;
            ghost.style.margin = '0';
            ghost.style.zIndex = '99996';

            if (hideOriginal && chip.isConnected) {
                chip.style.setProperty('opacity', '0', 'important');
                chip.style.setProperty('pointer-events', 'none', 'important');
            }

            document.body.appendChild(ghost);

            const anim = ghost.animate([
                {
                    opacity: 1,
                    transform: 'scale(1)',
                    clipPath: 'inset(0 0% 0 0% round 999px)'
                },
                {
                    opacity: 0,
                    transform: 'scale(0.88)',
                    clipPath: 'inset(0 28% 0 28% round 999px)'
                }
            ], {
                duration: 210,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'forwards'
            });

            const cleanup = () => {
                if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
            };
            anim.onfinish = cleanup;
            setTimeout(cleanup, 260);
        }

        function animateToolChipEnter(chip) {
            if (!chip || !chip.isConnected || chip.dataset.aiChipEntered === '1') return;
            chip.dataset.aiChipEntered = '1';

            const rect = chip.getBoundingClientRect();
            if (rect.width < 10) return;

            let padL = '10px', padR = '10px', marginR = '0px', parentGap = 0;
            let baseShadow = '0 0 0 0 rgba(138, 180, 248, 0)';
            try {
                const cs = getComputedStyle(chip);
                padL = cs.paddingLeft;
                padR = cs.paddingRight;
                marginR = cs.marginRight;
                if (cs.boxShadow && cs.boxShadow !== 'none') baseShadow = cs.boxShadow;
                if (chip.parentElement) {
                    const pcs = getComputedStyle(chip.parentElement);
                    parentGap = parseFloat(pcs.columnGap || pcs.gap) || 0;
                }
            } catch {}

            const negGap = parentGap > 0 ? `${parseFloat(marginR) - parentGap}px` : marginR;

            chip.classList.add('ai-tool-chip-entering', 'ai-tool-chip-sheen');

            const anim = chip.animate([
                {
                    offset: 0,
                    maxWidth: '0px',
                    paddingLeft: '0px',
                    paddingRight: '0px',
                    marginRight: negGap,
                    opacity: 0,
                    transform: 'scale(0.9)',
                    boxShadow: '0 0 0 1px rgba(138, 180, 248, 0.55), 0 0 14px rgba(138, 180, 248, 0.25)'
                },
                {
                    offset: 0.45,
                    opacity: 1
                },
                {
                    offset: 0.78,
                    maxWidth: `${Math.ceil(rect.width) + 2}px`,
                    paddingLeft: padL,
                    paddingRight: padR,
                    marginRight: marginR,
                    transform: 'scale(1.015)',
                    boxShadow: '0 0 0 1px rgba(138, 180, 248, 0.28), 0 0 8px rgba(138, 180, 248, 0.12)'
                },
                {
                    offset: 1,
                    maxWidth: `${Math.ceil(rect.width) + 4}px`,
                    paddingLeft: padL,
                    paddingRight: padR,
                    marginRight: marginR,
                    opacity: 1,
                    transform: 'scale(1)',
                    boxShadow: baseShadow
                }
            ], {
                duration: 320,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
            });

            const clearEnter = () => {
                if (chip.isConnected) chip.classList.remove('ai-tool-chip-entering');
            };
            anim.onfinish = clearEnter;
            setTimeout(clearEnter, 350);
            setTimeout(() => {
                if (chip.isConnected) chip.classList.remove('ai-tool-chip-sheen');
            }, 580);
        }

        function runImmediateFlip(survivorMoves) {
            if (!survivorMoves.length) return;
            for (let i = 0; i < survivorMoves.length; i++) {
                const { chip, oldRect } = survivorMoves[i];
                if (!chip.isConnected || chip.classList.contains('ai-tool-chip-entering')) continue;
                const newRect = chip.getBoundingClientRect();
                const dx = oldRect.left - newRect.left;
                const dy = oldRect.top - newRect.top;
                if (Math.abs(dx) < 0.8 && Math.abs(dy) < 0.8) continue;

                chip.animate([
                    { transform: `translate3d(${dx}px, ${dy}px, 0)` },
                    { transform: 'translate3d(0, 0, 0)' }
                ], {
                    duration: 240,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
                });
            }
        }

        function installToolDetachHook() {
            if (toolDetachHooked) return;
            toolDetachHooked = true;

            const processRemoval = (node, removeFn) => {
                if (!toolChipMap.size || !node || node.nodeType !== 1 || node.classList?.contains('ai-tool-chip-ghost')) {
                    return removeFn();
                }

                let removedAny = false;
                const survivors = [];

                for (const [chip, entry] of toolChipMap.entries()) {
                    if (chip === node || node.contains(chip)) {
                        spawnToolChipGhost(chip, entry, true);
                        toolChipMap.delete(chip);
                        removedAny = true;
                    } else if (chip.isConnected) {
                        survivors.push({ chip, oldRect: chip.getBoundingClientRect() });
                    }
                }

                const res = removeFn();

                if (removedAny && survivors.length) {
                    runImmediateFlip(survivors);
                }
                return res;
            };

            const origRemoveChild = Node.prototype.removeChild;
            Node.prototype.removeChild = function (child) {
                return processRemoval(child, () => origRemoveChild.call(this, child));
            };

            const origRemove = Element.prototype.remove;
            Element.prototype.remove = function () {
                return processRemoval(this, () => origRemove.call(this));
            };
        }

        function resetToolChipsState() {
            toolChipMap.clear();
            toolChipsInitialized = false;
            document.querySelectorAll('.ai-tool-chip-ghost').forEach(g => g.remove());
        }

        function syncToolChips(isInit = false) {
            if (CFG.ANIMATE_TOOL_CHIPS === false) return;

            const curUrl = location.pathname + location.search;
            if (curUrl !== lastUrlKey) {
                lastUrlKey = curUrl;
                resetToolChipsState();
                isInit = true;
            }

            const root = findPromptToolbarRoot();
            if (!root) return;

            const currentChips = collectToolChips(root);
            const removedByLabel = new Map();
            const survivorMoves = [];
            let removedCount = 0;

            for (const [chip, entry] of toolChipMap.entries()) {
                if (!chip.isConnected) {
                    if (entry.label) removedByLabel.set(entry.label, { chip, entry });
                    toolChipMap.delete(chip);
                    removedCount++;
                } else {
                    survivorMoves.push({ chip, oldRect: entry.rect });
                }
            }

            const newChips = [];
            for (let i = 0; i < currentChips.length; i++) {
                const chip = currentChips[i];
                if (toolChipMap.has(chip)) {
                    if (!chip.classList.contains('ai-tool-chip-entering')) {
                        const rect = chip.getBoundingClientRect();
                        if (rect.width >= 10 && rect.height >= 10) {
                            const entry = toolChipMap.get(chip);
                            entry.rect = rect;
                            entry.label = getCleanChipLabel(chip);
                            const snap = snapshotStyles(chip);
                            entry.rootStyles = snap.rootStyles;
                            entry.childStyles = snap.childStyles;
                        }
                    }
                    continue;
                }

                const rect = chip.getBoundingClientRect();
                if (rect.width < 10 || rect.height < 10) continue;

                const label = getCleanChipLabel(chip);
                const snap = snapshotStyles(chip);
                toolChipMap.set(chip, { rect, label, rootStyles: snap.rootStyles, childStyles: snap.childStyles });

                if (label && removedByLabel.has(label)) {
                    const prev = removedByLabel.get(label);
                    removedByLabel.delete(label);
                    chip.dataset.aiChipEntered = '1';
                    survivorMoves.push({ chip, oldRect: prev.entry.rect });
                } else {
                    newChips.push(chip);
                }
            }

            if (!isInit) {
                for (const [, rem] of removedByLabel.entries()) {
                    spawnToolChipGhost(rem.chip, rem.entry, false);
                }
            }

            if (!toolChipsInitialized) {
                toolChipsInitialized = true;
                return;
            }

            if (!isInit && newChips.length) {
                for (let i = 0; i < newChips.length; i++) {
                    animateToolChipEnter(newChips[i]);
                }
            }

            if (!isInit && (removedCount > 0 || removedByLabel.size > 0) && survivorMoves.length) {
                runImmediateFlip(survivorMoves);
            }
        }

        function scheduleToolSync() {
            if (syncMicroQueued) return;
            syncMicroQueued = true;
            queueMicrotask(() => {
                syncMicroQueued = false;
                syncToolChips(false);
            });
        }

        function startToolsObserver() {
            injectToolChipStyles();
            installToolDetachHook();
            syncToolChips(true);

            const obs = new MutationObserver((mutations) => {
                const seenTargets = new Set();
                for (let i = 0; i < mutations.length; i++) {
                    const m = mutations[i];
                    if (m.type !== 'childList' || (!m.addedNodes.length && !m.removedNodes.length)) continue;

                    const t = m.target;
                    if (!t || seenTargets.has(t)) continue;
                    seenTargets.add(t);

                    const el = t.nodeType === 1 ? t : t.parentElement;
                    if (!el) continue;
                    if (el.closest('.ai-tool-chip-ghost, .ai-md-fallback-view, ms-chat-turn, ms-run-settings, ms-system-instructions, .cdk-overlay-container, #ai-toast-stack')) {
                        continue;
                    }
                    scheduleToolSync();
                    return;
                }
            });

            obs.observe(document.body, { childList: true, subtree: true });

            document.addEventListener('pointerdown', () => {
                if (toolChipMap.size) captureToolChipSnapshots();
            }, true);
        }

        injectToolChipStyles();
        if (document.body) {
            startToolsObserver();
        } else {
            document.addEventListener('DOMContentLoaded', startToolsObserver, { once: true });
        }
    })();
})();
