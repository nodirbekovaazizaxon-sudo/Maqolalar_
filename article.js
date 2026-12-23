$(document).ready(function () {

    const I18N = window.SITE_I18N;
    const ARTICLES = window.ARTICLES || [];
    const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200";

    const params = new URLSearchParams(window.location.search);
    const articleId = parseInt(params.get("id"), 10);
    const currentArticle = ARTICLES.filter(function (a) { return a.id === articleId; })[0] || null;

    let lang = "uz";
    try { lang = localStorage.getItem("siteLanguage") || "uz"; } catch (e) { /* ignore */ }
    if (!I18N[lang]) lang = "uz";

    function t(key) {
        return (I18N[lang] && I18N[lang][key]) || I18N.uz[key] || key;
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

    // ---------- Til yorliqlari ----------
    function applyLabels() {
        $("[data-i18n]").each(function () {
            const key = $(this).attr("data-i18n");
            if (t(key)) $(this).html(t(key));
        });
        $("#languageSelect").val(lang);
        $("#themeBtn").attr("aria-label", t("themeToggle"));
        $("#backToTop").attr("aria-label", t("backToTop"));
        $("#footerText").text(fmt(t("footer"), new Date().getFullYear()));
        $("html").attr("lang", lang);
    }

    // ---------- Sevimli holatini yangilash ----------
    function syncFavButton() {
        if (!currentArticle) return;
        const isFav = getFavorites().indexOf(currentArticle.id) !== -1;
        $("#articleFavBtn")
            .toggleClass("faved", isFav)
            .attr("aria-pressed", isFav ? "true" : "false")
            .find("i")
            .removeClass("fa-regular fa-solid")
            .addClass(isFav ? "fa-solid" : "fa-regular");
    }

    // ---------- Karta HTML (o'xshash maqolalar uchun) ----------
    function cardHtml(article) {
        const title = article.title[lang] || article.title.uz;
        const desc = article.desc[lang] || article.desc.uz;
        return '<article class="article-card" data-id="' + article.id + '">' +
            '<div class="article-image">' +
                '<img src="' + escapeHtml(article.image) + '?w=700" alt="' + escapeHtml(title) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMAGE + '\';">' +
                '<span class="article-category">' + escapeHtml(t(article.category)) + '</span>' +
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

    // ---------- Oldingi / keyingi maqola ----------
    function renderArticleNav() {
        const sorted = ARTICLES.slice().sort(function (a, b) {
            return dateValue(b.date) - dateValue(a.date);
        });
        const index = sorted.findIndex(function (a) { return a.id === currentArticle.id; });

        const prev = index > 0 ? sorted[index - 1] : null;
        const next = index >= 0 && index < sorted.length - 1 ? sorted[index + 1] : null;

        if (prev) {
            $("#prevArticleLink")
                .removeAttr("hidden")
                .attr("href", "article.html?id=" + prev.id);
            $("#prevArticleTitle").text(prev.title[lang] || prev.title.uz);
        } else {
            $("#prevArticleLink").attr("hidden", true);
        }

        if (next) {
            $("#nextArticleLink")
                .removeAttr("hidden")
                .attr("href", "article.html?id=" + next.id);
            $("#nextArticleTitle").text(next.title[lang] || next.title.uz);
        } else {
            $("#nextArticleLink").attr("hidden", true);
        }
    }

    // ---------- O'xshash maqolalar ----------
    function renderRelated() {
        const sameCategory = ARTICLES.filter(function (a) {
            return a.id !== currentArticle.id && a.category === currentArticle.category;
        });
        const others = ARTICLES.filter(function (a) {
            return a.id !== currentArticle.id && a.category !== currentArticle.category;
        }).sort(function (a, b) { return dateValue(b.date) - dateValue(a.date); });

        const related = sameCategory.concat(others).slice(0, 3);
        $("#relatedGrid").html(related.map(cardHtml).join(""));
        $("#relatedSection").prop("hidden", related.length === 0);
    }

    // ---------- Maqolani chizish ----------
    function renderArticle() {
        applyLabels();

        if (!currentArticle) {
            $("#articleDetails").attr("hidden", true);
            $("#relatedSection").attr("hidden", true);
            $("#notFound").removeAttr("hidden");
            document.title = t("notFound") + " | ILM VA OLAM";
            return;
        }

        $("#notFound").attr("hidden", true);
        $("#articleDetails").removeAttr("hidden");

        const title = currentArticle.title[lang] || currentArticle.title.uz;
        const intro = currentArticle.intro[lang] || currentArticle.intro.uz;
        const sections = currentArticle.content[lang] || currentArticle.content.uz;

        $("#articleCategory").text(t(currentArticle.category));
        $("#articleTitle").text(title);
        $("#articleIntro").text(intro);
        $("#authorText").text(t("author"));
        $("#articleDate").text(currentArticle.date);
        $("#readingTime").text(fmt(t("readingTime"), currentArticle.minutes));

        $("#articleImage")
            .attr("src", currentArticle.image + "?w=1200")
            .attr("alt", title);

        const $content = $("#articleContent").empty();
        sections.forEach(function (section) {
            $content.append($("<h2></h2>").text(section[0]));
            $content.append($("<p></p>").text(section[1]));
        });

        // Telegram orqali ulashish havolasi
        const shareUrl = encodeURIComponent(window.location.href);
        const shareText = encodeURIComponent(title);
        $("#shareTelegram").attr("href", "https://t.me/share/url?url=" + shareUrl + "&text=" + shareText);

        syncFavButton();
        renderArticleNav();
        renderRelated();

        document.title = title + " | ILM VA OLAM";
    }

    renderArticle();

    // ---------- Tilni almashtirish ----------
    $("#languageSelect").on("change", function () {
        lang = $(this).val();
        if (!I18N[lang]) lang = "uz";
        try { localStorage.setItem("siteLanguage", lang); } catch (e) { /* ignore */ }
        renderArticle();
    });

    // ---------- Kunduzgi / tungi rejim ----------
    function syncThemeIcon() {
        const isLight = document.documentElement.classList.contains("light");
        $("#themeBtn i")
            .removeClass("fa-sun fa-moon")
            .addClass(isLight ? "fa-moon" : "fa-sun");
    }
    syncThemeIcon();

    $("#themeBtn").on("click", function () {
        const isLight = document.documentElement.classList.toggle("light");
        try { localStorage.setItem("siteTheme", isLight ? "light" : "dark"); } catch (e) { /* ignore */ }
        syncThemeIcon();
    });

    // ---------- Sevimlilarga qo'shish ----------
    $("#articleFavBtn").on("click", function () {
        if (!currentArticle) return;
        let favorites = getFavorites();
        const index = favorites.indexOf(currentArticle.id);
        if (index === -1) {
            favorites.push(currentArticle.id);
        } else {
            favorites.splice(index, 1);
        }
        saveFavorites(favorites);
        syncFavButton();
    });

    // ---------- Havolani nusxalash ----------
    $("#copyLinkBtn").on("click", function () {
        const url = window.location.href;
        function done(ok) {
            showToast(t(ok ? "copied" : "copiedFail"));
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
        } else {
            const temp = document.createElement("textarea");
            temp.value = url;
            document.body.appendChild(temp);
            temp.select();
            let ok = false;
            try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
            document.body.removeChild(temp);
            done(ok);
        }
    });

    // ---------- O'xshash maqolani ochish ----------
    $("#relatedGrid").on("click", ".read-more", function () {
        window.location.href = "article.html?id=" + $(this).attr("data-article");
    });

    // ---------- O'qish jarayoni chizig'i + yuqoriga tugmasi ----------
    $(window).on("scroll", function () {
        const scrollTop = $(window).scrollTop();
        const docHeight = $(document).height() - $(window).height();
        const percent = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        $("#readingProgress").css("width", percent + "%");
        $("#backToTop").toggleClass("show", scrollTop > 600);
    });

    $("#backToTop").on("click", function () {
        $("html, body").animate({ scrollTop: 0 }, 500);
    });

    $("#footerTopLink").on("click", function (event) {
        event.preventDefault();
        $("html, body").animate({ scrollTop: 0 }, 500);
    });

});
