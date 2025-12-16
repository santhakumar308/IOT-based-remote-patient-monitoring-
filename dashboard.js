
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { getDatabase, ref, get, child } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-database.js";


const firebaseConfig = {
    apiKey: "AIzaSyBndN7a697kfm7jUS_ZMIBG3rjOaCX1E-g",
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
const database = getDatabase(app);

// Get DOM elements
const displayEmail = document.getElementById('displayEmail');
const logoutButton = document.getElementById('logoutButton');
const patientDataContainer = document.getElementById('patientDataContainer');

// Display user email after login and fetch patient data
onAuthStateChanged(auth, (user) => {
    if (user) {
        displayEmail.textContent = user.email;

        // Show loading indicator
        showLoadingIndicator();

        // Fetch patient data using the user's UID (kit ID)
        const kitId = user.uid;
        fetchPatientData(kitId);
    } else {
        window.location.href = 'index.html';
    }
});

function showLoadingIndicator() {
    patientDataContainer.innerHTML = `<div class="loading">Loading data, please wait...</div>`;
}

function hideLoadingIndicator() {
    patientDataContainer.innerHTML = '';
}

function fetchPatientData(kitId) {
    const dbRef = ref(database);
    get(child(dbRef, `patients`)).then((snapshot) => {
        hideLoadingIndicator(); // Hide loading indicator when data retrieval is complete
        if (snapshot.exists()) {
            let userData = null;

            // Iterate through each patient to find the matching user
            snapshot.forEach((childSnapshot) => {
                const patientData = childSnapshot.val();
                // Assuming the patient username or email is stored in the user object
                if (patientData.email === auth.currentUser.email) {
                    userData = patientData; // Save matching user data
                    return true; // Stop iteration once found
                }
            });

            if (userData) {
                displayPatientData(userData);  // Function to display patient data
            } else {
                // No user data found
                patientDataContainer.innerHTML = "<p style='color: red; font-weight: bold;'>No data found for the logged-in user.</p>";
                patientDataContainer.style.display = "block";
            }
        } else {
            // No patient data found in the entire database
            patientDataContainer.innerHTML = "<p style='color: red; font-weight: bold;'>No data found for any user.</p>";
            patientDataContainer.style.display = "block";
        }
    }).catch((error) => {
        patientDataContainer.innerHTML = "<p style='color: red; font-weight: bold;'>Error fetching data: " + error.message + "</p>";
        patientDataContainer.style.display = "block";
        console.error("Error fetching patient data:", error);
    });
}

// Function to display patient data on the dashboard
function displayPatientData(data) {
    patientDataContainer.innerHTML = '';  // Clear previous data

    if (data && data.username && data.email) {
        // Display User Information Only Once
        const userInfo = document.createElement('div');
        userInfo.classList.add('user-info');
        userInfo.innerHTML = `
            <p><strong>Username:</strong> ${data.username || 'N/A'}</p>
            <p><strong>Email:</strong> ${data.email || 'N/A'}</p><br>
        `;
        patientDataContainer.appendChild(userInfo);

        // Check if temperature readings exist
        if (data.temperature_readings && Object.keys(data.temperature_readings).length > 0) {
            // Create a new group div for the temperature readings
            let currentGroupDiv = document.createElement('div');
            currentGroupDiv.classList.add('patient-group');
            patientDataContainer.appendChild(currentGroupDiv);

            Object.keys(data.temperature_readings).forEach((key) => {
                const tempReadings = data.temperature_readings[key];

                let timestamp = 'N/A';
                if (tempReadings && tempReadings.timestamp) {
                    const unixTimestamp = parseInt(tempReadings.timestamp, 10); // Convert to an integer
                    if (!isNaN(unixTimestamp)) {
                        // Convert Unix timestamp to milliseconds
                        const parsedDate = new Date(unixTimestamp * 1000); // Multiply by 1000 to get milliseconds
                
                        // Format the date
                        const options = { day: 'numeric', month: 'long', year: 'numeric' };
                        const datePart = parsedDate.toLocaleDateString('en-US', options);
                
                        // Format the time
                        const timePart = parsedDate.toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: false,
                            timeZoneName: 'short'
                        });
                
                        // Combine date and time
                        timestamp = `${datePart} at ${timePart}`;
                    } else {
                        console.error("Invalid Unix timestamp:", tempReadings.timestamp);
                    }
                }
                const dataItem = document.createElement('div');
                dataItem.classList.add('patient-data');
                dataItem.innerHTML = `
                    <h4>Last Sensed Data:</h4>
                    <p><strong>Temperature:</strong> ${tempReadings?.temperature || 'N/A'}</p>
                    <p><strong>Heart Rate:</strong> ${tempReadings?.heart_rate || 'N/A'}</p>
                    <p><strong>SpO2:</strong> ${tempReadings?.spo2 || 'N/A'}</p>
                    
                    <p><strong>Last Sensed Time:</strong> ${timestamp}</p>
                `;
                currentGroupDiv.appendChild(dataItem);
            });
        } 

    } else {
        // No user data available
        patientDataContainer.innerHTML = "<p class='no-data'>No data available for the logged-in user.</p>";
    }


    patientDataContainer.style.display = "block";
}

// Logout button event listener
if (logoutButton) {
    logoutButton.addEventListener('click', () => {
        signOut(auth).then(() => {
            window.location.href = 'index.html';
        }).catch((error) => {
            console.error('Sign out error:', error);
        });
    });
} else {
    console.error("Logout button not found.");
}
