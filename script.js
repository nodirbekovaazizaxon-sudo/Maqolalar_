$(document).ready(function () {

    const I18N = window.SITE_I18N;
    const ARTICLES = window.ARTICLES || [];
    const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=700";

    const state = {
        lang: "uz",
        category: "all",
        query: "",
        sort: "new",
        favoritesOnly: false
    };

    // ---------- Yordamchi funksiyalar ----------
    function t(key) {
        return (I18N[state.lang] && I18N[state.lang][key]) || I18N.uz[key] || key;
    }

    function fmt(template, value) {
        return String(template).replace("{n}", value).replace("{year}", value);
    }

    function escapeHtml(text) {
        return $("<div>").text(text == null ? "" : String(text)).html();
    }

    function dateValue(dateStr) {
        const parts = String(dateStr).split(".");
        if (parts.length !== 3) return 0;
        return parseInt(parts[2], 10) * 10000 +
               parseInt(parts[1], 10) * 100 +
               parseInt(parts[0], 10);
    }

    function getFavorites() {
        try {
            const raw = localStorage.getItem("favoriteArticles");
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveFavorites(list) {
        try { localStorage.setItem("favoriteArticles", JSON.stringify(list)); } catch (e) { /* ignore */ }
    }

    let toastTimer = null;
    function showToast(message) {
        const $toast = $("#toast");
        $toast.text(message).addClass("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { $toast.removeClass("show"); }, 2400);
    }

    // ---------- Til ----------
    function applyLanguage(lang) {
        if (!I18N[lang]) lang = "uz";
        state.lang = lang;

        $("[data-i18n]").each(function () {
            const key = $(this).attr("data-i18n");
            if (t(key)) $(this).html(t(key));
        });

        $("#searchInput").attr("placeholder", t("searchPlaceholder"));
        $("#newsletterEmail").attr("placeholder", t("newsletterPlaceholder"));
        $("#languageSelect").val(lang);
        $("#sortSelect").attr("aria-label", t("sortLabel"));
        $("#favFilterBtn").attr({
            "aria-label": t("favorites"),
            "title": t("favorites")
        });
        $("#themeBtn").attr("aria-label", t("themeToggle"));
        $("#menuBtn").attr("aria-label", t("menuToggle"));
        $("#backToTop").attr("aria-label", t("backToTop"));
        $("#footerText").text(fmt(t("footer"), new Date().getFullYear()));

        $("html").attr("lang", lang);
        document.title = t("pageTitle");

        try { localStorage.setItem("siteLanguage", lang); } catch (e) { /* ignore */ }
    }

    // ---------- Statistika va kategoriyalar soni ----------
    function animateNumber($el, target) {
        const obj = { value: 0 };
        $el.stop(true, false).animate({ value: target }, {
            duration: 700,
            step: function () { $el.text(String(Math.round(this.value)).padStart(2, "0")); },
            complete: function () { $el.text(String(target).padStart(2, "0")); }
        });
    }

    function renderStats() {
        const categories = ARTICLES.reduce(function (acc, a) {
            acc[a.category] = true; return acc;
        }, {});
        animateNumber($("#statArticles"), ARTICLES.length);
        animateNumber($("#statCategories"), Object.keys(categories).length);
        animateNumber($("#statLanguages"), Object.keys(I18N).length);
    }

    function renderCategoryCounts() {
        $(".cat-count").each(function () {
            const key = $(this).attr("data-count-for");
            const count = key === "all"
                ? ARTICLES.length
                : ARTICLES.filter(function (a) { return a.category === key; }).length;
            $(this).text(count);
        });
    }

    // ---------- Sevimlilar ----------
    function updateFavBadge() {
        const count = getFavorites().length;
        $("#favBadge").text(count).prop("hidden", count === 0);
        $("#favFilterBtn")
            .toggleClass("active", state.favoritesOnly)
            .attr("aria-pressed", state.favoritesOnly ? "true" : "false");
    }

    // ---------- Maqolalarni filtrlash va saralash ----------
    function getFilteredArticles() {
        const favorites = getFavorites();
        const query = state.query.trim().toLowerCase();
        const lang = state.lang;

        let result = ARTICLES.filter(function (article) {
            const categoryMatch = state.category === "all" || article.category === state.category;
            const favoriteMatch = !state.favoritesOnly || favorites.indexOf(article.id) !== -1;

            let searchMatch = true;
            if (query) {
                const haystack = ["uz", "ru", "en"].map(function (l) {
                    return (article.title[l] || "") + " " + (article.desc[l] || "");
                }).join(" ").toLowerCase();
                searchMatch = haystack.indexOf(query) !== -1;
            }

            return categoryMatch && favoriteMatch && searchMatch;
        });

        if (state.sort === "az") {
            result.sort(function (a, b) {
                return (a.title[lang] || "").localeCompare(b.title[lang] || "");
            });
        } else if (state.sort === "short") {
            result.sort(function (a, b) { return a.minutes - b.minutes; });
        } else {
            result.sort(function (a, b) { return dateValue(b.date) - dateValue(a.date); });
        }

        return result;
    }

    function articleCardHtml(article) {
        const lang = state.lang;
        const isFav = getFavorites().indexOf(article.id) !== -1;
        const title = article.title[lang] || article.title.uz;
        const desc = article.desc[lang] || article.desc.uz;
        const categoryName = t(article.category);
        const favLabel = isFav ? t("favRemove") : t("favAdd");

        return '<article class="article-card" data-id="' + article.id + '">' +
            '<div class="article-image">' +
                '<img src="' + escapeHtml(article.image) + '?w=700" alt="' + escapeHtml(title) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMAGE + '\';">' +
                '<span class="article-category">' + escapeHtml(categoryName) + '</span>' +
                '<button type="button" class="favorite-btn' + (isFav ? " liked" : "") + '" data-fav="' + article.id + '" aria-label="' + escapeHtml(favLabel) + '" aria-pressed="' + isFav + '">' +
                    '<i class="' + (isFav ? "fa-solid" : "fa-regular") + ' fa-heart"></i>' +
                '</button>' +
            '</div>' +
            '<div class="article-content">' +
                '<div class="article-meta">' +
                    '<span><i class="fa-regular fa-calendar"></i> ' + escapeHtml(article.date) + '</span>' +
                    '<span><i class="fa-regular fa-clock"></i> ' + escapeHtml(fmt(t("readMinute"), article.minutes)) + '</span>' +
                '</div>' +
                '<h3>' + escapeHtml(title) + '</h3>' +
                '<p>' + escapeHtml(desc) + '</p>' +
                '<button type="button" class="read-more" data-article="' + article.id + '">' +
                    escapeHtml(t("read")) + ' <i class="fa-solid fa-arrow-right"></i>' +
                '</button>' +
            '</div>' +
        '</article>';
    }

    function renderArticles() {
        const list = getFilteredArticles();
        const html = list.map(articleCardHtml).join("");
        $("#articlesGrid").html(html);

        $("#resultsCount").text(fmt(t("resultsCount"), list.length));

        const isEmpty = list.length === 0;
        $("#noResults").prop("hidden", !isEmpty);
        if (isEmpty) {
            $("#noResultsText").text(state.favoritesOnly && getFavorites().length === 0
                ? t("favoritesEmpty")
                : t("noResults"));
        }

        updateFavBadge();
    }

    // ---------- Mobil menyu ----------
    $("#menuBtn").on("click", function () {
        $("#navLinks").stop(true, true).slideToggle(250);
        const icon = $(this).find("i");
        if (icon.hasClass("fa-bars")) {
            icon.removeClass("fa-bars").addClass("fa-xmark");
        } else {
            icon.removeClass("fa-xmark").addClass("fa-bars");
        }
    });

    $(".nav-links a").on("click", function () {
        if ($(window).width() <= 650) {
            $("#navLinks").slideUp(200);
            $("#menuBtn i").removeClass("fa-xmark").addClass("fa-bars");
        }
    });

    // ---------- Kategoriya, qidiruv, saralash ----------
    $(".category-card").on("click", function () {
        $(".category-card").removeClass("active");
        $(this).addClass("active");
        state.category = $(this).attr("data-category") || "all";
        renderArticles();
    });

    $("#searchInput").on("input", function () {
        state.query = $(this).val();
        renderArticles();
    });

    $("#sortSelect").on("change", function () {
        state.sort = $(this).val();
        renderArticles();
    });

    // ---------- Sevimlilar tugmasi (kategoriyalardagi kabi) ----------
    $("#favFilterBtn").on("click", function () {
        state.favoritesOnly = !state.favoritesOnly;
        renderArticles();
        document.getElementById("articles").scrollIntoView({ behavior: "smooth" });
    });

    $("#resetFilters").on("click", function () {
        state.category = "all";
        state.query = "";
        state.sort = "new";
        state.favoritesOnly = false;
        $("#searchInput").val("");
        $("#sortSelect").val("new");
        $(".category-card").removeClass("active").first().addClass("active");
        renderArticles();
    });

    // ---------- Karta tugmalari (delegatsiya: kartalar dinamik) ----------
    $("#articlesGrid").on("click", ".favorite-btn", function (event) {
        event.stopPropagation();
        const id = parseInt($(this).attr("data-fav"), 10);
        let favorites = getFavorites();
        const index = favorites.indexOf(id);
        if (index === -1) {
            favorites.push(id);
        } else {
            favorites.splice(index, 1);
        }
        saveFavorites(favorites);
        renderArticles();
    });

    $("#articlesGrid").on("click", ".read-more", function () {
        const articleId = $(this).attr("data-article");
        window.location.href = "article.html?id=" + articleId;
    });

    // ---------- Tilni almashtirish ----------
    $("#languageSelect").on("change", function () {
        applyLanguage($(this).val());
        renderCategoryCounts();
        renderArticles();
    });

    // ---------- Kunduzgi / tungi rejim ----------
    function syncThemeIcon() {
        const isLight = document.documentElement.classList.contains("light");
        $("#themeBtn i")
            .removeClass("fa-sun fa-moon")
            .addClass(isLight ? "fa-moon" : "fa-sun");
    }

    $("#themeBtn").on("click", function () {
        const isLight = document.documentElement.classList.toggle("light");
        try { localStorage.setItem("siteTheme", isLight ? "light" : "dark"); } catch (e) { /* ignore */ }
        syncThemeIcon();
    });

    // ---------- Obuna formasi ----------
    $("#newsletterForm").on("submit", function (event) {
        event.preventDefault();
        const email = $("#newsletterEmail").val().trim();
        const $msg = $("#newsletterMsg");
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!valid) {
            $msg.text(t("newsletterError")).addClass("error");
            return;
        }

        let saved = "";
        try { saved = localStorage.getItem("newsletterEmail") || ""; } catch (e) { /* ignore */ }

        if (saved === email) {
            $msg.text(t("newsletterExists")).removeClass("error");
            return;
        }

        try { localStorage.setItem("newsletterEmail", email); } catch (e) { /* ignore */ }
        $msg.text(t("newsletterSuccess")).removeClass("error");
        $("#newsletterEmail").val("");
        showToast(t("newsletterSuccess"));
    });

    // ---------- Yuqoriga qaytish tugmasi ----------
    $(window).on("scroll", function () {
        $("#backToTop").toggleClass("show", $(window).scrollTop() > 600);
    });

    $("#backToTop").on("click", function () {
        $("html, body").animate({ scrollTop: 0 }, 500);
    });

    // ---------- Boshlash ----------
    let savedLanguage = "uz";
    try { savedLanguage = localStorage.getItem("siteLanguage") || "uz"; } catch (e) { /* ignore */ }
    if (!I18N[savedLanguage]) savedLanguage = "uz";

    applyLanguage(savedLanguage);
    syncThemeIcon();
    renderStats();
    renderCategoryCounts();
    renderArticles();

});
