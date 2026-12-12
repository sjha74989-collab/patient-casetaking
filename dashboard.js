// GET SAVED PATIENTS

function getPatients() {

    return JSON.parse(
        localStorage.getItem("patients")
    ) || [];

}


// DISPLAY DASHBOARD

function displayDashboard() {

    const patients = getPatients();

    const tableBody =
        document.getElementById("dashboardTableBody");

    const noPatients =
        document.getElementById("noDashboardPatients");

    tableBody.innerHTML = "";


    // TOTAL PATIENTS

    document.getElementById("totalPatients").textContent =
        patients.length;


    // RECENT CASES

    document.getElementById("recentCases").textContent =
        Math.min(patients.length, 5);


    // TODAY'S CASES

    const today = new Date().toLocaleDateString("en-IN");

const todayPatients = patients.filter(patient => {

    if (!patient.date) return false;

    // Date stored like: 27/8/2026, 12:19:45 pm
    const patientDate = patient.date.split(",")[0].trim();

    return patientDate === today;

});

document.getElementById("todayCases").textContent =
    todayPatients.length;


    // NO PATIENTS

    if (patients.length === 0) {

        noPatients.style.display = "block";

        return;

    }

    noPatients.style.display = "none";


    // DISPLAY PATIENTS

    patients.forEach(patient => {

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>${patient.patientId || "-"}</td>

            <td>${patient.name || "-"}</td>

            <td>${patient.gender || "-"}</td>

            <td>${patient.age || "-"}</td>

            <td>${patient.phone || "-"}</td>

            <td>${patient.date || "-"}</td>
            <td>
    ${patient.ayurveda?.dominant || "-"}
</td>

            
                <td>
    <button
        class="view-btn"
        onclick="printPatient('${patient.patientId}')">
        Print
    </button>

    <button
        class="view-btn"
        onclick="viewMedicalReport('${patient.patientId}')">
        Medical Report
    </button>
    <button
    class="delete-btn"
    onclick="deletePatient('${patient.patientId}')">
    Delete
</button>

            </td>

        `;

        tableBody.appendChild(row);

    });

}
// DELETE PATIENT
function deletePatient(patientId) {

    const patients = getPatients();

    const confirmDelete = confirm(
        "Are you sure you want to delete this patient record?"
    );

    if (!confirmDelete) {
        return;
    }

    const updatedPatients = patients.filter(
        p => String(p.patientId) !== String(patientId)
    );

    localStorage.setItem("patients", JSON.stringify(updatedPatients));

    alert("Patient record deleted successfully!");

    displayDashboard();
}

// PRINT PATIENT CASE RECORD
function printPatient(patientId) {

    const patients = getPatients();

    const patient = patients.find(
        p => String(p.patientId) === String(patientId)
    );

    if (!patient) {
        alert("Patient record not found!");
        return;
    }

    const symptoms = Array.isArray(patient.symptoms)
        ? patient.symptoms.join(", ")
        : (patient.symptoms || "-");

    const printWindow = window.open("", "_blank");

    printWindow.document.write(`
<!DOCTYPE html>
<html>

<head>
    <title>Patient Case Record - ${patient.patientId}</title>

    <style>

        * {
            box-sizing: border-box;
        }

        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 30px;
            color: #222;
            background: white;
        }

        .header {
            text-align: center;
            border-bottom: 2px solid #222;
            padding-bottom: 15px;
            margin-bottom: 25px;
        }

        .header h1 {
            margin: 0;
            font-size: 26px;
        }

        .header p {
            margin: 6px 0;
            font-size: 14px;
        }

        .section-title {
            background: #f1f1f1;
            border-left: 4px solid #333;
            padding: 8px 10px;
            margin-top: 22px;
            font-size: 17px;
            font-weight: bold;
        }

        .details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px 30px;
            margin-top: 12px;
        }

        .details p {
            margin: 5px 0;
        }

        .content {
            margin-top: 12px;
            line-height: 1.6;
        }

        .signature-section {
            display: flex;
            justify-content: space-between;
            margin-top: 80px;
        }

        .signature {
            width: 220px;
            text-align: center;
        }

        .signature-line {
            border-top: 1px solid #222;
            margin-top: 45px;
            padding-top: 8px;
        }

        .footer {
            text-align: center;
            margin-top: 50px;
            font-size: 12px;
            color: #666;
        }

        @media print {

            body {
                padding: 20px;
            }

            .section-title {
                background: #f1f1f1 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

        }

    </style>
</head>

<body>

    <div class="header">
        <h1>SMART PATIENT CASE TAKING SYSTEM</h1>
        <p>Patient Case Record</p>
    </div>

    <div class="section-title">
        Patient Information
    </div>

    <div class="details">

        <p><b>Patient ID:</b> ${patient.patientId || "-"}</p>

        <p><b>Date:</b> ${patient.date || "-"}</p>

        <p><b>Name:</b> ${patient.name || "-"}</p>

        <p><b>Gender:</b> ${patient.gender || "-"}</p>

        <p><b>Age:</b> ${patient.age || "-"}</p>

        <p><b>Phone:</b> ${patient.phone || "-"}</p>

    </div>


    <div class="section-title">
        Chief Complaint
    </div>

    <div class="content">
        ${patient.chiefComplaint || "-"}
    </div>


    <div class="section-title">
        Symptoms
    </div>

    <div class="content">
        ${symptoms}
    </div>


    <div class="section-title">
        Ayurveda Assessment
    </div>

    <div class="content">

        <p>
            <b>Dominant Dosha:</b>
            ${patient.ayurveda?.dominant || "-"}
        </p>

        <p>
            <b>Vata Score:</b>
            ${patient.ayurveda?.vataScore || "0"}
        </p>

        <p>
            <b>Pitta Score:</b>
            ${patient.ayurveda?.pittaScore || "0"}
        </p>

        <p>
            <b>Kapha Score:</b>
            ${patient.ayurveda?.kaphaScore || "0"}
        </p>

    </div>


    <div class="section-title">
        Doctor's Remarks
    </div>

    <div class="content">
        ________________________________________________
        <br><br>
        ________________________________________________
    </div>


    <div class="signature-section">

        <div class="signature">
            <div class="signature-line">
                Patient / Guardian Signature
            </div>
        </div>

        <div class="signature">
            <div class="signature-line">
                Doctor's Signature
            </div>
        </div>

    </div>


    <div class="footer">
        This is a digitally generated patient case record.
    </div>

</body>

</html>
    `);

    printWindow.document.close();

    printWindow.focus();

    setTimeout(() => {
        printWindow.print();
    }, 500);
}
// MEDICAL REPORT
function viewMedicalReport(patientId) {
    const patients = getPatients();

    const patient = patients.find(
        p => String(p.patientId) === String(patientId)
    );

    if (!patient) {
        alert("Patient record not found!");
        return;
    }

    const symptoms = Array.isArray(patient.symptoms)
        ? patient.symptoms.join(", ")
        : (patient.symptoms || "-");

    alert(
        "===== PATIENT MEDICAL REPORT =====\n\n" +
        "Patient ID: " + (patient.patientId || "-") + "\n" +
        "Name: " + (patient.name || "-") + "\n" +
        "Gender: " + (patient.gender || "-") + "\n" +
        "Age: " + (patient.age || "-") + "\n" +
        "Phone: " + (patient.phone || "-") + "\n" +
        "Date: " + (patient.date || "-") + "\n\n" +
        "Chief Complaint:\n" +
        (patient.chiefComplaint || "-") + "\n\n" +
        "Symptoms:\n" +
        symptoms
    );
}

// SEARCH PATIENT

document
    .getElementById("searchPatient")
    .addEventListener("input", function () {

        const searchValue =
            this.value.toLowerCase();

        const patients = getPatients();

        const filteredPatients = patients.filter(patient => {

            return (

                (patient.patientId || "")
                    .toLowerCase()
                    .includes(searchValue)

                ||

                (patient.name || "")
                    .toLowerCase()
                    .includes(searchValue)

                ||

                (patient.phone || "")
                    .toLowerCase()
                    .includes(searchValue)

            );

        });


        const tableBody =
            document.getElementById("dashboardTableBody");

        tableBody.innerHTML = "";


        filteredPatients.forEach(patient => {

            const row = document.createElement("tr");

            row.innerHTML = `

                <td>${patient.patientId || "-"}</td>
                <td>${patient.name || "-"}</td>
                <td>${patient.gender || "-"}</td>
                <td>${patient.age || "-"}</td>
                <td>${patient.phone || "-"}</td>
                <td>${patient.date || "-"}</td>

                <td>
                    <button
                        class="view-btn"
                        onclick="viewPatient('${patient.patientId}')">
                        View
                    </button>
                    <button
    class="view-btn"
    onclick="viewMedicalReport('${patient.patientId}')">
    Medical Report
</button>
                </td>

            `;

            tableBody.appendChild(row);

        });

    });


// LOAD DASHBOARD

displayDashboard();