(function () {
    "use strict";

    // What Tara knows: the same facts as the website (Home, Programmes Offered, Placements,
    // Campus Life pages, Contact). Links to site pages open in the same tab; /#contact is
    // the home page Application Form.
    var WHATSAPP = "https://wa.me/918508353535?text=Hi%2C%20I%20would%20like%20to%20know%20about%20admissions%20at%20T.J.S%20Engineering%20College.";
    var FORM = { text: "Open Application Form", href: "/#contact" };
    var CALL = { text: "Call 044-27967602", href: "tel:+914427967602" };
    var CHAT = { text: "WhatsApp Us", href: WHATSAPP };

    var TOPICS = {
        apply: {
            label: "Apply Now",
            keywords: ["apply", "application", "admission form", "join", "enroll", "enrol", "register", "seat"],
            reply: "Admissions 2027-2028 are open! Fill our quick Application Form with your name, mobile, email and preferred programme — our admission team will call you with eligibility and fee details. For B.E./B.Tech counselling, our TNEA Code is 1241.",
            actions: [FORM, CHAT, CALL]
        },
        admission: {
            label: "Admission Process",
            keywords: ["admission process", "eligibility", "eligible", "how to apply", "procedure", "cutoff", "cut off", "tnea", "tancet", "counselling", "counseling", "code", "documents", "lateral"],
            reply: "B.E./B.Tech: choose T.J.S Engineering College in TNEA counselling using our TNEA Code 1241. For all UG and PG programmes you can also fill our Application Form — our admission counsellors will guide you on eligibility, documents and fees.",
            actions: [FORM, { text: "Programmes Offered", href: "/programmes-offered" }]
        },
        courses: {
            label: "Courses Offered",
            keywords: ["course", "courses", "department", "departments", "program", "programs", "programme", "programmes", "branch", "branches", "degree", "b.e", "b.tech", "ug", "pg", "engineering"],
            reply: "UG (B.E./B.Tech): Computer Science and Engineering, CSE (AI & ML), Electronics and Communication Engineering, Electrical and Electronics Engineering, Mechanical Engineering, Information Technology, and Artificial Intelligence and Data Science. PG: M.E. Computer Science and Engineering, M.E. VLSI & Design, and MBA. Ask me about any of them!",
            actions: [{ text: "Programmes Offered", href: "/programmes-offered" }, FORM]
        },
        placements: {
            label: "Placements",
            keywords: ["placement", "placements", "placed", "job", "jobs", "company", "companies", "recruiter", "recruiters", "package", "salary", "career", "internship"],
            reply: "T.J.S has a 90% placement record, with 4.5K+ students placed. Our Training & Placement Cell (Career Development Centre) works with recruiters such as TCS, Cognizant, Hexaware, Wipro Infrastructure Engineering, Ashok Leyland, Michelin, Movate and AVASOFT.",
            actions: [{ text: "See Placements", href: "/placements" }]
        },
        hostel: {
            label: "Hostel",
            keywords: ["hostel", "hostels", "room", "rooms", "stay", "accommodation", "mess", "warden"],
            reply: "We have separate hostels for boys and girls with Wi-Fi, a hygienic mess, 24-hour drinking water, hot water, washing machines, power backup, CCTV, 24-hour security, separate wardens, a study hall, games and a TV room, plus medical and first-aid support.",
            actions: [{ text: "Student Hostel", href: "/campus-life/student-hostel" }]
        },
        transport: {
            label: "Transport",
            keywords: ["transport", "bus", "buses", "route", "routes", "van", "travel", "pickup", "pick up"],
            reply: "College buses run on 19 routes, including Thiruvallur, Avadi, Redhills, Periyapalayam, Thirumangalam, Thiruvotriyur, Manali, Ennore, Pulicat, Uthukottai and Sathyavedu. Route numbers and driver contacts are on the Transport page.",
            actions: [{ text: "Bus Routes", href: "/campus-life/transport" }]
        },
        campus: {
            label: "Campus Life",
            keywords: ["campus", "life", "library", "books", "sports", "games", "club", "clubs", "nss", "canteen", "food", "medical", "wellness", "facilities", "facility", "gallery"],
            reply: "Campus life at T.J.S includes a library with 18,000+ books and NPTEL access, sports and fitness facilities, student clubs (Cultural, NSS, YRC, EDC), a canteen, an on-campus Medical Centre and a Wellness Centre, alongside our hostels and college buses.",
            actions: [{ text: "Library", href: "/campus-life/library" }, { text: "Sports & Fitness", href: "/campus-life/sports-fitness" }, { text: "Gallery", href: "/campus-life/gallery" }]
        },
        events: {
            label: "Events",
            keywords: ["event", "events", "symposium", "hackathon", "fest", "workshop", "seminar", "fdp", "conference", "news", "blog"],
            reply: "See what's coming up and what's happened on campus — symposiums, hackathons, workshops and more — on our Events page, and the latest updates on Blog & News.",
            actions: [{ text: "Upcoming Events", href: "/events" }, { text: "Blog & News", href: "/blog" }]
        },
        scholarship: {
            label: "Scholarships",
            keywords: ["scholarship", "scholarships", "waiver", "financial aid", "financial help", "concession", "nsp"],
            reply: "Eligible students can apply for government scholarships through the National Scholarship Portal (for example post-matric scholarships). Our Scholarship page lists the schemes with guidelines, and our admission team can help you with the process.",
            actions: [{ text: "Scholarship Schemes", href: "/campus-life/scholarship" }, CALL]
        },
        fees: {
            label: "Fees",
            keywords: ["fee", "fees", "cost", "tuition", "payment", "pay"],
            reply: "Fees depend on the programme and admission quota. Call or WhatsApp our admission team and they'll share the exact fee details for the course you're interested in.",
            actions: [CHAT, CALL, FORM]
        },
        contact: {
            label: "Contact Details",
            keywords: ["contact", "phone", "call", "email", "mail", "address", "location", "where", "reach", "number", "whatsapp", "map", "directions"],
            reply: "Call 044-27967602 / 604 / 605, WhatsApp +91 85083 53535 or email admission@tjsec.ac.in. Address: T.J.S Nagar, Peruvoyal, Kavarapettai, Near Redhills, Gummidipoondi Taluk, Thiruvallur Dist – 601206.",
            actions: [CALL, CHAT, { text: "Email Us", href: "mailto:admission@tjsec.ac.in" }, { text: "Locate Us", href: "https://www.google.com/maps/search/?api=1&query=T.J.S+Engineering+College+Peruvoyal+Kavarapettai+Gummidipoondi" }]
        },
        about: {
            label: "About College",
            keywords: ["about", "college", "history", "naac", "accredit", "accreditation", "established", "founded", "autonomous", "aicte", "anna university", "affiliated", "nirf", "ranking", "rank", "iso"],
            reply: "T.J.S Engineering College was established in 2009 by the T.J.Sivananda Mudaliar Educational Trust. We're an autonomous institution affiliated to Anna University and approved by AICTE, with NAAC 'A' Grade and ISO 9001:2015 certification — 5,000+ students, 87+ faculty and 10+ programmes, about 30 km from Chennai.",
            actions: [{ text: "About T.J.S", href: "/about" }, { text: "Approval & Affiliation", href: "/about/approval-affiliation" }]
        }
    };

    // Quick-reply buttons, in order (Campus Life and Fees are reached by typing).
    var TOPIC_ORDER = ["apply", "courses", "admission", "placements", "hostel", "transport", "events", "scholarship", "contact", "about"];
    // Order used when matching typed questions: specific topics before broad ones.
    var MATCH_ORDER = ["fees", "scholarship", "hostel", "transport", "events", "placements", "admission", "apply", "contact", "campus", "courses", "about"];

    // Typed questions that name a programme get that department's page.
    var DEPARTMENTS = [
        { re: /\bm\.?\s?e\.?\b.*\b(cse|computer)|\bpg\b.*\bcse\b/, name: "M.E. Computer Science and Engineering", href: "/departments/me-cse" },
        { re: /\bvlsi\b/, name: "M.E. VLSI & Design", href: "/departments/me-vlsi" },
        { re: /\bmba\b|business administration/, name: "MBA – Master of Business Administration", href: "/departments/mba" },
        { re: /\baiml\b|\bai\s?(&|and)?\s?ml\b|machine learning/, name: "B.E. Computer Science and Engineering (AI & ML)", href: "/departments/aiml" },
        { re: /\baids\b|\bai\s?(&|and)?\s?ds\b|data science/, name: "B.Tech. Artificial Intelligence and Data Science", href: "/departments/aids" },
        { re: /\bcse\b|computer science/, name: "B.E. Computer Science and Engineering", href: "/departments/cse" },
        { re: /\bece\b|electronics and communication|electronics & communication/, name: "B.E. Electronics and Communication Engineering", href: "/departments/ece" },
        { re: /\beee\b|electrical/, name: "B.E. Electrical and Electronics Engineering", href: "/departments/eee" },
        { re: /\bmech\b|mechanical/, name: "B.E. Mechanical Engineering", href: "/departments/mech" },
        // "IT" only in capitals (so "is it…" does not match), or spelt out
        { re: /information technology/, caps: /\bIT\b/, name: "B.Tech. Information Technology", href: "/departments/it" }
    ];

    var FALLBACK = "I'm still learning! For an exact answer please call 044-27967602, WhatsApp +91 85083 53535 or email admission@tjsec.ac.in — or pick a topic below.";

    function hasWord(text, keyword) {
        var escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp("(^|[^a-z0-9])" + escaped + "($|[^a-z0-9])").test(text);
    }

    function findTopicByKeyword(text) {
        var lower = text.toLowerCase();
        if (/^\s*(hi+|hello+|hey+|hai|vanakkam|good (morning|afternoon|evening))\b/.test(lower)) {
            return { reply: "Hello! 😊 I can help with admissions, courses, placements, hostel, transport, scholarships and events. What would you like to know?" };
        }
        for (var d = 0; d < DEPARTMENTS.length; d++) {
            if (DEPARTMENTS[d].re.test(lower) || (DEPARTMENTS[d].caps && DEPARTMENTS[d].caps.test(text))) {
                var dept = DEPARTMENTS[d];
                return {
                    reply: dept.name + " is offered at T.J.S Engineering College. The department page has its labs, faculty, achievements and placement details — and our admission team can share eligibility and fees." +
                        (/^B\./.test(dept.name) ? " For B.E./B.Tech counselling, our TNEA Code is 1241." : ""),
                    actions: [{ text: "View Department", href: dept.href }, FORM]
                };
            }
        }
        for (var i = 0; i < MATCH_ORDER.length; i++) {
            var topic = TOPICS[MATCH_ORDER[i]];
            for (var j = 0; j < topic.keywords.length; j++) {
                if (hasWord(lower, topic.keywords[j])) {
                    return topic;
                }
            }
        }
        return null;
    }

    function initTjsChatbot() {
        var root = document.getElementById("tjsChatbot");
        if (!root) return;

        var toggleBtn = document.getElementById("tjsChatbotToggle");
        var body = document.getElementById("tjsChatbotBody");
        var form = document.getElementById("tjsChatbotForm");
        var input = document.getElementById("tjsChatbotInput");
        var restartBtn = document.getElementById("tjsChatbotRestart");
        var minimizeBtn = document.getElementById("tjsChatbotMinimize");
        var teaser = document.getElementById("tjsChatbotTeaser");
        var teaserClose = document.getElementById("tjsChatbotTeaserClose");

        function scrollToBottom() {
            body.scrollTop = body.scrollHeight;
        }

        function scrollElementIntoView(el) {
            if (!el) return;
            var overflowing = body.scrollHeight > body.clientHeight + 1;
            if (!overflowing) return;
            el.scrollIntoView({ block: "start" });
        }

        function addBotMessage(text, actions) {
            var msg = document.createElement("div");
            msg.className = "tjs-msg bot";
            msg.textContent = text;

            if (actions && actions.length) {
                var wrap = document.createElement("div");
                wrap.className = "tjs-msg-actions";
                actions.forEach(function (action) {
                    var a = document.createElement("a");
                    a.href = action.href;
                    a.textContent = action.text;
                    if (/^https?:/.test(action.href)) {
                        a.target = "_blank"; // WhatsApp, maps
                        a.rel = "noopener";
                    } else if (action.href.charAt(0) === "/" || action.href.charAt(0) === "#") {
                        a.addEventListener("click", function () {
                            closePanel(); // site page (or the home Application Form)
                        });
                    }
                    wrap.appendChild(a);
                });
                msg.appendChild(wrap);
            }

            body.appendChild(msg);
            scrollElementIntoView(msg);
        }

        function addUserMessage(text) {
            var msg = document.createElement("div");
            msg.className = "tjs-msg user";
            msg.textContent = text;
            body.appendChild(msg);
            scrollElementIntoView(msg);
        }

        function showTyping(callback) {
            var typing = document.createElement("div");
            typing.className = "tjs-msg bot typing";
            typing.innerHTML = "<span></span><span></span><span></span>";
            body.appendChild(typing);
            scrollElementIntoView(typing);
            setTimeout(function () {
                typing.remove();
                callback();
            }, 550);
        }

        function renderQuickReplies() {
            var existing = body.querySelector(".tjs-chatbot-quickreplies");
            if (existing) existing.remove();

            var wrap = document.createElement("div");
            wrap.className = "tjs-chatbot-quickreplies";
            TOPIC_ORDER.forEach(function (key) {
                var topic = TOPICS[key];
                var btn = document.createElement("button");
                btn.type = "button";
                btn.textContent = topic.label;
                btn.addEventListener("click", function () {
                    handleTopic(topic, topic.label);
                });
                wrap.appendChild(btn);
            });
            body.appendChild(wrap);
        }

        function handleTopic(topic, userText) {
            if (userText) addUserMessage(userText);
            showTyping(function () {
                addBotMessage(topic.reply, topic.actions);
                showTyping(function () {
                    renderQuickReplies();
                });
            });
        }

        function handleFreeText(text) {
            addUserMessage(text);
            var topic = findTopicByKeyword(text);
            showTyping(function () {
                if (topic) {
                    addBotMessage(topic.reply, topic.actions);
                } else {
                    addBotMessage(FALLBACK);
                }
                showTyping(function () {
                    renderQuickReplies();
                });
            });
        }

        function startConversation() {
            body.innerHTML = "";
            addBotMessage("Hello! I'm Tara — your Admission Assistant at T.J.S Engineering College 👋");
            addBotMessage("Admissions 2027-2028 Open! TNEA Code 1241 | NAAC 'A' Grade | AICTE Approved | 90% Placements. How can I help you today?");
            renderQuickReplies();
        }

        function openPanel() {
            root.classList.add("is-open");
            hideTeaser();
            input.focus();
        }

        function closePanel() {
            root.classList.remove("is-open");
        }

        function togglePanel() {
            if (root.classList.contains("is-open")) {
                closePanel();
            } else {
                openPanel();
            }
        }

        function hideTeaser() {
            if (teaser) teaser.classList.remove("is-visible");
        }

        body.addEventListener("wheel", function (e) {
            e.stopPropagation();
        }, { passive: true });

        body.addEventListener("touchmove", function (e) {
            e.stopPropagation();
        }, { passive: true });

        toggleBtn.addEventListener("click", togglePanel);
        minimizeBtn.addEventListener("click", closePanel);
        restartBtn.addEventListener("click", startConversation);

        if (teaserClose) {
            teaserClose.addEventListener("click", function (e) {
                e.stopPropagation();
                hideTeaser();
                try { sessionStorage.setItem("tjsChatbotTeaserDismissed", "1"); } catch (err) {}
            });
        }

        if (teaser) {
            teaser.addEventListener("click", openPanel);

            var dismissed = false;
            try { dismissed = sessionStorage.getItem("tjsChatbotTeaserDismissed") === "1"; } catch (err) {}

            if (!dismissed) {
                setTimeout(function () {
                    if (!root.classList.contains("is-open")) {
                        teaser.classList.add("is-visible");
                    }
                }, 2500);

                setTimeout(function () {
                    hideTeaser();
                }, 12000);
            }
        }

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var text = input.value.trim();
            if (!text) return;
            input.value = "";
            handleFreeText(text);
        });

        startConversation();
    }

    // next/script's afterInteractive strategy runs this well after the
    // initial DOMContentLoaded event has already fired, so waiting for
    // that event (as this script originally did as a static <script> tag
    // parsed inline) would never invoke the handler.
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initTjsChatbot);
    } else {
        initTjsChatbot();
    }
})();
