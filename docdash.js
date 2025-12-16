
/*
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getDatabase, ref, onValue, onChildChanged } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-database.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

// ✅ Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyBndN7a697kfm7jUS_ZMIBG3rjOaCX1E-g",
    authDomain: "wbsrpm-106aa.firebaseapp.com",
    databaseURL: "https://wbsrpm-106aa-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "wbsrpm-106aa",
    storageBucket: "wbsrpm-106aa.appspot.com",
    messagingSenderId: "556383251181",
    appId: "1:556383251181:web:de5a9a1d12615f0903fae4"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

// ✅ Get UI Elements
const patientList = document.getElementById("patientList");
const patientDetails = document.getElementById("patientDetails");
const notificationList = document.getElementById("notificationList");
const logoutButton = document.getElementById("logoutButton");

// ✅ Ensure Doctor is Authenticated
onAuthStateChanged(auth, (user) => {
    if (!user) {
        console.log("❌ No user logged in, redirecting...");
        window.location.href = "doclog.html"; // Redirect if not logged in
    } else {
        console.log("✅ Doctor logged in:", user.email);
        fetchPatients(); // Fetch patient list when doctor logs in
        listenForUpdates(); // Start listening for real-time updates
    }
});

// ✅ Function to Fetch & Display Patient IDs
function fetchPatients() {
    const patientsRef = ref(database, "patients");

    onValue(patientsRef, (snapshot) => {
        patientList.innerHTML = ""; // Clear existing list

        if (snapshot.exists()) {
            const patients = snapshot.val();
            console.log("📌 Fetched Patients:", patients);

            Object.keys(patients).forEach((patientId) => {
                const patient = patients[patientId];

                // ✅ Fixed template literal syntax
                const patientItem = document.createElement("li");
                patientItem.textContent = `Patient ID: ${patientId}`; // ✅ Fixed syntax
                patientItem.style.cursor = "pointer";
                patientItem.addEventListener("click", () => showPatientDetails(patientId));

                patientList.appendChild(patientItem);
            });
        } else {
            console.log("⚠ No patients found in database.");
            patientList.innerHTML = "<p>No patients found.</p>";
        }
    }, (error) => {
        console.error("❌ Error fetching patient data:", error);
        patientList.innerHTML = "<p>Error loading patient data.</p>";
    });
}

// ✅ Function to Format Timestamp
function formatTimestamp(timestamp) {
    if (!timestamp) return "N/A"; // Handle missing timestamp

    // Convert from milliseconds to seconds if needed
    if (timestamp.toString().length === 13) {
        timestamp = Math.floor(timestamp / 1000);
    }

    // Convert to readable format
    return new Date(timestamp * 1000).toLocaleString(); // Example: "Feb 19, 2025, 10:30 AM"
}

// ✅ Function to Show Patient Details & Convert Timestamp
function showPatientDetails(patientId) {
    const patientRef = ref(database, `patients/${patientId}`); // ✅ Fixed syntax

    onValue(patientRef, (snapshot) => {
        if (snapshot.exists()) {
            const patient = snapshot.val();
            let readingsHTML = "";

            if (patient.temperature_readings) {
                Object.entries(patient.temperature_readings).forEach(([kitId, reading]) => {
                    readingsHTML += `
                        <div class="reading-card">
                            <h5>Kit ID: ${kitId}</h5>
                            <p><strong>Temperature:</strong> ${reading.temperature || "No Data"}</p>
                            <p><strong>Heart Rate:</strong> ${reading.heart_rate || "No Data"}</p>
                            <p><strong>SpO2:</strong> ${reading.spo2 || "No Data"}</p>
                            <p><strong>Timestamp:</strong> ${formatTimestamp(reading.timestamp)}</p>
                        </div>
                        <hr>
                    `;
                });
            } else {
                readingsHTML = "<p>No temperature readings available.</p>";
            }

            // ✅ Corrected `innerHTML` formatting
            patientDetails.innerHTML = `
                <h4>Details for Patient ID: ${patientId}</h4>
                <p><strong>Name:</strong> ${patient.username || "Unknown"}</p>
                <p><strong>Email:</strong> ${patient.email || "N/A"}</p>
                <h4>Temperature Readings:</h4>
                ${readingsHTML}
            `;

            // ✅ Smooth scroll to patient details
            patientDetails.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
            patientDetails.innerHTML = "<p>No details found for this patient.</p>";
        }
    });
}
// ✅ Initialize EmailJS
window.emailjs.init("qK-dvs7jNOu31Iw_5"); // Replace with your EmailJS User ID

// ✅ Function to Fetch All Patients & Send Test Emails
function sendTestEmailsToAllPatients() {
    const patientsRef = ref(database, "patients");

    get(patientsRef).then((snapshot) => {
        if (snapshot.exists()) {
            const patients = snapshot.val();

            Object.keys(patients).forEach((patientId) => {
                const patient = patients[patientId];

                if (patient.email) {
                    sendPositiveEmail(patient.email, patientId);
                }
            });

            console.log("✅ Test emails are being sent to all patients.");
        } else {
            console.log("❌ No patients found in the database.");
        }
    }).catch((error) => {
        console.error("❌ Error fetching patients:", error);
    });
}

// ✅ Function to Send a Positive Email
function sendPositiveEmail(email, patientId) {
    console.log(`📧 Sending test email to ${email}...`);

    window.emailjs.send("service_o5j2kmm", "template_y0yew16", {
        patient_email: email,
        patient_id: patientId,
        message: "Hello! Your health monitoring system is working perfectly. Stay safe and healthy!"
    }).then(response => {
        console.log(`✅ Email sent successfully to ${email}:`, response);
    }).catch(error => {
        console.error(`❌ Email sending failed for ${email}:`, error);
    });
}

// ✅ Run the test email function
sendTestEmailsToAllPatients();
*/
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getDatabase, ref, onValue, onChildChanged, get } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-database.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

