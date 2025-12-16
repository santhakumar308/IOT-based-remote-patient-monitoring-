import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { getDatabase, set, ref, get, child } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-database.js"; 
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js"; // Import Firestore functions

// Replace with the correct API key from your Firebase project settings
const firebaseConfig = {
    apiKey: "AIzaSyBndN7a697kfm7jUS_ZMIBG3rjOaCX1E-g",  // <-- Replace this with your valid Firebase API key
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
const database = getDatabase(app); // Initialize Firebase Realtime Database
const firestore = getFirestore(app); // Initialize Firestore

// Show message function for alerts
function showMessage(message, elementId) {
    const messageDiv = document.getElementById(elementId);
    if (messageDiv) {
        messageDiv.style.display = "block";
        messageDiv.innerHTML = message;
        messageDiv.style.opacity = 1;
        setTimeout(() => {
            messageDiv.style.opacity = 0;
        }, 5000);
    } else {
        console.error(`Element with ID ${elementId} not found.`);
    }
}

// Validate email format
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Regular expression for validating emails
    return re.test(email);
}

// Check for existing user data
function checkExistingData(kitId, email, username) {
    return Promise.all([
        get(child(ref(database), `patients/${kitId}`)), // Check for kitId in Realtime Database
        getDoc(doc(firestore, 'patients', kitId)), // Check for kitId in Firestore
        get(child(ref(database), `patients/username/${username}`)), // Check for username in Realtime Database
        getDoc(doc(firestore, 'patients', username)), // Check for username in Firestore
        getDoc(doc(firestore, 'emails', email)) // Check for email in Firestore
    ]);
}

// Wait for DOM to load before adding event listeners
document.addEventListener('DOMContentLoaded', () => {
    const signUpButton = document.getElementById('submitSignUp');
    const signInButton = document.getElementById('submitSignIn');
    const logoutButton = document.getElementById('logoutButton');  // Check for the logout button

    if (signUpButton) {
        signUpButton.addEventListener('click', (event) => {
            event.preventDefault();

            const email = document.getElementById('rEmail').value.trim();
            const password = document.getElementById('rPassword').value.trim();
            const username = document.getElementById('uname').value.trim();
            const kitId = document.getElementById('Kit_no_signUp').value.trim();

            // Validate inputs
            if (!email || !password || !username || !kitId) {
                showMessage('All fields are required.', 'signUpMessage');
                return;
            }

            // Check email format
            if (!validateEmail(email)) {
                showMessage('Invalid email format.', 'signUpMessage');
                return;
            }

            // Check for existing data before sign-up
            checkExistingData(kitId, email, username)
                .then(([kitIdSnapshot, firestoreKitIdDoc, usernameSnapshot, firestoreUsernameDoc, emailDoc]) => {
                    if (kitIdSnapshot.exists() || firestoreKitIdDoc.exists()) {
                        showMessage('Kit ID already available, kindly change.', 'signUpMessage');
                        return;
                    }
                    if (usernameSnapshot.exists() || firestoreUsernameDoc.exists()) {
                        showMessage('Username already available, kindly change.', 'signUpMessage');
                        return;
                    }
                    if (emailDoc.exists()) {
                        showMessage('Email already registered, kindly use another one.', 'signUpMessage');
                        return;
                    }

                    // If no existing data, create the user
                    createUserWithEmailAndPassword(auth, email, password)
                        .then((userCredential) => {
                            const user = userCredential.user;

                            // Store user data in Firebase Realtime Database under 'patients'
                            set(ref(database, 'patients/' + kitId), {
                                username: username,
                                email: email,
                                password: password, // In production, don't store passwords in plain text
                                temperature_readings: {} // Initialize with empty readings
                            })
                            .then(() => {
                                // Also store user data in Firestore
                                setDoc(doc(firestore, 'patients', kitId), {
                                    username: username,
                                    email: email,
                                    temperature_readings: {}, // Initialize with empty readings
                                })
                                .then(() => {
                                    showMessage('Signup Successful', 'signUpMessage');

                                    // Redirect to the login page after 2 seconds
                                    setTimeout(() => {
                                        window.location.href = 'index.html';  // Redirect to login page
                                    }, 2000);
                                })
                                .catch((error) => {
                                    console.error("Error writing document to Firestore:", error);
                                    showMessage('Error saving data to Firestore, please try again', 'signUpMessage');
                                });
                            })
                            .catch((error) => {
                                console.error("Error writing document to Realtime Database", error);
                                showMessage('Error saving data to Realtime Database, please try again', 'signUpMessage');
                            });
                        })
                        .catch((error) => {
                            const errorCode = error.code;
                            if (errorCode === 'auth/email-already-in-use') {
                                showMessage('Email Address Already Exists', 'signUpMessage');
                            } else {
                                showMessage('Unable to create User', 'signUpMessage');
                                console.error("Sign Up Error:", error.message);
                            }
                        });
                })
                .catch((error) => {
                    console.error("Error checking existing data:", error);
                    showMessage('Error checking existing data, please try again', 'signUpMessage');
                });
        });
    } else {
        console.error("Sign Up button not found.");
    }

    // Sign-In functionality
    if (signInButton) {
        signInButton.addEventListener('click', (event) => {
            event.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();

            // Validate inputs
            if (!email || !password) {
                showMessage('All fields are required.', 'signInMessage');
                return;
            }

            signInWithEmailAndPassword(auth, email, password)
                .then((userCredential) => {
                    const user = userCredential.user;
                    // Redirect to the dashboard
                    window.location.href = 'dashboard.html'; // Redirect to dashboard page
                })
                .catch((error) => {
                    const errorCode = error.code;
                    console.error("Sign In Error:", error); // Log error for debugging
                    if (errorCode === 'auth/wrong-password' || errorCode === 'auth/user-not-found') {
                        showMessage('Incorrect Email or Password', 'signInMessage');
                    } else {
                        showMessage('Account does not exist', 'signInMessage');
                    }
                });
            });
    } else {
        console.error("Sign In button not found.");
    }

    // Logout functionality
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            signOut(auth).then(() => {
                // Sign-out successful, redirect to login page
                window.location.href = 'index.html';
            }).catch((error) => {
                console.error('Sign out error:', error);
            });
        });
    } else {
        console.error("Logout button not found.");  // Log error if logoutButton is not found
    }
});
    
document.getElementById("doctorSignupForm")?.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("doctorName").value.trim();
    const email = document.getElementById("doctorEmail").value.trim();
    const password = document.getElementById("doctorPassword").value.trim();

    if (!name || !email || !password) {
        alert("All fields are required.");
        return;
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Save doctor details in Firebase Realtime Database
        await set(ref(database, `doctors/${user.uid}`), {
            name: name,
            email: email,
            role: "doctor"
        });

        //alert("Doctor registered successfully! Please log in.");
        window.location.href = "doclog.html"; // Redirect to login

    } catch (error) {
        console.error("Doctor Signup Error:", error.message);
        alert("Error: " + error.message);
    }
});
document.getElementById("doctorLoginForm")?.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("doctorEmail").value.trim();
    const password = document.getElementById("doctorPassword").value.trim();

    if (!email || !password) {
        alert("All fields are required.");
        return;
    }

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const userRef = ref(database, `doctors/${user.uid}`);

        const snapshot = await get(userRef);
        if (snapshot.exists()) {
            window.location.href = "docdash.html"; // Redirect to doctor dashboard
        } else {
            alert("You are not registered as a doctor.");
            await signOut(auth);
        }
    } catch (error) {
        console.error("Doctor Login Error:", error.message);
        alert("Invalid email or password.");
    }
});
