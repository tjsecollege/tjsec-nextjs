/* Home page Application Form (#contact-form):
 * - the City list follows the chosen State (its districts); "Other" state asks for the city as text
 * - checks the fields, then sends them to /api/apply (stored in WordPress → Applications and emailed)
 * Keep the state names in step with lib/applicationForm.js. */
(function () {
  var CITIES = {
    "Tamil Nadu": ["Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kancheepuram", "Kanniyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"],
    "Kerala": ["Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"],
    "Karnataka": ["Bagalkote", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru South (Ramanagara)", "Bengaluru Urban", "Bidar", "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Hassan", "Haveri", "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru", "Raichur", "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada", "Vijayanagara", "Vijayapura", "Yadgir"],
    "Andhra Pradesh": ["Alluri Sitharama Raju", "Anakapalli", "Anantapur", "Annamayya", "Bapatla", "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur", "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR", "Palnadu", "Parvathipuram Manyam", "Prakasam", "Sri Potti Sriramulu Nellore", "Sri Sathya Sai", "Srikakulam", "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa"],
    "Telangana": ["Adilabad", "Bhadradri Kothagudem", "Hanumakonda", "Hyderabad", "Jagtial", "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam", "Kumuram Bheem Asifabad", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak", "Medchal–Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri"]
  };

  // Programmes as on the website (Programmes Offered); same names as lib/applicationForm.js.
  var PROGRAMS = {
    "Undergraduate (UG)": ["B.E. Computer Science and Engineering", "B.E. Computer Science and Engineering (AI & ML)", "B.E. Electronics and Communication Engineering", "B.E. Electrical and Electronics Engineering", "B.E. Mechanical Engineering", "B.Tech. Information Technology", "B.Tech. Artificial Intelligence and Data Science (AIDS)"],
    "Postgraduate (PG)": ["M.E. Computer Science and Engineering", "M.E. VLSI & Design", "MBA – Master of Business Administration"]
  };

  // A select's first, hidden "Select …" choice (shown in the box, not in the open list).
  function placeholder(select, text) {
    select.innerHTML = "";
    var o = document.createElement("option");
    o.value = "";
    o.disabled = true;
    o.selected = true;
    o.hidden = true;
    o.textContent = text;
    select.appendChild(o);
  }
  function addOptions(parent, names) {
    names.forEach(function (name) {
      var o = document.createElement("option");
      o.value = name;
      o.textContent = name;
      parent.appendChild(o);
    });
  }

  function init() {
    var form = document.getElementById("contact-form");
    if (!form || form.dataset.ready) return;
    form.dataset.ready = "1";
    var state = form.querySelector("#state");
    var city = form.querySelector("#city");
    var degree = form.querySelector("#degree");
    var program = form.querySelector("#program");
    var cityText = form.querySelector("#city-other");
    var button = form.querySelector('button[type="submit"]');
    var box = document.getElementById("form-messages");
    var startedAt = Date.now();

    function fillCities() {
      var list = CITIES[state.value];
      placeholder(city, state.value ? "Select City / District *" : "Select State first");
      addOptions(city, list ? list.concat(["Other"]) : []);
      var other = state.value === "Other";
      city.closest(".col-md-6").style.display = other ? "none" : "";
      cityText.closest(".col-md-6").style.display = other ? "" : "none";
      city.disabled = !list;
    }
    state.addEventListener("change", fillCities);
    city.addEventListener("change", function () {
      // "Other" district: ask for the place as text
      var otherCity = city.value === "Other";
      cityText.closest(".col-md-6").style.display = otherCity || state.value === "Other" ? "" : "none";
      if (otherCity) cityText.focus();
    });
    fillCities();

    // Program list: only the chosen degree's programmes (both groups until a degree is chosen).
    function fillPrograms() {
      var keep = program.value;
      placeholder(program, "Select Program *");
      Object.keys(PROGRAMS).forEach(function (d) {
        if (degree.value && degree.value !== d) return;
        var group = document.createElement("optgroup");
        group.label = d;
        addOptions(group, PROGRAMS[d]);
        program.appendChild(group);
      });
      if (keep && (PROGRAMS[degree.value] || []).indexOf(keep) >= 0) program.value = keep;
    }
    degree.addEventListener("change", fillPrograms);
    fillPrograms();

    function show(kind, text) {
      box.className = "tjs-form-message " + kind;
      box.textContent = text;
      box.scrollIntoView({ block: "nearest" });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var v = function (id) { var el = form.querySelector(id); return el ? el.value.trim() : ""; };
      var cityValue = state.value === "Other" || city.value === "Other" ? v("#city-other") : city.value;
      var mobile = v("#phone").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
      var problems = [
        [v("#name").length < 2, "Please enter your name."],
        [!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("#email")), "Please enter a valid email address."],
        [!/^[6-9]\d{9}$/.test(mobile), "Please enter a valid 10-digit mobile number."],
        [!state.value, "Please select your state."],
        [!cityValue, "Please select your city / district."],
        [!v("#degree"), "Please select a degree."],
        [!v("#program"), "Please select a program."],
        [!form.querySelector("#consent").checked, "Please tick the box to allow us to contact you."]
      ];
      for (var i = 0; i < problems.length; i++) {
        if (problems[i][0]) return show("error", problems[i][1]);
      }
      button.disabled = true;
      var label = button.textContent;
      button.textContent = "Sending…";
      fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v("#name"), email: v("#email"), mobile: mobile, state: state.value, city: cityValue,
          degree: v("#degree"), program: v("#program"), message: v("#message"),
          consent: true, website: v("#website"), startedAt: startedAt, page: location.href
        })
      })
        .then(function (res) { return res.json().then(function (out) { return { res: res, out: out }; }); })
        .then(function (r) {
          if (r.res.ok && r.out.ok) {
            form.reset();
            fillCities();
            fillPrograms();
            show("success", "Thank you! Your application has been received. Our admissions team will contact you soon.");
          } else {
            show("error", r.out.error || "Sorry, your application could not be sent. Please try again.");
          }
        })
        .catch(function () { show("error", "Sorry, we could not send your application. Please check your connection and try again."); })
        .then(function () { button.disabled = false; button.textContent = label; });
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  // The home page can be re-rendered by in-site navigation: set up any new copy of the form.
  new MutationObserver(init).observe(document.body, { childList: true, subtree: true });
})();
