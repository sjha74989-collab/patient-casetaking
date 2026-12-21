// Export / Import of saved patient records (JSON file).
// Import only MERGES: it never deletes or overwrites existing records.
function readPatients() {
    try { return JSON.parse(localStorage.getItem("patients")) || []; } catch (e) { return []; }
}

async function exportPatients() {
    const patients = readPatients();
    if (patients.length === 0) { alert("No patient records to export."); return; }
    const data = JSON.stringify({
        app: "patient-case-taking", schemaVersion: 1,
        exportedAt: new Date().toISOString(), patients: patients
    }, null, 2);
    const name = "patient-records-" + new Date().toISOString().slice(0, 10) + ".json";
    const file = new File([data], name, { type: "application/json" });
    try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: name });
            return;
        }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
}

function importPatients(input) {
    const f = input.files && input.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = function () {
        try {
            const parsed = JSON.parse(reader.result);
            const incoming = Array.isArray(parsed) ? parsed : parsed.patients;
            if (!Array.isArray(incoming)) throw new Error("bad format");
            const current = readPatients();
            localStorage.setItem("patients_backup_before_import", JSON.stringify(current));
            const byId = {};
            current.forEach(function (p) { byId[String(p.patientId)] = p; });
            let added = 0, duplicates = 0, invalid = 0; const conflicts = [];
            incoming.forEach(function (p) {
                if (!p || !p.patientId) { invalid++; return; }
                const old = byId[String(p.patientId)];
                if (!old) { current.push(p); byId[String(p.patientId)] = p; added++; }
                else if (old.name === p.name) { duplicates++; }
                else { conflicts.push(p.patientId); }
            });
            localStorage.setItem("patients", JSON.stringify(current));
            alert("Import finished.\nAdded: " + added + "\nAlready present: " + duplicates +
                  "\nInvalid: " + invalid +
                  (conflicts.length ? "\nSame ID but different patient (not imported): " + conflicts.join(", ") : ""));
            if (typeof displayDashboard === "function") displayDashboard();
        } catch (e) {
            alert("This file is not a valid patient records backup. Nothing was changed.");
        }
        input.value = "";
    };
    reader.readAsText(f);
}
