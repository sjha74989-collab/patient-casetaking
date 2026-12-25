// Optional backend. Leave empty to work fully on this device.
// When the API is deployed, set its HTTPS address here, e.g. "https://api.example.com"
const API_BASE = "";

function sendToBackend(patient) {
    if (!API_BASE || !patient) return;
    // Browsers block http:// calls made from an https:// page, so skip them.
    if (location.protocol === "https:" && !API_BASE.startsWith("https://")) return;
    try {
        fetch(API_BASE + "/api/cases", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patient)
        }).catch(function (e) { console.warn("Backend not reachable; saved on this device only.", e); });
    } catch (e) { /* local save is never blocked */ }
}

// ==========================================
// PATIENT ID
// ==========================================

function generatePatientId() {

    const number = Math.floor(1000 + Math.random() * 9000);

    return "PT-" + number;
}

let patientId = generatePatientId();

document.getElementById("patientId").textContent = patientId;


// ==========================================
// SMART QUESTIONS
// ==========================================

const smartQuestions = {

    "Fever": [
        "When did the fever start?",
        "Is the fever continuous or intermittent?"
    ],

    "Headache": [
        "Where is the headache located?",
        "How severe is the headache?"
    ],

    "Cough": [
        "Is the cough dry or with mucus?",
        "How long have you had the cough?"
    ],

    "Vomiting": [
        "How many times have you vomited?",
        "Is there abdominal discomfort?"
    ],

    "Abdominal Pain": [
        "Where exactly is the pain?",
        "Does anything make the pain better or worse?"
    ],

    "Breathing Difficulty": [
        "When did the breathing difficulty begin?",
        "Does it occur during activity or even at rest?"
    ]

};


const checkboxes =
    document.querySelectorAll(
        '.symptom input[type="checkbox"]'
    );


checkboxes.forEach(function(checkbox) {

    checkbox.addEventListener("change", updateQuestions);

});


function updateQuestions() {

    const container =
        document.getElementById("questionContainer");

    const smartSection =
        document.getElementById("smartQuestions");

    container.innerHTML = "";

    let selected = [];

    checkboxes.forEach(function(box) {

        if (box.checked) {

            selected.push(box.value);

        }

    });


    if (selected.length === 0) {

        smartSection.style.display = "none";

        return;

    }


    smartSection.style.display = "block";


    selected.forEach(function(symptom) {

        if (!smartQuestions[symptom]) return;


        smartQuestions[symptom].forEach(function(question) {

            const div =
                document.createElement("div");

            div.className = "question";


            div.innerHTML = `
                <label>${question}</label>

                <input
                    type="text"
                    class="smart-answer"
                    data-question="${question}"
                    placeholder="Enter answer..."
                >
            `;


            container.appendChild(div);

        });

    });

}


// ==========================================
// FORM SUBMIT
// ==========================================

const form =
    document.getElementById("patientForm");


