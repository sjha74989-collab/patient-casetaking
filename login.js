function showDoctorLogin() {
    document.getElementById("loginOptions").innerHTML = `
        <h3>Doctor Login</h3>

        <label>Doctor ID</label>
        <input
            type="text"
            id="doctorId"
            placeholder="Enter Doctor ID"
            required
        >

        <label>Password</label>
        <input
            type="password"
            id="doctorPassword"
            placeholder="Enter Password"
            required
        >

        <button onclick="doctorLogin()">Login</button>
    `;
}
function showPatientOptions() {
    document.getElementById("loginOptions").innerHTML = `
        <h3>Patient</h3>
        <button onclick="alreadyRegistered()">Already Registered</button>
        <button onclick="newPatient()">New Patient</button>
    `;
}

function doctorLogin() {
    window.location.href = "DOCTOR.HTML";
}

function alreadyRegistered() {
    window.location.href = "PATIENT-DASHBOARD.HTML";
}

function newPatient() {
    window.location.href = "PATIENT.HTML";
}