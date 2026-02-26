import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";
import firebaseConfig from './firebase-config';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app); // 
const db = getFirestore(app);

const loginForm = document.querySelector('#loginForm'); 
const loginEmail = document.querySelector('#loginEmail');
const loginPassword = document.querySelector('#loginPassword');

if(window.location.pathname.includes('index.html') || window.location.pathname === '/')
{
loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); 

    const email = loginEmail.value;
    const password = loginPassword.value;

    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            // Signed in successfully
            const user = userCredential.user;
            console.log('User logged in:', user.email);

            if (user.email.includes('student')) {
              window.location.href = 'student.html';
            }
            else {
              window.location.href = 'teacher.html';
            }
        })
        .catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            console.error('Login Error:', errorMessage);
            alert(`Login Failed: ${errorMessage}`); 
        });
});
}

// TEACHER DASHBOARD

if (window.location.pathname.includes('teacher.html')) 
{  
    const classSelect = document.querySelector('#class-select');
    const generateBtn = document.querySelector('#generate-qr-btn');
    const qrcodeContainer = document.querySelector('#qrcode-container');
    const liveAttendanceCol = document.querySelector('#live-attendance-col');

    generateBtn.addEventListener('click', () => {
        const selectedClass = classSelect.value;

        if (selectedClass === 'Select a subject') {
            alert('Please select a subject first!');
            return; 
        }

        qrcodeContainer.innerHTML = ""; 

        new QRCode(qrcodeContainer, {
            text: selectedClass, 
            width: 200,
            height: 200,
        });

        const placeholderText = qrcodeContainer.querySelector('p');
        if (placeholderText) {
            placeholderText.style.display = 'none';
        }

        localStorage.setItem('className', selectedClass);
    
        window.open('classroom.html', '_blank');
        
        liveAttendanceCol.style.display = 'block';
    });
}

// STUDENT DASHBOARD 
if (window.location.pathname.includes('student.html')) {

    const scanBtn = document.querySelector('#scan-qr-btn');

    function onScanSuccess(decodedText, decodedResult) {
    console.log(`Scan result: ${decodedText}`);
    html5QrcodeScanner.clear();

    const studentEmail = auth.currentUser.email;
    
    addDoc(collection(db, "attendance"), {
        student: studentEmail,
        className: decodedText,
        timestamp: new Date()
    }).then(() => {
        alert('Your attendance has been successfully recorded!');
    }).catch((error) => {
        console.error("Error recording attendance: ", error);
        alert('There was an error saving your attendance.');
    });
}

    function onScanFailure(error) {
    }

    let html5QrcodeScanner = new Html5QrcodeScanner(
        "qr-reader", 
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false 
    );
    
    scanBtn.addEventListener('click', () => {
        html5QrcodeScanner.render(onScanSuccess, onScanFailure);
    });
}


// CLASSROOM DISPLAY 
if (window.location.pathname.includes('classroom.html')) {
    
    const studentGrid = document.querySelector('#student-grid');
    const emptyMessage = document.querySelector('#empty-state-message');
    const classTitle = document.querySelector('#dynamic-class-title');

    const className = localStorage.getItem('className');
    if (className) {
        classTitle.textContent = `Live Attendance: ${className}`;
    }

    const q = query(collection(db, "attendance"), where("className", "==", className));

    onSnapshot(q, (snapshot) => {
        studentGrid.innerHTML = ''; 

        if (snapshot.empty) {
            studentGrid.appendChild(emptyMessage);
        } else {
            snapshot.forEach(doc => {
                const attendance = doc.data();

                const studentCard = document.createElement('div');
                studentCard.className = 'col';
                studentCard.innerHTML = `
                    <div class="card text-center bg-success text-white shadow-sm">
                        <div class="card-body">
                            <h5 class="card-title mb-0">${attendance.student}</h5>
                        </div>
                    </div>`;
                studentGrid.appendChild(studentCard);
            });
        }
    });
}