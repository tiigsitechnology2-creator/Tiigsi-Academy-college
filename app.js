(() => {
"use strict";
const KEY="tiigsi_academy_v1";
const EXAMS=["Word","Windows","Excel & Access","Excel & Access Practical","PowerPoint, Publisher & Outlook","PowerPoint, Publisher & Outlook Practical","Internet","Practical Internet"];
const PAIRS=["pair-1","pair-1","pair-2","pair-2","pair-3","pair-3","pair-4","pair-4"];
let db=loadDB(), selectedExamStudent=null, toastTimer;
function loadDB(){try{return JSON.parse(localStorage.getItem(KEY))||{students:[],archive:[],nextNo:1}}catch(e){return {students:[],archive:[],nextNo:1}}}
function saveDB(){localStorage.setItem(KEY,JSON.stringify(db));renderAll()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function dateNow(){return new Date().toISOString().slice(0,10)}
function grade(avg){return avg>=90?"A":avg>=80?"B":avg>=70?"C":avg>=60?"D":avg>=50?"E":"F"}
function result(marks){const vals=Array.from({length:8},(_,i)=>marks&&marks[i]!==null&&marks[i]!==undefined&&marks[i]!==""&&Number.isFinite(Number(marks[i]))?Number(marks[i]):null);const done=vals.filter(v=>v!==null);const total=done.reduce((a,b)=>a+b,0);const avg=done.length?total/done.length:0;return {done:done.length,total,max:800,average:avg,grade:done.length===8?grade(avg):"—",complete:done.length===8}}
function getStudent(id){return db.students.find(s=>s.id===id)}
function badge(value){const c=value==="Male"?"male":value==="Female"?"female":String(value).toLowerCase();return `<span class="pill ${c}">${esc(value)}</span>`}
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));document.getElementById("pageName").textContent=({dashboard:"Dashboard",registration:"Student Registration",students:"Registered Students",exams:"Exams & Marks",archive:"Exams Archive",reports:"Print Report Card",settings:"Settings & Backup"})[name];document.getElementById("sidebar").classList.remove("open");if(name==="registration"&&!document.getElementById("editId").value)document.getElementById("nextNumber").textContent="Student No. #"+db.nextNo}
function progressFor(s){const r=result(s.marks||Array(8).fill(null));return r}
function renderDashboard(){
 const total=db.students.length,m=db.students.filter(s=>s.gender==="Male").length,f=total-m;
 const complete=db.students.filter(s=>progressFor(s).complete).length;
 const statData=[["Total Registered Students",total,"♙","#f47721","All registered"],["Male Students",m,"♂","#3978d8","Gender breakdown"],["Female Students",f,"♀","#d65a91","Gender breakdown"],["Completed All 8 Exams",complete,"✓","#169b68",`${total?Math.round(complete/total*100):0}% of students`]];
 document.getElementById("stats").innerHTML=statData.map(x=>`<div class="stat" style="--accent:${x[3]}"><div class="stat-top">${x[0]}<span class="stat-icon">${x[2]}</span></div><strong>${x[1]}</strong><small>${x[4]}</small></div>`).join("");
 const shifts=["Morning","Afternoon","Night"], colors=["#d7a73b","#f47721","#7b5bd6"];
 document.getElementById("shiftStats").innerHTML=shifts.map((v,i)=>{let n=db.students.filter(s=>s.shift===v).length;return `<div class="bar-row"><span>${v}</span><div class="bar-track"><div class="bar-fill" style="width:${total?n/total*100:0}%;background:${colors[i]}"></div></div><b>${n}</b></div>`}).join("");
 const teachers=["Ustaad Yaasir","Ahmed Saki"];document.getElementById("teacherStats").innerHTML=teachers.map((v,i)=>`<div class="teacher-row"><b>${v}</b><span>${db.students.filter(s=>s.teachers.includes(v)).length} students</span></div>`).join("");
 const recent=[...db.students].sort((a,b)=>b.created.localeCompare(a.created)).slice(0,7);
 document.getElementById("recentRows").innerHTML=recent.length?recent.map((s,i)=>{let r=progressFor(s);return `<tr><td>${i+1}</td><td><b>${esc(s.name)}</b></td><td>${badge(s.gender)}</td><td>${badge(s.shift)}</td><td>${esc(s.teachers.join(", "))}</td><td>${badge(r.complete?"Complete":r.done+"/8")}</td></tr>`}).join(""):`<tr><td colspan="6" class="empty-state">No students registered yet.</td></tr>`;
}
function renderStudents(){
 const q=(document.getElementById("studentSearch").value||"").toLowerCase(),t=document.getElementById("filterTeacher").value,sh=document.getElementById("filterShift").value;
 const list=db.students.filter(s=>(`${s.no} ${s.name} ${s.phone} ${s.parentPhone}`.toLowerCase().includes(q))&&(!t||s.teachers.includes(t))&&(!sh||s.shift===sh));
 document.getElementById("studentRows").innerHTML=list.length?list.map(s=>`<tr><td>${s.no}</td><td><b>#${s.no}</b></td><td><b>${esc(s.name)}</b></td><td>${badge(s.gender)}</td><td>${esc(s.phone)}</td><td>${esc(s.parentPhone)}</td><td>${esc(s.studyTime)}</td><td>${badge(s.shift)}</td><td>${esc(s.teachers.join(", "))}</td><td><button class="action-btn" data-edit="${s.id}">Edit</button><button class="action-btn delete-btn" data-delete="${s.id}">Delete</button></td></tr>`).join(""):`<tr><td colspan="10" class="empty-state">No matching students found.</td></tr>`;
 document.getElementById("studentCount").textContent=`Showing ${list.length} of ${db.students.length} students`;
}
function renderOptions(){const opts=db.students.map(s=>`<option value="${esc(s.name)} — #${s.no}"></option>`).join("");document.getElementById("studentOptions").innerHTML=opts;document.getElementById("reportOptions").innerHTML=opts}
function renderArchive(){
 const q=(document.getElementById("archiveSearch").value||"").toLowerCase();
 const list=[...db.archive].reverse().filter(a=>`${a.name} ${a.no}`.toLowerCase().includes(q));
 document.getElementById("archiveRows").innerHTML=list.length?list.map(a=>{
  const savedMarks=Array.isArray(a.marks)?a.marks:Array(8).fill(null);
  const count=savedMarks.slice(0,8).filter(v=>v!==null&&v!==undefined&&v!==""&&Number.isFinite(Number(v))).length;
  const remaining=8-count, complete=count===8;
  const vals=savedMarks.slice(0,8).filter(v=>v!==null&&v!==undefined&&v!==""&&Number.isFinite(Number(v))).map(Number);
  const total=vals.reduce((sum,v)=>sum+v,0), average=count?total/count:0;
  return `<tr><td>#${a.no}</td><td>${esc(a.name)}</td><td>${esc(a.date)}</td><td><b>${count}/8 entered</b></td><td>${remaining} remaining</td><td>${total} / 800</td><td>${average.toFixed(1)}%</td><td><b>${complete?grade(average):"—"}</b></td><td>${badge(complete?"Complete":"Incomplete")}</td></tr>`;
 }).join(""):`<tr><td colspan="9" class="empty-state">No exam records saved yet.</td></tr>`;
 document.getElementById("archiveCount").textContent=`${list.length} records`;
}
function renderAll(){renderDashboard();renderStudents();renderOptions();renderArchive();document.getElementById("nextNumber").textContent="Student No. #"+db.nextNo}
function resetStudentForm(){document.getElementById("studentForm").reset();document.getElementById("editId").value="";document.getElementById("regDate").value=dateNow();document.getElementById("saveStudent").textContent="Save Student";document.getElementById("nextNumber").textContent="Student No. #"+db.nextNo}
document.getElementById("studentForm").addEventListener("submit",e=>{
 e.preventDefault();const id=document.getElementById("editId").value;
 const name=document.getElementById("fullName").value.trim(),phone=document.getElementById("phone").value.trim(),parentPhone=document.getElementById("parentPhone").value.trim();
 const teachers=[...document.querySelectorAll('input[name="teacher"]:checked')].map(x=>x.value);
 if(!teachers.length){toast("Select at least one instructor.");return}
 const duplicate=db.students.find(s=>s.id!==id&&(s.name.toLowerCase()===name.toLowerCase()||s.phone.replace(/\s/g,"")===phone.replace(/\s/g,"")));
 if(duplicate){toast("This student name or phone number is already registered.");return}
 const old=id?getStudent(id):null;
 const record={id:id||("st_"+Date.now()+"_"+Math.random().toString(36).slice(2,7)),no:old?old.no:db.nextNo,name,gender:document.getElementById("gender").value,phone,parentPhone,regDate:document.getElementById("regDate").value,studyTime:document.getElementById("studyTime").value.trim(),shift:document.getElementById("shift").value,teachers,marks:old?.marks||Array(8).fill(null),created:old?.created||new Date().toISOString()};
 if(old)db.students[db.students.findIndex(s=>s.id===id)]=record;else{db.students.push(record);db.nextNo++}
 saveDB();resetStudentForm();showPage("students");toast(old?"Student details updated.":"Student registered successfully.");
});
document.getElementById("clearForm").addEventListener("click",()=>setTimeout(resetStudentForm,0));
document.getElementById("studentRows").addEventListener("click",e=>{
 const edit=e.target.closest("[data-edit]")?.dataset.edit,del=e.target.closest("[data-delete]")?.dataset.delete;
 if(edit){const s=getStudent(edit);showPage("registration");document.getElementById("editId").value=s.id;document.getElementById("fullName").value=s.name;document.getElementById("gender").value=s.gender;document.getElementById("phone").value=s.phone;document.getElementById("parentPhone").value=s.parentPhone;document.getElementById("regDate").value=s.regDate;document.getElementById("studyTime").value=s.studyTime;document.getElementById("shift").value=s.shift;document.querySelectorAll('input[name="teacher"]').forEach(x=>x.checked=s.teachers.includes(x.value));document.getElementById("saveStudent").textContent="Update Student";document.getElementById("nextNumber").textContent="Editing #"+s.no}
 if(del){const s=getStudent(del);if(confirm(`Delete ${s.name} and all their saved exam records?`)){db.students=db.students.filter(x=>x.id!==del);db.archive=db.archive.filter(x=>x.studentId!==del);saveDB();toast("Student deleted.")}}
});
function findByInput(value){const v=value.trim();return db.students.find(s=>v===s.name||v===`#${s.no}`||v===`${s.name} — #${s.no}`||v===String(s.no)||v===`#${s.no}`)}
document.getElementById("loadExamStudent").addEventListener("click",()=>{
 const s=findByInput(document.getElementById("examStudentSearch").value);if(!s){toast("Choose a registered student from the suggestions.");return}
 selectedExamStudent=s;document.getElementById("examEmpty").classList.add("hidden");document.getElementById("marksForm").classList.remove("hidden");
 document.getElementById("examStudentInfo").classList.remove("hidden");document.getElementById("examStudentInfo").innerHTML=`<b>${esc(s.name)}</b><span>Student No. #${s.no}</span><span>${esc(s.shift)} shift</span>`;
 document.getElementById("examInputs").innerHTML=EXAMS.map((name,i)=>`<div class="exam-input ${PAIRS[i]} ${s.marks[i]===null||s.marks[i]===undefined?"exam-missing":"exam-entered"}"><label>${i+1}. ${name}<small class="mark-state">${s.marks[i]===null||s.marks[i]===undefined?"NOT ENTERED":"SAVED · "+s.marks[i]+"/100"}</small></label><input type="number" min="0" max="100" step="1" data-mark="${i}" value="${s.marks[i]??""}" placeholder="0–100"></div>`).join("");updatePreview();
});
function currentMarks(){return [...document.querySelectorAll("[data-mark]")].map(x=>x.value===""?null:Number(x.value))}
function updatePreview(){if(!selectedExamStudent)return;const marks=currentMarks(),r=result(marks);const missing=EXAMS.filter((n,i)=>marks[i]===null);document.getElementById("resultPreview").innerHTML=`Exams entered: ${r.done}/8 &nbsp; | &nbsp; Total: ${r.total}/${r.max} &nbsp; | &nbsp; Average: ${r.done?(r.average).toFixed(1):"0.0"}% &nbsp; | &nbsp; Grade: <b>${r.grade}</b> &nbsp; | &nbsp; Status: ${r.complete?"Complete":"Incomplete"}<div class="missing-list"><b>Not entered yet (${missing.length}):</b> ${missing.length?missing.map(n=>`<span>${esc(n)}</span>`).join(""):"All exams entered"}</div>`;document.querySelectorAll("[data-mark]").forEach(el=>{const card=el.closest(".exam-input"),i=Number(el.dataset.mark),saved=selectedExamStudent.marks[i];card.classList.toggle("exam-missing",saved===null||saved===undefined);card.classList.toggle("exam-entered",saved!==null&&saved!==undefined);card.querySelector(".mark-state").textContent=el.value!==""?"READY TO SAVE":(saved===null||saved===undefined?"NOT ENTERED":"SAVED · "+saved+"/100")})}
document.getElementById("examInputs").addEventListener("input",e=>{if(e.target.matches("[data-mark]")){const n=Number(e.target.value);if(e.target.value!==""&&(n<0||n>100)){e.target.value=Math.max(0,Math.min(100,n));}updatePreview()}});
document.getElementById("resetMarks").addEventListener("click",()=>{document.querySelectorAll("[data-mark]").forEach(x=>x.value="");updatePreview()});
document.getElementById("marksForm").addEventListener("submit",e=>{
 e.preventDefault();if(!selectedExamStudent)return;const marks=currentMarks();if(marks.some(v=>v!==null&&(!Number.isFinite(v)||v<0||v>100))){toast("Each mark must be between 0 and 100.");return}
 const enteredNow=marks.filter(v=>v!==null).length;if(!enteredNow){toast("Enter at least one exam mark before saving.");return}
 const merged=(selectedExamStudent.marks||Array(8).fill(null)).map((old,i)=>marks[i]===null?old:marks[i]);selectedExamStudent.marks=merged;const r=result(merged),record={id:"ex_"+Date.now(),studentId:selectedExamStudent.id,no:selectedExamStudent.no,name:selectedExamStudent.name,date:dateNow(),marks:[...merged],total:r.total,max:r.max,average:r.average,grade:r.grade,done:r.done,complete:r.complete};
 const existingIndex=db.archive.findIndex(a=>a.studentId===selectedExamStudent.id);if(existingIndex>=0)db.archive[existingIndex]=record;else db.archive.push(record);saveDB();document.getElementById("examInputs").innerHTML=EXAMS.map((name,i)=>`<div class="exam-input ${PAIRS[i]} ${merged[i]===null?"exam-missing":"exam-entered"}"><label>${i+1}. ${name}<small class="mark-state">${merged[i]===null?"NOT ENTERED":"SAVED · "+merged[i]+"/100"}</small></label><input type="number" min="0" max="100" step="1" data-mark="${i}" value="${merged[i]??""}" placeholder="0–100"></div>`).join("");updatePreview();toast("Entered exam marks saved. You can add the remaining exams later.");
});
document.getElementById("showReport").addEventListener("click",()=>{
 const s=findByInput(document.getElementById("reportSearch").value);const area=document.getElementById("reportArea");if(!s){toast("Choose a registered student from the suggestions.");return}
 const r=result(s.marks||Array(8).fill(null));
 area.innerHTML=`<div class="report-sheet"><div class="report-head"><img src="assets/tiigsi-logo.webp" alt="TIIGSI"><h2>TIIGSI TECHNOLOGY ACADEMY</h2><p>Learn · Experience · Innovate</p><h3>STUDENT EXAMINATION REPORT CARD</h3></div><div class="report-meta"><div><b>Student Name:</b> ${esc(s.name)}</div><div><b>Student Number:</b> #${s.no}</div><div><b>Gender:</b> ${esc(s.gender)}</div><div><b>Study Shift:</b> ${esc(s.shift)}</div><div><b>Instructor(s):</b> ${esc(s.teachers.join(", "))}</div><div><b>Report Date:</b> ${dateNow()}</div></div><table><thead><tr><th>#</th><th>Examination</th><th>Maximum Marks</th><th>Marks Obtained</th></tr></thead><tbody>${EXAMS.map((n,i)=>`<tr><td>${i+1}</td><td>${esc(n)}</td><td>100</td><td>${s.marks?.[i]??"—"}</td></tr>`).join("")}</tbody></table><div class="report-result"><span><b>Total:</b> ${r.total}/800</span><span><b>Average:</b> ${r.average.toFixed(1)}%</span><span><b>Grade:</b> ${r.grade}</span><span><b>Status:</b> ${r.complete?"Complete":"Incomplete"}</span></div><p style="margin-top:35px;font-size:11px">Authorized Signature: __________________________</p></div><div class="report-actions"><button class="primary" id="printReport">Print A4 Report</button></div>`;
 document.getElementById("printReport").addEventListener("click",()=>window.print());
});
function exportBackup(){const blob=new Blob([JSON.stringify({...db,backupCreated:new Date().toISOString(),academy:"TIIGSI Technology Academy"},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="TIIGSI_Academy_Backup_"+dateNow()+".json";a.click();URL.revokeObjectURL(a.href);toast("Backup downloaded.")}
document.getElementById("exportData").addEventListener("click",exportBackup);document.getElementById("exportTop").addEventListener("click",exportBackup);
document.getElementById("importData").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!Array.isArray(data.students)||!Array.isArray(data.archive))throw Error("Invalid backup");if(confirm("Restore this backup? Current browser data will be replaced.")){db={students:data.students,archive:data.archive,nextNo:Number(data.nextNo)||Math.max(0,...data.students.map(s=>Number(s.no)||0))+1};saveDB();toast("Backup restored.")}}catch(err){toast("Could not restore this backup file.")}e.target.value=""});
document.getElementById("studentSearch").addEventListener("input",renderStudents);document.getElementById("filterTeacher").addEventListener("change",renderStudents);document.getElementById("filterShift").addEventListener("change",renderStudents);document.getElementById("clearFilters").addEventListener("click",()=>{document.getElementById("studentSearch").value="";document.getElementById("filterTeacher").value="";document.getElementById("filterShift").value="";renderStudents()});document.getElementById("archiveSearch").addEventListener("input",renderArchive);
document.getElementById("nav").addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(b)showPage(b.dataset.page)});document.body.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)showPage(b.dataset.go)});
document.getElementById("menuBtn").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("tiigsi_dark",document.body.classList.contains("dark")?"1":"0")});
if(localStorage.getItem("tiigsi_dark")==="1")document.body.classList.add("dark");
function tick(){const d=new Date();document.getElementById("clock").textContent=d.toLocaleString(undefined,{weekday:"short",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});document.getElementById("today").textContent=d.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}
document.getElementById("year").textContent=new Date().getFullYear();document.getElementById("regDate").value=dateNow();tick();setInterval(tick,30000);
// Authentication and teacher-only read view. Existing Admin application logic remains unchanged.
const EXAM_LABELS=EXAMS;
let activeTeacher=null;
function canonicalTeacher(value){
 const v=String(value||"").trim().toLowerCase();
 if(v==="ahmed saki"||v==="ahmed zaky"||v==="mr. ahmed zaky"||v==="mr ahmed zaky")return "Ahmed Saki";
 if(v==="ustaad yaasir"||v==="yaasir")return "Ustaad Yaasir";
 return value;
}
function assignedTo(student,teacher){
 const names=(Array.isArray(student.teachers)?student.teachers:[]).map(canonicalTeacher);
 return names.includes(teacher);
}
function openTeacher(teacher){
 activeTeacher=teacher;
 document.getElementById("loginChoices").classList.add("hidden");
 document.getElementById("teacherPortal").classList.remove("hidden");
 document.getElementById("teacherPortalTitle").textContent=teacher==="Ahmed Saki"?"Mr. Ahmed Zaky — Students":"Ustaad Yaasir — Students";
 document.getElementById("teacherSearch").value="";
 renderTeacherStudents();
}
function renderTeacherStudents(){
 if(!activeTeacher)return;
 const q=(document.getElementById("teacherSearch").value||"").trim().toLowerCase();
 const assigned=db.students.filter(s=>assignedTo(s,activeTeacher));
 const list=assigned.filter(s=>`${s.no} ${s.name} ${s.phone}`.toLowerCase().includes(q));
 document.getElementById("teacherSummary").textContent=`${assigned.length} assigned student(s) · Showing ${list.length} · View-only`;
 document.getElementById("teacherStudentList").innerHTML=list.length?list.map(s=>{
   const marks=Array.isArray(s.marks)?s.marks:Array(8).fill(null),r=result(marks);
   const exams=EXAM_LABELS.map((name,i)=>{
     const v=marks[i],done=v!==null&&v!==undefined&&v!=="";
     return `<div class="teacher-exam ${done?"done":""}">${i+1}. ${esc(name)}: ${done?esc(v)+"/100":"Not entered"}</div>`;
   }).join("");
   const missing=8-r.done;
   return `<article class="teacher-student-card"><div class="teacher-student-head"><div><b>${esc(s.name)}</b><small>Student No. #${s.no} · ${esc(s.shift||"")}</small></div><span class="teacher-progress">${r.done}/8 entered</span></div><div class="teacher-exams">${exams}</div><div class="teacher-total">Total: ${r.total}/800 · ${missing} exam(s) remaining · ${r.complete?"Complete":"Incomplete"}</div></article>`;
 }).join(""):`<div class="empty-state">No students assigned to this teacher match your search.</div>`;
}
document.getElementById("adminLoginForm").addEventListener("submit",e=>{
 e.preventDefault();
 const email=document.getElementById("adminEmail").value.trim().toLowerCase();
 const password=document.getElementById("adminPassword").value;
 if(email==="admin.tiigsi@gmail.com"&&password==="tiigsi2027"){
   document.getElementById("loginScreen").style.display="none";
   document.querySelector(".app-shell").style.display="block";
   document.getElementById("loginError").textContent="";
 }else{
   document.getElementById("loginError").textContent="Incorrect email or password. Please try again.";
 }
});
document.querySelectorAll("[data-teacher-entry]").forEach(btn=>btn.addEventListener("click",()=>openTeacher(btn.dataset.teacherEntry)));
document.getElementById("teacherBack").addEventListener("click",()=>{
 activeTeacher=null;
 document.getElementById("teacherPortal").classList.add("hidden");
 document.getElementById("loginChoices").classList.remove("hidden");
});
document.getElementById("teacherSearch").addEventListener("input",renderTeacherStudents);

renderAll();
})();