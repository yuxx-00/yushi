document.addEventListener('DOMContentLoaded', function() {
    // 导航栏滚动效果
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateNavbar() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', updateNavbar);
    updateNavbar();

    // 移动端菜单切换
    navToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // 点击导航链接后关闭移动端菜单
    navLinks.forEach(function(link) {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // 滚动高亮当前导航
    const sections = document.querySelectorAll('section[id]');

    function highlightNav() {
        const scrollPosition = window.scrollY + 100;

        sections.forEach(function(section) {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(function(link) {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', highlightNav);

    // 设置日期选择器最小值为今天
    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);

    // 预订表单提交
    const reservationForm = document.getElementById('reservationForm');
    const successModal = document.getElementById('successModal');
    const modalClose = document.getElementById('modalClose');
    const modalConfirm = document.getElementById('modalConfirm');

    reservationForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();

        if (name === '' || phone === '') {
            alert('请填写称呼和电话');
            return;
        }

        // 简单手机号验证
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
            alert('请输入有效的手机号码');
            return;
        }

        // 显示成功弹窗
        successModal.classList.add('active');
        reservationForm.reset();
    });

    // 关闭弹窗
    function closeModal() {
        successModal.classList.remove('active');
    }

    modalClose.addEventListener('click', closeModal);
    modalConfirm.addEventListener('click', closeModal);

    // 点击弹窗外部关闭
    successModal.addEventListener('click', function(event) {
        if (event.target === successModal) {
            closeModal();
        }
    });

    // 平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(event) {
            event.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 轮播功能
    function initCarousel(carouselId, dotsId) {
        const carousel = document.getElementById(carouselId);
        if (!carousel) return;

        const track = carousel.querySelector('.carousel-track');
        const prevBtn = carousel.querySelector('.carousel-prev');
        const nextBtn = carousel.querySelector('.carousel-next');
        const cards = track.querySelectorAll('.carousel-card');
        const dotsContainer = document.getElementById(dotsId);

        if (cards.length === 0) return;

        let isDragging = false;
        let startX;
        let scrollLeft;
        let autoScrollInterval;

        // 创建指示点
        if (dotsContainer) {
            cards.forEach(function(_, index) {
                const dot = document.createElement('button');
                dot.className = 'carousel-dot';
                dot.setAttribute('aria-label', '第 ' + (index + 1) + 张');
                if (index === 0) dot.classList.add('active');
                dot.addEventListener('click', function() {
                    scrollToCard(index);
                });
                dotsContainer.appendChild(dot);
            });
        }

        const dots = dotsContainer ? dotsContainer.querySelectorAll('.carousel-dot') : [];

        function getCardWidth() {
            return cards[0].offsetWidth + 24; // 包含 gap
        }

        function getVisibleCount() {
            return Math.max(1, Math.floor(track.clientWidth / getCardWidth()));
        }

        function getMaxIndex() {
            return Math.max(0, cards.length - getVisibleCount());
        }

        function getCurrentIndex() {
            const cardWidth = getCardWidth();
            return Math.round(track.scrollLeft / cardWidth);
        }

        function scrollToCard(index) {
            const maxIndex = getMaxIndex();
            const targetIndex = Math.max(0, Math.min(index, maxIndex));
            const cardWidth = getCardWidth();
            track.scrollTo({
                left: targetIndex * cardWidth,
                behavior: 'smooth'
            });
        }

        function updateDots() {
            if (dots.length === 0) return;
            const index = getCurrentIndex();
            dots.forEach(function(dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }

        prevBtn.addEventListener('click', function() {
            const index = getCurrentIndex();
            scrollToCard(index - 1);
        });

        nextBtn.addEventListener('click', function() {
            const index = getCurrentIndex();
            scrollToCard(index + 1);
        });

        // 拖拽滑动
        track.addEventListener('mousedown', function(event) {
            isDragging = true;
            track.style.cursor = 'grabbing';
            startX = event.pageX - track.offsetLeft;
            scrollLeft = track.scrollLeft;
        });

        track.addEventListener('mouseleave', function() {
            isDragging = false;
            track.style.cursor = 'grab';
        });

        track.addEventListener('mouseup', function() {
            isDragging = false;
            track.style.cursor = 'grab';
            updateDots();
        });

        track.addEventListener('mousemove', function(event) {
            if (!isDragging) return;
            event.preventDefault();
            const x = event.pageX - track.offsetLeft;
            const walk = (x - startX) * 1.5;
            track.scrollLeft = scrollLeft - walk;
        });

        // 触摸滑动
        track.addEventListener('touchstart', function(event) {
            isDragging = true;
            startX = event.touches[0].pageX - track.offsetLeft;
            scrollLeft = track.scrollLeft;
        }, { passive: true });

        track.addEventListener('touchend', function() {
            isDragging = false;
            updateDots();
        });

        track.addEventListener('touchmove', function(event) {
            if (!isDragging) return;
            const x = event.touches[0].pageX - track.offsetLeft;
            const walk = (x - startX) * 1.5;
            track.scrollLeft = scrollLeft - walk;
        }, { passive: true });

        // 滚动监听更新指示点
        let scrollTimeout;
        track.addEventListener('scroll', function() {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(updateDots, 50);
        });

        // 自动缓慢滚动（营造流动感）
        function startAutoScroll() {
            stopAutoScroll();
            autoScrollInterval = setInterval(function() {
                const maxIndex = getMaxIndex();
                const currentIndex = getCurrentIndex();
                if (currentIndex >= maxIndex) {
                    scrollToCard(0);
                } else {
                    scrollToCard(currentIndex + 1);
                }
            }, 5000);
        }

        function stopAutoScroll() {
            if (autoScrollInterval) {
                clearInterval(autoScrollInterval);
            }
        }

        // 鼠标悬停暂停自动滚动
        carousel.addEventListener('mouseenter', stopAutoScroll);
        carousel.addEventListener('mouseleave', startAutoScroll);
        track.addEventListener('touchstart', stopAutoScroll, { passive: true });

        // 窗口大小改变时重置
        window.addEventListener('resize', function() {
            updateDots();
        });

        // 初始化
        track.style.cursor = 'grab';
        startAutoScroll();
    }

    initCarousel('menuCarousel', 'menuDots');
    initCarousel('reviewsCarousel', 'reviewsDots');

    // 滚动显示动画
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // 为卡片添加初始状态和观察
    const animatedElements = document.querySelectorAll(
        '.feature-card, .reservation-form, .section-header'
    );

    animatedElements.forEach(function(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
});
