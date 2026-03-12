import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, push } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

/* FIREBASE CONFIG */
const firebaseConfig = {
apiKey: "AIzaSyD7E1qTE4lhOIGQa3WiV8SbLl_RIpYQT0c",
authDomain: "blood-bridge-6235e.firebaseapp.com",
databaseURL: "https://blood-bridge-6235e-default-rtdb.asia-southeast1.firebasedatabase.app",
projectId: "blood-bridge-6235e",
storageBucket: "blood-bridge-6235e.firebasestorage.app",
messagingSenderId: "1192006438",
appId: "1:1192006438:web:40702985b14d42149ca7e7"
};

/* INITIALIZE FIREBASE */
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

/* GLOBAL VARIABLES */
let donors = [];
const BLOOD_GROUPS = [
"A+","A-","B+","B-","AB+","AB-","O+","O-"
];

/* INITIALIZE APP */
function init(){
populateBloodGroups();
loadDonors();
listenForEmergencies();
}

/* POPULATE BLOOD GROUP DROPDOWNS */
function populateBloodGroups(){
const searchSelect = document.getElementById("sel-blood");
const regSelect = document.getElementById("r-blood");
const emerSelect = document.getElementById("e-blood");
BLOOD_GROUPS.forEach(bg => {
let opt1 = document.createElement("option");
opt1.value = bg;
opt1.textContent = bg;
let opt2 = opt1.cloneNode(true);
let opt3 = opt1.cloneNode(true);
searchSelect.appendChild(opt1);
regSelect.appendChild(opt2);
emerSelect.appendChild(opt3);
});
}

/* LOAD DONORS FROM FIREBASE */
function loadDonors(){
const donorsRef = ref(database,"donors");
onValue(donorsRef,(snapshot)=>{
const data = snapshot.val();
if(data){
donors = Object.values(data);
updateCount();
renderCards();
}
});
}

/* UPDATE DONOR COUNT */
function updateCount(){
document.getElementById("avail-count").textContent =
donors.length + " donors available";
}

/* TAB SWITCHING */
function switchTab(name,btn){
["search","register","emergency"].forEach(tab => {
document.getElementById("tab-"+tab).style.display = "none";
});

document.querySelectorAll(".tab-btn").forEach(b => {
b.classList.remove("active");
});
document.getElementById("tab-"+name).style.display = "block";
btn.classList.add("active");
}

/* FIND DONORS */
function renderCards(){
const city = document.getElementById("inp-city").value.toLowerCase();
const blood = document.getElementById("sel-blood").value;
const filtered = donors.filter(d => {
const cityMatch = !city || d.city.toLowerCase().includes(city);
const bloodMatch = !blood || d.blood === blood;
return cityMatch && bloodMatch;
});

const grid = document.getElementById("cards-grid");
grid.innerHTML = "";
filtered.forEach(d => {
const card = document.createElement("div");
card.className = "card";
card.innerHTML = `
<h3>${d.name}</h3>
<p>Blood: ${d.blood}</p>
<p>City: ${d.city}</p>
<a href="tel:${d.phone}">Call</a>
`;
grid.appendChild(card);
});
}

/* REGISTER DONOR */
function registerDonor(){
const name = document.getElementById("r-name").value;
const age = document.getElementById("r-age").value;
const city = document.getElementById("r-city").value;
const phone = document.getElementById("r-phone").value;
const blood = document.getElementById("r-blood").value;
if(!name || !city || !phone || !blood){
showToast("Please fill all fields");
return;
}

push(ref(database,"donors"),{
name:name,
age:age,
city:city,
phone:phone,
blood:blood,
available:true
});

showToast("Donor registered successfully");

/* REFRESH PAGE */
setTimeout(()=>{
location.reload();
},1500);
}

/* SEND EMERGENCY ALERT */
function sendEmergency(){
const name = document.getElementById("e-name").value;
const hospital = document.getElementById("e-hospital").value;
const phone = document.getElementById("e-phone").value;
const blood = document.getElementById("e-blood").value;
if(!name || !hospital || !phone || !blood){
showToast("Fill all fields");
return;
}

push(ref(database,"emergencies"),{
patient:name,
hospital:hospital,
contact:phone,
blood:blood,
time:Date.now()
});

showToast("Emergency alert sent");

/* REFRESH PAGE */
setTimeout(()=>{
location.reload();
},1500);
}
/* LISTEN FOR EMERGENCY ALERTS */
function listenForEmergencies(){
const emergencyRef = ref(database,"emergencies");
onValue(emergencyRef,(snapshot)=>{
const data = snapshot.val();
if(!data) return;
const emergencies = Object.values(data);
const latest = emergencies[emergencies.length-1];
notifyMatchingDonors(latest);
});
}
/* ALERT MATCHING DONORS */
function notifyMatchingDonors(alert){
donors.forEach(donor => {
if(donor.blood === alert.blood){
showToast(
"🚨 Emergency: "+alert.blood+
" blood needed at "+alert.hospital
);
}
});
}

/* TOAST MESSAGE */
function showToast(msg){
const t = document.getElementById("toast");
t.textContent = msg;
t.style.display = "block";
setTimeout(()=>{
t.style.display = "none";
},3000);
}

/* GLOBAL FUNCTIONS FOR HTML */
window.switchTab = switchTab;
window.registerDonor = registerDonor;
window.sendEmergency = sendEmergency;

/* START APP */
init();