// ✅ Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyBndN7a697kfm7jUS_ZMIBG3rjOaCX1E-g",
    authDomain: "wbsrpm-106aa.firebaseapp.com",
    databaseURL: "https://wbsrpm-106aa-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "wbsrpm-106aa",
    storageBucket: "wbsrpm-106aa.appspot.com",
    messagingSenderId: "556383251181",
    appId: "1:556383251181:web:de5a9a1d12615f0903fae4"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

// ✅ Initialize EmailJS
window.emailjs.init("qK-dvs7jNOu31Iw_5"); // ✅ Replace with your EmailJS User ID

// ✅ Get UI Elements
const patientList = document.getElementById("patientList");
const patientDetails = document.getElementById("patientDetails");
const notificationList = document.getElementById("notificationList");
const logoutButton = document.getElementById("logoutButton");

// ✅ Ensure Doctor is Authenticated
onAuthStateChanged(auth, (user) => {
    if (!user) {
        console.log("❌ No user logged in, redirecting...");
        window.location.href = "doclog.html"; // Redirect if not logged in
    } else {
        console.log("✅ Doctor logged in:", user.email);
        fetchPatients();
    }
});

// ✅ Function to Fetch & Display Patient IDs
function fetchPatients() {
    const patientsRef = ref(database, "patients");

    onValue(patientsRef, (snapshot) => {
        patientList.innerHTML = ""; // Clear existing list

        if (snapshot.exists()) {
            const patients = snapshot.val();
            console.log("📌 Fetched Patients:", patients);

            Object.keys(patients).forEach((patientId) => {
                const patientItem = document.createElement("li");
                patientItem.textContent = `Patient ID: ${patientId}`; // ✅ Fixed syntax
                patientItem.style.cursor = "pointer";
                patientItem.addEventListener("click", () => showPatientDetails(patientId));
                patientList.appendChild(patientItem);
            });
        } else {
            console.log("⚠ No patients found in database.");
            patientList.innerHTML = "<p>No patients found.</p>";
        }
    }, (error) => {
        console.error("❌ Error fetching patient data:", error);
        patientList.innerHTML = "<p>Error loading patient data.</p>";
    });
}

// ✅ Function to Format Timestamp
function formatTimestamp(timestamp) {
    if (!timestamp) return "N/A";

    if (timestamp.toString().length === 13) {
        timestamp = Math.floor(timestamp / 1000);
    }

    return new Date(timestamp * 1000).toLocaleString();
}
/*
// ✅ Function to Show Patient Details
function showPatientDetails(patientId) {
    const patientRef = ref(database, `patients/${patientId}`);

    onValue(patientRef, (snapshot) => {
        if (snapshot.exists()) {
            const patient = snapshot.val();
            let readingsHTML = "";

            if (patient.temperature_readings) {
                Object.entries(patient.temperature_readings).forEach(([kitId, reading]) => {
                    readingsHTML += `
                        <div class="reading-card">
                            <h5>Kit ID: ${kitId}</h5>
                            <p><strong>Temperature:</strong> ${reading.temperature || "No Data"}</p>
                            <p><strong>Heart Rate:</strong> ${reading.heart_rate || "No Data"}</p>
                            <p><strong>SpO2:</strong> ${reading.spo2 || "No Data"}</p>
                            <p><strong>Timestamp:</strong> ${formatTimestamp(reading.timestamp)}</p>
                        </div>
                        <hr>
                    `;
                });
            } else {
                readingsHTML = "<p>No temperature readings available.</p>";
            }

            patientDetails.innerHTML = `
                <h4>Details for Patient ID: ${patientId}</h4>
                <p><strong>Name:</strong> ${patient.username || "Unknown"}</p>
                <p><strong>Email:</strong> ${patient.email || "N/A"}</p>
                <h4>Temperature Readings:</h4>
                ${readingsHTML}
            `;

            patientDetails.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
            patientDetails.innerHTML = "<p>No details found for this patient.</p>";
        }
    });
}
    */
