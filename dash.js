import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { getDatabase, ref, get, query, orderByChild, equalTo } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-database.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBndN7a697kfm7jUS_ZMIBG3rjOaCX1E-g",  // Replace with your Firebase API Key
    authDomain: "wbsrpm-106aa.firebaseapp.com",
    databaseURL: "https://wbsrpm-106aa-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "wbsrpm-106aa",
    storageBucket: "wbsrpm-106aa.appspot.com",
    messagingSenderId: "556383251181",
    appId: "1:556383251181:web:de5a9a1d12615f0903fae4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// Get DOM elements
const displayEmail = document.getElementById('displayEmail');
const logoutButton = document.getElementById('logoutButton');
const patientDataDiv = document.getElementById('patientData');

// Display user email after login and fetch patient data
onAuthStateChanged(auth, (user) => {
    if (user) {
        // Display the logged-in user's email
        displayEmail.textContent = user.email;

        // Fetch patient data using kitId (you can fetch this value from localStorage, the database, or other means)
        const kitId = prompt("Please enter your Kit ID:");
        if (kitId) {
            fetchPatientDataByKitId(kitId);
        } else {
            alert("No Kit ID provided. Redirecting to login.");
            window.location.href = "index.html";
        }
    } else {
        // Redirect to login if the user is not logged in
        window.location.href = "index.html";
    }
});

// Fetch patient data by kitId
function fetchPatientDataByKitId(kitId) {
    const patientsRef = ref(db, 'patients');
    // Querying the database by `kitId`
    const queryByKitId = query(patientsRef, orderByChild('kitId'), equalTo(kitId));

    get(queryByKitId).then((snapshot) => {
        if (snapshot.exists()) {
            snapshot.forEach((childSnapshot) => {
                const patientData = childSnapshot.val();
                displayPatientData(patientData);
            });
        } else {
            console.error("No patient data found for this Kit ID.");
            alert("No patient data found for this Kit ID.");
        }
    }).catch((error) => {
        console.error("Error fetching patient data:", error);
        alert("An error occurred while fetching patient data.");
    });
}

// Display patient data on the dashboard
function displayPatientData(data) {
    patientDataDiv.innerHTML = '';  // Clear any existing data

    // Generate HTML to display patient data
    const dataItem = document.createElement('div');
    dataItem.innerHTML = `
        <h3>Patient Data:</h3>
        <p><strong>Username:</strong> ${data.username || 'N/A'}</p>
        <p><strong>Kit ID:</strong> ${data.kitId || 'N/A'}</p>
        <h4>Temperature Readings:</h4>
        ${Object.keys(data.temperature_readings || {}).map(key => `
            <p>${key}: ${JSON.stringify(data.temperature_readings[key])}</p>
        `).join('')}
    `;
    patientDataDiv.appendChild(dataItem);
}

// Logout button event listener
logoutButton.addEventListener('click', () => {
    signOut(auth).then(() => {
        // Sign-out successful, redirect to login page
        window.location.href = 'index.html';
    }).catch((error) => {
        console.error('Sign out error:', error);
    });
});
