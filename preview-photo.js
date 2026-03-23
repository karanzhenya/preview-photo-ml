(function() {
    'use strict';

    // --- СТИЛИ ---
    const style = document.createElement('style');
    style.innerHTML = `
        /* 1. Подложка */
        #ml-gallery-overlay {
            position: fixed;
            top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0, 0, 0, 0.75);
            z-index: 2147483646;
            display: none;
            justify-content: center;
            align-items: flex-start;
            padding-top: 20px;
            backdrop-filter: blur(3px);
        }

        /* 2. Сетка */
        #ml-gallery-grid {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 15px;

            width: 92vw;
            max-height: 92vh;

            overflow-y: auto;
            padding: 10px;
            pointer-events: auto;
            outline: none;
        }

        /* 3. Миниатюры */
        .ml-gallery-img {
            object-fit: contain;
            border: 2px solid #555;
            border-radius: 4px;
            background: #111;
            cursor: zoom-in;
            transition: border-color 0.2s, transform 0.2s;
        }
        .ml-gallery-img:hover {
            border-color: #4caf50;
        }

        /* 4. ЛУПА */
        #ml-magnifier {
            position: fixed;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%) scale(0.9);
            z-index: 2147483647;

            opacity: 0;
            visibility: hidden;
            pointer-events: none;

            transition: opacity 0.2s ease-out, transform 0.2s cubic-bezier(0.18, 0.89, 0.32, 1.28);
            filter: drop-shadow(0 20px 50px rgba(0,0,0,0.9));
        }

        #ml-magnifier.active {
            opacity: 1;
            visibility: visible;
            transform: translate(-50%, -50%) scale(1);
        }

        /* Фото внутри лупы */
        #ml-magnifier img {
            object-fit: contain;
            border: 3px solid white;
            background: #000;
            border-radius: 4px;
            max-width: 95vw;
        }

        /* Скроллбар */
        #ml-gallery-grid::-webkit-scrollbar { width: 12px; }
        #ml-gallery-grid::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
        #ml-gallery-grid::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.3);
            border-radius: 10px;
        }
    `;
    document.head.appendChild(style);

    // --- HTML ---
    const overlay = document.createElement('div');
    overlay.id = 'ml-gallery-overlay';

    const grid = document.createElement('div');
    grid.id = 'ml-gallery-grid';
    grid.setAttribute('tabindex', '-1');

    overlay.appendChild(grid);
    document.body.appendChild(overlay);

    const magContainer = document.createElement('div');
    magContainer.id = 'ml-magnifier';
    const magImg = document.createElement('img');
    magContainer.appendChild(magImg);
    document.body.appendChild(magContainer);

    let isOpen = false;

    // --- SCROLL FIX ---
    document.addEventListener('wheel', function(e) {
        if (isOpen) {
            e.preventDefault();
            grid.scrollTop += e.deltaY;
        }
    }, { passive: false });

    // --- OPEN ---
    document.addEventListener('mouseover', function(e) {
        if (isOpen) return;
        if (e.target.tagName === 'IMG' && e.target.hasAttribute('data-img') && e.shiftKey) {
            openGallery(e.target);
        }
    });

    // --- CLOSE ---
    document.addEventListener('keyup', function(e) {
        if (e.key === 'Shift') closeGallery();
    });

    grid.addEventListener('mouseleave', function() {
        closeGallery();
    });

    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeGallery();
    });

    // --- LOGIC ---
    function openGallery(targetImg) {
        const mainUrl = targetImg.getAttribute('data-img');
        const urlBase = mainUrl.substring(0, mainUrl.lastIndexOf('/') + 1);

        // Определяем кол-во фото (безопасно)
        let photoCount = 1;
        const row = targetImg.closest('tr');
        if (row) {
            const badge = row.querySelector('.badge[data-gallery-count]');
            if (badge) {
                const count = parseInt(badge.innerText.trim());
                if (!isNaN(count) && count > 0) photoCount = count;
            }
        }

        grid.innerHTML = '';

        // Настройка размеров (Миниатюра -> Лупа 1.5x)
        let thumbHeight, magHeight;

        if (photoCount === 1) {
            thumbHeight = '60vh';
            magHeight = '90vh';
        } else {
            thumbHeight = '35vh';
            magHeight = '53vh';
        }

        magImg.style.height = magHeight;

        for (let i = 1; i <= photoCount; i++) {
            const img = document.createElement('img');
            img.className = 'ml-gallery-img';
            img.src = `${urlBase}${i}.jpg`;
            img.style.height = thumbHeight;

            // Включаем лупу для ВСЕХ фото, даже если оно одно
            img.addEventListener('mouseenter', function() {
                magImg.src = this.src;
                magContainer.classList.add('active');
            });

            img.addEventListener('mouseleave', function() {
                magContainer.classList.remove('active');
            });

            grid.appendChild(img);
        }

        overlay.style.display = 'flex';
        isOpen = true;

        setTimeout(() => grid.focus(), 50);
    }

    function closeGallery() {
        overlay.style.display = 'none';
        magContainer.classList.remove('active');
        grid.innerHTML = '';
        isOpen = false;
    }

})();