function showPatientDetails(patientId) {
    const patientRef = ref(database, `patients/${patientId}`);

    onValue(patientRef, (snapshot) => {
        if (snapshot.exists()) {
            const patient = snapshot.val();
            let readingsHTML = "";

            if (patient.temperature_readings) {
                Object.entries(patient.temperature_readings).forEach(([kitId, reading]) => {
                    readingsHTML += `
                        <div class="reading-card">
                            <h5>Kit ID: ${kitId}</h5>
                            <p><strong>Temperature:</strong> ${reading.temperature || "No Data"}</p>
                            <p><strong>Heart Rate:</strong> ${reading.heart_rate || "No Data"}</p>
                            <p><strong>SpO2:</strong> ${reading.spo2 || "No Data"}</p>
                            <p><strong>Timestamp:</strong> ${formatTimestamp(reading.timestamp)}</p>
                        </div>
                        <hr>
                    `;
                });
            } else {
                readingsHTML = "<p>No temperature readings available.</p>";
            }

            // ✅ Display patient details + "Send Email" button
            patientDetails.innerHTML = `
                <h4>Details for Patient ID: ${patientId}</h4>
                <p><strong>Name:</strong> ${patient.username || "Unknown"}</p>
                <p><strong>Email:</strong> ${patient.email || "N/A"}</p>
                <h4>Temperature Readings:</h4>
                ${readingsHTML}
                <button id="sendEmailButton" class="send-email-btn">Send Email</button>
            `;

            patientDetails.scrollIntoView({ behavior: "smooth", block: "start" });

            // ✅ Add event listener to send email
            document.getElementById("sendEmailButton")?.addEventListener("click", () => {
                if (patient.email) {
                    sendPositiveEmail(patient.email, patientId);
                } else {
                    alert("No email found for this patient.");
                }
            });
        } else {
            patientDetails.innerHTML = "<p>No details found for this patient.</p>";
        }
    });
}


// ✅ Function to Send Test Emails to All Patients
function sendTestEmailsToAllPatients() {
    const patientsRef = ref(database, "patients");

    get(patientsRef).then((snapshot) => {
        if (snapshot.exists()) {
            const patients = snapshot.val();

            Object.keys(patients).forEach((patientId) => {
                const patient = patients[patientId];

                if (patient.email) {
                    sendPositiveEmail(patient.email, patientId);
                }
            });

            console.log("✅ Test emails are being sent to all patients.");
        } else {
            console.log("❌ No patients found in the database.");
        }
    }).catch((error) => {
        console.error("❌ Error fetching patients:", error);
    });
}
/*

// ✅ Function to Send a Positive Email
function sendPositiveEmail(email, patientId) {
    console.log(`📧 Sending test email to ${email}...`);

    window.emailjs.send("service_o5j2kmm", "template_y0yew16", {
        patient_email: email,
        patient_id: patientId,
        message: "Hello! Your health monitoring system is working perfectly. Stay safe and healthy!"
    }).then(response => {
        console.log(`✅ Email sent successfully to ${email}:`, response);
    }).catch(error => {
        console.error(`❌ Email sending failed for ${email}:`, error);
    });
}*/
function sendPositiveEmail(email, patientId) {
    console.log(`📧 Sending email to ${email}...`);

    window.emailjs.send("service_o5j2kmm", "template_y0yew16", {
        patient_email: email,
        patient_id: patientId,
        message: "Hello! Your health monitoring system is working perfectly. Stay safe and healthy!"
    }).then(response => {
        console.log(`✅ Email sent successfully to ${email}:`, response);
        alert(`✅ Email sent successfully to ${email}`);
    }).catch(error => {
        console.error(`❌ Email sending failed for ${email}:`, error);
        alert(`❌ Email failed to send to ${email}`);
    });
}


// ✅ Attach event listener to manually trigger test email sending
document.getElementById("sendTestEmailButton")?.addEventListener("click", () => {
    sendTestEmailsToAllPatients();
});

// ✅ Logout Function
logoutButton?.addEventListener("click", async function() {
    try {
        await signOut(auth);
        console.log("✅ Logged out successfully");
        window.location.href = "doclog.html";
    } catch (error) {
        console.error("❌ Logout Error:", error.message);
        alert("Error logging out.");
    }
});