form.addEventListener("submit", function(event) {

    event.preventDefault();


    // Patient information

    const name =
        document.getElementById("name").value;

    const age =
        document.getElementById("age").value;

    const gender =
        document.getElementById("gender").value;

    const phone =
        document.getElementById("phone").value;


    // Complaint

    const complaint =
        document.getElementById("complaint").value;

    const duration =
        document.getElementById("duration").value;

    const severity =
        document.getElementById("severity").value;


    // Symptoms

    let symptoms = [];

    checkboxes.forEach(function(box) {

        if (box.checked) {

            symptoms.push(box.value);

        }

    });


    const otherSymptoms =
        document.getElementById("otherSymptoms").value;


    // History

    const history =
        document.getElementById("history").value;

    const medication =
        document.getElementById("medication").value;

    const allergy =
        document.getElementById("allergy").value;

    const notes =
        document.getElementById("notes").value;


    // Smart answers

    let smartAnswersHTML = "";


    const answers =
        document.querySelectorAll(".smart-answer");


    answers.forEach(function(answer) {

        if (answer.value.trim() !== "") {

            smartAnswersHTML += `
                <p>
                    <strong>${answer.dataset.question}</strong><br>
                    ${answer.value}
                </p>
            `;

        }

    });


    // Symptoms text

    let symptomsText =
        symptoms.length > 0
        ? symptoms.join(", ")
        : "None selected";


    if (otherSymptoms.trim() !== "") {

        symptomsText +=
            ", " + otherSymptoms;

    }


    // ==========================================
    // SUMMARY
    // ==========================================

    const summary =
        document.getElementById("summary");


    summary.innerHTML = `

        <div class="summary-section">

            <h3>Patient Information</h3>

            <p>
                <strong>Name:</strong> ${name}<br>

                <strong>Age:</strong> ${age}<br>

                <strong>Gender:</strong> ${gender}<br>

                <strong>Phone:</strong>
                ${phone || "Not provided"}
            </p>

        </div>


        <div class="summary-section">

            <h3>Chief Complaint</h3>

            <p>
                <strong>Complaint:</strong>
                ${complaint}<br>

                <strong>Duration:</strong>
                ${duration || "Not provided"}<br>

                <strong>Severity:</strong>
                ${severity || "Not specified"}
            </p>

        </div>


        <div class="summary-section">

            <h3>Symptoms</h3>

            <p>${symptomsText}</p>

        </div>


        ${
            smartAnswersHTML
            ?
            `
            <div class="summary-section">

                <h3>Additional Responses</h3>

                ${smartAnswersHTML}

            </div>
            `
            :
            ""
        }


        <div class="summary-section">

            <h3>Medical History</h3>

            <p>

                <strong>Previous Diseases:</strong><br>
                ${history || "None provided"}

                <br><br>

                <strong>Current Medication:</strong><br>
                ${medication || "None provided"}

                <br><br>

                <strong>Allergies:</strong><br>
                ${allergy || "None provided"}

            </p>

        </div>


        <div class="summary-section">

            <h3>Additional Notes</h3>

            <p>
                ${notes || "No additional notes"}
            </p>

        </div>

    `;


    document.getElementById("summaryPatientId")
        .textContent = patientId;


    document.getElementById("result")
        .style.display = "block";
// Dynamic AYUSH Dosha Assessment Call
analyzeAyushDosha(symptoms + " " + complaint + " " + notes);

    document.getElementById("result")
        .scrollIntoView({
            behavior: "smooth"
        });
window.currentPatient = {
    patientId: patientId,
    name: name,
    age: age,
    gender: gender,
    phone: phone,
    complaint: complaint,
    duration: duration,
    severity: severity,
    symptoms: symptoms,
    otherSymptoms: otherSymptoms,
    history: history,
    medication: medication,
    allergy: allergy,
    notes: notes,
    followUp: Array.from(document.querySelectorAll(".smart-answer"))
        .filter(function (a) { return a.value.trim() !== ""; })
        .map(function (a) { return { question: a.dataset.question, answer: a.value.trim() }; }),
    schemaVersion: 2,
    labs: window.LabsUI ? LabsUI.collect() : [],
    date: new Date().toLocaleString()
};
try { if (window.LabsUI) document.getElementById("summary").insertAdjacentHTML("beforeend", LabsUI.summaryHTML(window.currentPatient.labs)); } catch (e) {}

});
// ==========================================
// RESET
// ==========================================

document
    .getElementById("resetBtn")
    .addEventListener("click", function() {

        form.reset();

        document.getElementById("smartQuestions")
            .style.display = "none";

        document.getElementById("questionContainer")
            .innerHTML = "";

        document.getElementById("result")
            .style.display = "none";


        patientId = generatePatientId();
        if (window.LabsUI) LabsUI.reset();

        document.getElementById("patientId")
            .textContent = patientId;
            window.currentPatient = null;

    });


// ==========================================
// PROGRESS BAR
// ==========================================

const inputs =
    form.querySelectorAll("input, select, textarea");


inputs.forEach(function(input) {

    input.addEventListener("input", updateProgress);

    input.addEventListener("change", updateProgress);

});


function updateProgress() {

    let filled = 0;

    inputs.forEach(function(input) {

        if (input.value.trim() !== "") {

            filled++;

        }

    });


    const percentage =
        Math.min(
            100,
            Math.round(
                (filled / inputs.length) * 100
            )
        );


    document.getElementById("progressBar")
        .style.width = percentage + "%";

}
// ==========================================
// SAVE CASE FUNCTIONALITY
// ==========================================
// Save handler: a single handler (saves or updates) is defined further below.
// ==========================================
// DASHBOARD & SEARCH FUNCTIONALITY
// ==========================================

