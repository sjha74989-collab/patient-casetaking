// Optional laboratory module. Adds patient.labs[] and patient.schemaVersion (2) to NEW or EDITED records.
// Existing keys (complaint, chiefComplaint, phone, ...) are never renamed; records without labs keep working.
(function () {
    var STATUSES = ["Pending", "Sample Collected", "Report Ready"];
    // Adult reference ranges. hiX = upper limit is exclusive (value >= limit is High). m/f = male/female.
    var CATALOG = [
        { id: "hb", name: "Hemoglobin", unit: "g/dL", m: [13.8, 17.2], f: [12.1, 15.1], src: "MedlinePlus (NLM), Hemoglobin test" },
        { id: "fbg", name: "Fasting Blood Glucose", unit: "mg/dL", all: [70, 100], hiX: 1, src: "CDC: fasting 99 or lower is normal; 70 = usual lower limit (ADA)" },
        { id: "ppg", name: "Post-meal Glucose (2 h)", unit: "mg/dL", all: [70, 140], hiX: 1, src: "CDC: 2-hour value below 140 is normal; 70 = usual lower limit" },
        { id: "wbc", name: "WBC Count", unit: "cells/\u00b5L", all: [4500, 11000], src: "MedlinePlus (NLM), Complete blood count" },
        { id: "plt", name: "Platelet Count", unit: "/\u00b5L", all: [150000, 400000], src: "Cleveland Clinic, Complete blood count" },
        { id: "cr", name: "Serum Creatinine", unit: "mg/dL", m: [0.7, 1.3], f: [0.5, 0.95], src: "MedlinePlus (NLM), Creatinine blood test" },
        { id: "tc", name: "Total Cholesterol", unit: "mg/dL", all: [0, 200], hiX: 1, src: "MedlinePlus (NLM)/NCEP: below 200 desirable, 200-239 borderline, 240+ high" },
        { id: "tsh", name: "TSH", unit: "\u00b5IU/mL", all: [0.5, 5.0], src: "MedlinePlus (NLM), TSH test; labs differ on the upper limit" }
    ];
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function now() { return new Date().toISOString(); }
    function byId(id) { for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) return CATALOG[i]; }
    function rangeFor(t, g) {
        var r = t.all, note = "";
        if (!r) {
            if (g === "Male") r = t.m; else if (g === "Female") r = t.f;
            else { r = [Math.min(t.m[0], t.f[0]), Math.max(t.m[1], t.f[1])]; note = " (combined male/female range)"; }
        }
        var text = r[0] > 0 ? r[0] + " to " + (t.hiX ? "<" : "") + r[1] : (t.hiX ? "below " : "up to ") + r[1];
        return { lo: r[0], hi: r[1], hiX: !!t.hiX, text: text + " " + t.unit + note };
    }
    function flagOf(v, r) { return v < r.lo ? "Low" : (r.hiX ? v >= r.hi : v > r.hi) ? "High" : "Normal"; }

    var ui = { host: null, existing: [], gender: function () { var g = document.getElementById("gender"); return g ? g.value : ""; } };
    ui.CATALOG = CATALOG; ui.STATUSES = STATUSES; ui.rangeFor = rangeFor; ui.flagOf = flagOf;

    function render() {
        var h = '<p style="font-size:13px;color:#718096;margin-bottom:12px">Optional. Tick a test to order it, then update its status. Enter the value once the report is ready.</p>';
        CATALOG.forEach(function (t) {
            h += '<div class="lab-row" data-id="' + t.id + '" style="border:1px solid #dce4ec;border-radius:10px;padding:10px 12px;margin-bottom:8px;background:#fafcff">' +
                '<label style="display:flex;gap:8px;align-items:center;margin:0"><input type="checkbox" class="lab-order" style="width:auto"> ' + esc(t.name) + '</label>' +
                '<div class="lab-detail" style="display:none;margin-top:8px"><select class="lab-status">' +
                STATUSES.map(function (s) { return "<option>" + s + "</option>"; }).join("") + '</select>' +
                '<input type="number" step="any" class="lab-value" placeholder="Result (' + esc(t.unit) + ')" style="margin-top:8px">' +
                '<small class="lab-ref" style="display:block;margin-top:6px;color:#4a5568"></small>' +
                '<small style="color:#718096">Source: ' + esc(t.src) + '</small> <strong class="lab-flag" style="margin-left:6px"></strong></div></div>';
        });
        ui.host.innerHTML = h;
        ui.existing.forEach(function (e) {
            var row = ui.host.querySelector('[data-id="' + e.id + '"]'); if (!row) return;
            row.querySelector(".lab-order").checked = true;
            row.querySelector(".lab-status").value = e.status;
            row.querySelector(".lab-value").value = e.value === "" || e.value == null ? "" : e.value;
        });
        refresh();
    }
    function refresh() {
        if (!ui.host) return;
        var g = ui.gender();
        Array.prototype.forEach.call(ui.host.querySelectorAll(".lab-row"), function (row) {
            var t = byId(row.getAttribute("data-id")), on = row.querySelector(".lab-order").checked;
            row.querySelector(".lab-detail").style.display = on ? "block" : "none";
            var done = row.querySelector(".lab-status").value === "Report Ready", inp = row.querySelector(".lab-value");
            inp.disabled = !done; if (!done) inp.value = "";
            var r = rangeFor(t, g); row.querySelector(".lab-ref").textContent = "Reference: " + r.text;
            var f = row.querySelector(".lab-flag"), v = inp.value;
            f.textContent = !done ? "" : v === "" ? "Enter result value" : flagOf(Number(v), r);
            f.style.color = f.textContent === "Normal" ? "#047857" : f.textContent === "High" || f.textContent === "Low" ? "#b91c1c" : "#718096";
        });
    }
    ui.mount = function (host, existing, genderFn) {
        ui.host = host; ui.existing = existing || []; if (genderFn) ui.gender = genderFn;
        host.addEventListener("change", refresh); host.addEventListener("input", refresh);
        var g = document.getElementById("gender"); if (g) g.addEventListener("change", refresh);
        render();
    };
    ui.reset = function () { if (ui.host) { ui.existing = []; render(); } };
    ui.problems = function () {
        var bad = [];
        Array.prototype.forEach.call(ui.host.querySelectorAll(".lab-row"), function (row) {
            if (row.querySelector(".lab-order").checked && row.querySelector(".lab-status").value === "Report Ready" && row.querySelector(".lab-value").value === "")
                bad.push(byId(row.getAttribute("data-id")).name);
        });
        return bad;
    };
    ui.collect = function () {
        var out = [], g = ui.gender(), prev = {};
        ui.existing.forEach(function (e) { prev[e.id] = e; });
        Array.prototype.forEach.call(ui.host.querySelectorAll(".lab-row"), function (row) {
            if (!row.querySelector(".lab-order").checked) return;
            var t = byId(row.getAttribute("data-id")), p = prev[t.id] || {}, st = row.querySelector(".lab-status").value;
            var raw = row.querySelector(".lab-value").value, r = rangeFor(t, g);
            var val = st === "Report Ready" && raw !== "" ? Number(raw) : "";
            out.push({
                id: t.id, name: t.name, unit: t.unit, status: st, value: val, flag: val === "" ? "" : flagOf(val, r), range: r.text,
                ordered: p.ordered || now(),
                collected: st === "Pending" ? "" : (p.collected || now()),
                reported: st === "Report Ready" ? (p.reported || now()) : ""
            });
        });
        return out;
    };
    ui.summaryHTML = function (labs) {
        if (!Array.isArray(labs) || !labs.length) return "";
        var td = 'style="border:1px solid #ccc;padding:6px 8px;text-align:left"';
        var rows = labs.map(function (e) {
            var res = e.value === "" || e.value == null ? (e.status === "Report Ready" ? "-" : "Awaiting report") : esc(e.value) + " " + esc(e.unit);
            var c = e.flag === "Normal" ? "#047857" : e.flag ? "#b91c1c" : "#444";
            return "<tr><td " + td + ">" + esc(e.name) + "</td><td " + td + ">" + esc(e.status) + "</td><td " + td + ">" + res +
                (e.flag ? ' <b style="color:' + c + '">(' + esc(e.flag) + ")</b>" : "") + "</td><td " + td + ">" + esc(e.range) + "</td></tr>";
        }).join("");
        return '<div class="summary-section" style="margin-top:18px"><h3 style="color:#0f766e;margin:0 0 8px">\ud83e\uddea Laboratory Tests</h3>' +
            '<table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="background:#f1f1f1"><th ' + td + '>Test</th><th ' + td + '>Status</th><th ' + td + '>Result</th><th ' + td + '>Reference</th></tr>' + rows + "</table>" +
            '<p style="font-size:12px;color:#666;margin-top:6px">Reference ranges are general adult values and vary between laboratories. The doctor should interpret results.</p></div>';
    };
    window.LabsUI = ui;
    document.addEventListener("DOMContentLoaded", function () {
        var h = document.getElementById("labsHost"); if (h && !h.getAttribute("data-manual")) ui.mount(h);
    });
})();