// Function to render patient rows in table
function renderPatientsTable(filterText = "") {
    const tableBody = document.getElementById("patientTableBody");
    const patients = JSON.parse(localStorage.getItem("patients")) || [];
    
    tableBody.innerHTML = "";

    // Search Filtering
    const filteredPatients = patients.filter(patient => {
        const query = filterText.toLowerCase();
        return (
            (patient.patientId && patient.patientId.toLowerCase().includes(query)) ||
            (patient.name && patient.name.toLowerCase().includes(query)) ||
            (patient.phone && patient.phone.toLowerCase().includes(query))
        );
    });

    if (filteredPatients.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:10px;">No patient records found.</td></tr>`;
        return;
    }

    filteredPatients.forEach((patient, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td style="padding: 8px;"><strong>${patient.patientId || 'N/A'}</strong></td>
            <td style="padding: 8px;">${patient.name || 'N/A'}</td>
            <td style="padding: 8px;">${patient.gender || ''} / ${patient.age || ''}</td>
            <td style="padding: 8px;">${patient.date || 'N/A'}</td>
            <td style="padding: 8px;">
                <button onclick="viewPatientDetails('${patient.patientId}')">View</button>
                <button onclick="printPatientCase('${patient.patientId}')">Print</button>
                <button onclick="deletePatientRecord('${patient.patientId}')" style="color:red;">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}


// Real-time Search Event
document.getElementById("searchInput").addEventListener("input", function (e) {
    renderPatientsTable(e.target.value);
});

// Clear Search Event
document.getElementById("clearSearchBtn").addEventListener("click", function () {
    document.getElementById("searchInput").value = "";
    renderPatientsTable("");
});

// View Individual Patient Case Details
function viewPatientDetails(patientId) {
    const patients = JSON.parse(localStorage.getItem("patients")) || [];
    const patient = patients.find(p => p.patientId === patientId);
    
    if (patient) {
        alert(
            `PATIENT CASE DETAILS\n` +
            `-------------------------\n` +
            `ID: ${patient.patientId}\n` +
            `Name: ${patient.name}\n` +
            `Chief Complaint: ${patient.complaint}\n` +
            `Severity: ${patient.severity}\n` +
            `Symptoms: ${patient.symptoms}\n` +
            `Notes: ${patient.notes}`
        );
    }
}

// Delete Patient Record
function deletePatientRecord(patientId) {
    if (confirm("Are you sure you want to delete this case record?")) {
        let patients = JSON.parse(localStorage.getItem("patients")) || [];
        patients = patients.filter(p => p.patientId !== patientId);
        localStorage.setItem("patients", JSON.stringify(patients));
        renderPatientsTable();
    }
}


document.addEventListener("DOMContentLoaded", () => {
    renderPatientsTable();
});
document.addEventListener("DOMContentLoaded", () => {
    renderPatientsTable();
});

document.getElementById("saveBtn").addEventListener("click", function () {
    if (!window.currentPatient) {
        alert("First generate the case summary!");
        return;
    }
    // Save Ayurveda assessment
    if (window.currentPatient) {
        window.currentPatient.ayurveda = {
            dominant: document.getElementById("dominantDosha")?.innerText || "-",
            vataScore: document.getElementById("vataScore")?.innerText || "0",
            pittaScore: document.getElementById("pittaScore")?.innerText || "0",
            kaphaScore: document.getElementById("kaphaScore")?.innerText || "0"
        };
    }


    let patients = JSON.parse(localStorage.getItem("patients")) || [];
    
    // Check if patient already exists
    const existingIndex = patients.findIndex(p => p.patientId === window.currentPatient.patientId);

    if (existingIndex !== -1) {
        // Update existing record
        patients[existingIndex] = window.currentPatient;
        alert("Case details updated for Patient ID: " + window.currentPatient.patientId);
    } else {
        // Add new record
        patients.push(window.currentPatient);
        alert("Case saved successfully!\nPatient ID: " + window.currentPatient.patientId);
    }

    localStorage.setItem("patients", JSON.stringify(patients));
    sendToBackend(window.currentPatient);
    renderPatientsTable();
});
// PRINT PRESCRIPTION FUNCTION
function printPatientCase(patientId) {
    const patients = JSON.parse(localStorage.getItem("patients")) || [];
    const p = patients.find(item => item.patientId === patientId);

    if (!p) {
        alert("Patient data not found!");
        return;
    }

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>Patient Case Report - ${p.patientId}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
                h2 { color: #0f5132; text-align: center; border-bottom: 2px solid #0f5132; padding-bottom: 10px; }
                .info-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                .info-table td, .info-table th { border: 1px solid #ccc; padding: 10px; text-align: left; }
                .footer { margin-top: 40px; text-align: right; }
            </style>
        </head>
        <body>
            <h2>Ministry of AYUSH - Patient Case Summary</h2>
            <p><strong>Date:</strong> ${p.date}</p>
            <table class="info-table">
                <tr><th>Patient ID</th><td>${p.patientId}</td><th>Name</th><td>${p.name}</td></tr>
                <tr><th>Age/Gender</th><td>${p.age} / ${p.gender}</td><th>Phone</th><td>${p.phone}</td></tr>
                <tr><th>Chief Complaint</th><td colspan="3">${p.complaint} (${p.duration})</td></tr>
                <tr><th>Severity</th><td>${p.severity}</td><th>Symptoms</th><td>${p.symptoms}</td></tr>
                <tr><th>Medical History</th><td colspan="3">${p.history || 'None'}</td></tr>
                <tr><th>Notes</th><td colspan="3">${p.notes || 'None'}</td></tr>
            </table>
            ${window.LabsUI ? LabsUI.summaryHTML(p.labs) : ""}
            <div class="footer">
                <br><br>
                <p>____________________<br>Doctor's Signature</p>
            </div>
            <script>
                window.onload = function() { window.print(); }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}
// AYUSH DOSHA EVALUATION FUNCTION
function analyzeAyushDosha(symptomsText = "") {
    let vataScore = 0;
    let pittaScore = 0;
    let kaphaScore = 0;

    const text = symptomsText.toLowerCase();

    // Keywords Mapping for AYUSH Doshas
    const vataKeywords = ["dry", "pain", "anxiety", "constipation", "cold", "gas", "insomnia", "joint", "headache"];
    const pittaKeywords = ["fever", "acidity", "heat", "rash", "burning", "sweat", "inflammation", "redness"];
    const kaphaKeywords = ["cough", "mucus", "weight", "swelling", "heavy", "lethargy", "slow"];

    vataKeywords.forEach(kw => { if (text.includes(kw)) vataScore++; });
    pittaKeywords.forEach(kw => { if (text.includes(kw)) pittaScore++; });
    kaphaKeywords.forEach(kw => { if (text.includes(kw)) kaphaScore++; });

    // UI Updates
    document.getElementById("vataScore").innerText = vataScore;
    document.getElementById("pittaScore").innerText = pittaScore;
    document.getElementById("kaphaScore").innerText = kaphaScore;

    let dominant = "Balanced (Tridoshic)";
    if (vataScore > pittaScore && vataScore > kaphaScore) dominant = "Vata Dominant";
    else if (pittaScore > vataScore && pittaScore > kaphaScore) dominant = "Pitta Dominant";
    else if (kaphaScore > vataScore && kaphaScore > pittaScore) dominant = "Kapha Dominant";

    document.getElementById("dominantDosha").innerText = dominant;
    document.getElementById("doshaCard").style.display = "block";

    return dominant;
}
// VOICE TO TEXT - CHIEF COMPLAINT

function startVoiceInput() {

    const complaintBox = document.getElementById("complaint");
    const voiceStatus = document.getElementById("voiceStatus");

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser. Please use Google Chrome.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "hi-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    voiceStatus.innerText = "🎤 Listening... Please speak.";

    recognition.start();

    recognition.onresult = function(event) {

        const spokenText = event.results[0][0].transcript;

        complaintBox.value = spokenText;

        voiceStatus.innerText = "✅ Voice converted to text.";
    };

    recognition.onerror = function(event) {

        console.log("Voice error:", event.error);

        voiceStatus.innerText =
            "❌ Voice input failed. Please try again.";
    };

    recognition.onend = function() {

        if (voiceStatus.innerText === "🎤 Listening... Please speak.") {
            voiceStatus.innerText = "Voice input stopped.";
        }
    };
}
// ==========================================
// AI CASE COMPLETENESS
// ==========================================

function updateCaseCompleteness() {

    const fields = {

        "Patient Name": document.getElementById("name")?.value.trim(),

        "Age": document.getElementById("age")?.value.trim(),

        "Gender": document.getElementById("gender")?.value.trim(),

        "Chief Complaint": document.getElementById("complaint")?.value.trim(),

        "Duration": document.getElementById("duration")?.value.trim(),

        "Severity": document.getElementById("severity")?.value.trim(),

        "Symptoms": getSelectedSymptoms(),

        "Previous Diseases": document.getElementById("history")?.value.trim(),

        "Current Medication": document.getElementById("medication")?.value.trim(),

        "Known Allergies": document.getElementById("allergy")?.value.trim()

    };


    const totalFields = Object.keys(fields).length;

    let completedFields = 0;

    let missingFields = [];


    for (const field in fields) {

        if (fields[field]) {

            completedFields++;

        } else {

            missingFields.push(field);

        }

    }


    const percentage =
        Math.round(
            (completedFields / totalFields) * 100
        );


    // Update percentage

    document.getElementById("completenessScore")
        .innerText = percentage + "%";


    // Message

    const message =
        document.getElementById("completenessMessage");


    if (percentage === 100) {

        message.innerText =
            "✅ Case information is complete.";

    }

    else if (percentage >= 70) {

        message.innerText =
            "🟡 Case is mostly complete. A few details need attention.";

    }

    else {

        message.innerText =
            "🔴 Some important information is still missing.";

    }


    // Missing information

    const missingBox =
        document.getElementById("missingInformation");


    if (missingFields.length > 0) {

        missingBox.innerHTML = `

            <h3>⚠️ Information that may be missing</h3>

            <ul>
                ${missingFields.map(field =>
                    `<li>${field}</li>`
                ).join("")}
            </ul>

        `;

    }

    else {

        missingBox.innerHTML = `
            <h3>✅ No major information is missing.</h3>
        `;

    }


    // AI suggested question

    const questionBox =
        document.getElementById("aiSuggestedQuestion");


    if (missingFields.length > 0) {

        const firstMissing =
            missingFields[0];


        const questions = {

            "Patient Name":
                "What is the patient's full name?",

            "Age":
                "What is the patient's age?",

            "Gender":
                "What is the patient's gender?",

            "Chief Complaint":
                "What is the main problem you are experiencing?",

            "Duration":
                "Since when are you experiencing this problem?",

            "Severity":
                "How would you describe the severity of the problem?",

            "Symptoms":
                "What other symptoms are you experiencing?",

            "Previous Diseases":
                "Do you have any previous medical conditions?",

            "Current Medication":
                "Are you currently taking any medicines?",

            "Known Allergies":
                "Do you have any known allergies?"

        };


        questionBox.innerHTML = `

            <div style="
                padding:15px;
                border-radius:8px;
                background:#f0fdf4;
                border:1px solid #86efac;
            ">

                <strong>💡 Suggested Question</strong>

                <p>
                    ${questions[firstMissing]}
                </p>

            </div>

        `;

    }

    else {

        questionBox.innerHTML = "";

    }

}


// ==========================================
// GET SELECTED SYMPTOMS
// ==========================================

function getSelectedSymptoms() {

    const selected = [];

    document
        .querySelectorAll('.symptom input[type="checkbox"]')
        .forEach(function(box) {

            if (box.checked) {

                selected.push(box.value);

            }

        });


    return selected.join(", ");

}


// ==========================================
// UPDATE COMPLETENESS WHILE TYPING
// ==========================================

document
    .querySelectorAll(
        "#patientForm input, #patientForm select, #patientForm textarea"
    )
    .forEach(function(input) {

        input.addEventListener(
            "input",
            updateCaseCompleteness
        );

        input.addEventListener(
            "change",
            updateCaseCompleteness
        );

    });


// Initial calculation

updateCaseCompleteness();