// Array to store all students
let studentsList = [];
let editingStudent = null;
// Student Class
class Student {
    #id;
    #name;
    #course;
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance, course = "General", id = "") {
        this.id = id;
        this.name = name;
        this.course = course;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    set id(value) {
        this.#id = value;
    }

    get id() {
        return this.#id;
    }

    set name(value) {
        if (!value || !value.trim()) {
            throw new Error("Please enter the student name.");
        }
        this.#name = value.trim();
    }

    get name() {
        return this.#name;
    }

    set course(value) {
        if (!value || !value.trim()) {
            throw new Error("Please select a course.");
        }
        this.#course = value.trim();
    }

    get course() {
        return this.#course;
    }

    set grade1(value) {
        if (value === "" || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100) {
            throw new Error("Subject 1 grade must be between 0 and 100.");
        }
        this.#grade1 = Number(value);
    }

    get grade1() {
        return this.#grade1;
    }

    set grade2(value) {
        if (value === "" || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100) {
            throw new Error("Subject 2 grade must be between 0 and 100.");
        }
        this.#grade2 = Number(value);
    }

    get grade2() {
        return this.#grade2;
    }

    set grade3(value) {
        if (value === "" || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100) {
            throw new Error("Subject 3 grade must be between 0 and 100.");
        }
        this.#grade3 = Number(value);
    }

    get grade3() {
        return this.#grade3;
    }

    set attendance(value) {
        if (value === "" || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100) {
            throw new Error("Attendance must be between 0 and 100.");
        }
        this.#attendance = Number(value);
    }

    get attendance() {
        return this.#attendance;
    }

    get average() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }

    get result() {
        return this.average >= 50 ? "Pass" : "Fail";
    }
}
// Get HTML elements
const studentNameInput = document.getElementById("studentName");
const studentCourseInput = document.getElementById("studentCourse");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const mercyBtn = document.getElementById("mercyBtn");
const printReportBtn = document.getElementById("printReportBtn");
const searchStudentInput = document.getElementById("searchStudent");
const resultFilter = document.getElementById("resultFilter");
const courseFilter = document.getElementById("courseFilter");
const errorMessage = document.getElementById("errorMessage");
const studentsListDisplay = document.getElementById("studentsListDisplay");
const mercyReport = document.getElementById("mercyReport");
// Dashboard Statistics Elementsg
const totalStudentsElement = document.getElementById("totalStudents");
const passedStudentsElement = document.getElementById("passedStudents");
const mercyStudentsElement = document.getElementById("mercyStudents");
const overallAverageElement = document.getElementById("overallAverage");

// Display all students
function saveStudents() {
    const studentsData = studentsList.map(student => ({
        id: student.id,
        name: student.name,
        course: student.course,
        grade1: student.grade1,
        grade2: student.grade2,
        grade3: student.grade3,
        attendance: student.attendance
    }));

    localStorage.setItem("studentsList", JSON.stringify(studentsData));
}
// Load saved students from Local Storage
function loadStudents() {
    const savedStudents = JSON.parse(
        localStorage.getItem("studentsList") || "[]"
    );

    const courseOptions = [
        "Web Development",
        "JavaScript",
        "Python",
        "UI/UX Design",
        "Database",
        "Computer Science"
    ];

    studentsList = savedStudents.map((student, index) => {
        const studentId = student.id || `STU-${String(index + 1).padStart(3, "0")}`;
        const course = student.course || courseOptions[index % courseOptions.length];

        return new Student(
            student.name,
            student.grade1,
            student.grade2,
            student.grade3,
            student.attendance,
            course,
            studentId
        );
    });

    saveStudents();
    displayStudents();
}
function generateStudentId() {
    const maxId = studentsList.reduce((max, student) => {
        const number = Number(student.id?.replace("STU-", "")) || 0;
        return Math.max(max, number);
    }, 0);

    return `STU-${String(maxId + 1).padStart(3, "0")}`;
}
// Update Dashboard Statistics
function updateDashboardStats() {
    const total = studentsList.length;

    const passed = studentsList.filter(student =>
        student.average >= 50
    ).length;

    const mercy = studentsList.filter(student =>
        student.average >= 40 && student.average <= 49
    ).length;

    const average = total > 0
        ? studentsList.reduce((sum, student) => sum + student.average, 0) / total
        : 0;

    totalStudentsElement.textContent = total;
    passedStudentsElement.textContent = passed;
    mercyStudentsElement.textContent = mercy;
    overallAverageElement.textContent = average.toFixed(1) + "%";
    updateCharts();
}
// Dashboard Charts
let resultChartInstance = null;
let courseChartInstance = null;

function updateCharts() {
    const passed = studentsList.filter(
        student => student.result === "Pass"
    ).length;

    const failed = studentsList.filter(
        student => student.result === "Fail"
    ).length;

    const courseCounts = {};

    studentsList.forEach(student => {
        courseCounts[student.course] =
            (courseCounts[student.course] || 0) + 1;
    });
    // Pass and Fail Chart
const resultCanvas = document.getElementById("resultChart");

if (resultChartInstance) {
    resultChartInstance.destroy();
}

resultChartInstance = new Chart(resultCanvas, {
    type: "doughnut",
    data: {
        labels: ["Passed", "Failed"],
        datasets: [{
            data: [passed, failed],
            backgroundColor: ["#7df0b0", "#ff9db8"],
            borderColor: ["#241038", "#241038"],
            borderWidth: 3
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                labels: {
                    color: "#f3e5ff"
                }
            }
        }
    }
});
// Students by Course Chart
const courseCanvas = document.getElementById("courseChart");

if (courseChartInstance) {
    courseChartInstance.destroy();
}

courseChartInstance = new Chart(courseCanvas, {
    type: "bar",
    data: {
        labels: Object.keys(courseCounts),
        datasets: [{
            label: "Number of Students",
            data: Object.values(courseCounts),
            backgroundColor: "#a879d4",
            borderColor: "#e2c4ff",
            borderWidth: 1,
            borderRadius: 8
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                labels: {
                    color: "#f3e5ff"
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: "#ddc9ef"
                },
                grid: {
                    color: "rgba(255,255,255,0.08)"
                }
            },
            y: {
                beginAtZero: true,
                ticks: {
                    color: "#ddc9ef",
                    precision: 0
                },
                grid: {
                    color: "rgba(255,255,255,0.08)"
                }
            }
        }
    }
});
}
// Pagination Settings
let currentPage = 1;
const studentsPerPage = 10;
let totalPages = 1;
function displayStudents() {
    studentsListDisplay.innerHTML = "";

    updateDashboardStats();

    const searchText = searchStudentInput.value.toLowerCase().trim();

    const selectedResult = resultFilter.value;
    const selectedCourse = courseFilter.value;

const filteredStudents = studentsList.filter(student => {
    const matchesSearch =
        student.name.toLowerCase().includes(searchText) ||
        student.id.toLowerCase().includes(searchText) ||
        student.course.toLowerCase().includes(searchText);

   const matchesResult =
    selectedResult === "all" || student.result === selectedResult;

const matchesCourse =
    selectedCourse === "all" || student.course === selectedCourse;

return matchesSearch && matchesResult && matchesCourse;
});
// Calculate Pagination
totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

if (currentPage > totalPages) {
    currentPage = totalPages || 1;
}

const startIndex = (currentPage - 1) * studentsPerPage;
const endIndex = startIndex + studentsPerPage;

const paginatedStudents = filteredStudents.slice(startIndex, endIndex);
    if (filteredStudents.length === 0) {
        studentsListDisplay.innerHTML =
            '<p class="text-muted">No students found.</p>';
        return;
    }
// Students Display Information
const displayInfo = document.createElement("p");

const firstStudent = startIndex + 1;
const lastStudent = startIndex + paginatedStudents.length;

displayInfo.textContent =
    `Showing ${firstStudent}–${lastStudent} of ${filteredStudents.length} students`;

displayInfo.className = "text-muted fw-bold mb-3";

studentsListDisplay.appendChild(displayInfo);
    paginatedStudents.forEach((student, index) => {
        const studentCard = document.createElement("div");
        studentCard.className = "border rounded p-3 mb-3";

        const name = document.createElement("h5");
name.textContent = `${startIndex + index + 1}. ${student.name}`;

const studentInfo = document.createElement("p");
studentInfo.textContent =
    `ID: ${student.id} | Course: ${student.course}`;

const result = document.createElement("p");
result.textContent = `Result: ${student.result}`;
result.className = student.result === "Pass"
    ? "text-success fw-bold"
    : "text-danger fw-bold";

        const details = document.createElement("p");
        details.textContent =
            `Grades: ${student.grade1}, ${student.grade2}, ${student.grade3} | ` +
            `Attendance: ${student.attendance}% | ` +
            `Average: ${student.average.toFixed(2)}`;

        studentCard.appendChild(name);
       studentCard.appendChild(studentInfo);
studentCard.appendChild(result);
        studentCard.appendChild(details);
       const editBtn = document.createElement("button");
editBtn.textContent = "Edit Student";
editBtn.className = "btn btn-warning btn-sm mt-2 me-2";

editBtn.onclick = function () {
    studentNameInput.value = student.name;
    studentCourseInput.value = student.course;
    grade1Input.value = student.grade1;
    grade2Input.value = student.grade2;
    grade3Input.value = student.grade3;
    attendanceInput.value = student.attendance;

editingStudent = student;
    saveStudents();
    displayStudents();
};

studentCard.appendChild(editBtn);
        const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete Student";
deleteBtn.className = "btn btn-danger btn-sm mt-2";

deleteBtn.onclick = function () {
    const confirmDelete = confirm(
        `Are you sure you want to delete ${student.name}?`
    );

    if (!confirmDelete) {
        return;
    }
    const studentIndex = studentsList.indexOf(student);

    studentsList.splice(studentIndex, 1);
    if (currentPage > 1 && (currentPage - 1) * studentsPerPage >= studentsList.length) {
    currentPage--;
}

    saveStudents();
    displayStudents();
};

studentCard.appendChild(deleteBtn);
        studentsListDisplay.appendChild(studentCard);
    });
    // Pagination Controls
{
    const paginationContainer = document.createElement("div");
    paginationContainer.className = "pagination-container";

    const previousBtn = document.createElement("button");
    previousBtn.textContent = "Previous";
    previousBtn.disabled = currentPage === 1;
    previousBtn.hidden = totalPages <= 1;

    previousBtn.onclick = function () {
        currentPage--;
        displayStudents();
    };

    paginationContainer.appendChild(previousBtn);

    const pageInfo = document.createElement("span");
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    paginationContainer.appendChild(pageInfo);

    const nextBtn = document.createElement("button");
    nextBtn.textContent = "Next";
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.hidden = totalPages <= 1;

    nextBtn.onclick = function () {
        currentPage++;
        displayStudents();
    };

    paginationContainer.appendChild(nextBtn);
    studentsListDisplay.appendChild(paginationContainer);
}
}

// Add new student
addStudentBtn.onclick = function () {
    try {
        errorMessage.textContent = "";
        const wasEditing = editingStudent !== null;
        mercyReport.innerHTML =
            '<p class="text-muted">The final report will appear here.</p>';

       const student = new Student(
    studentNameInput.value,
    grade1Input.value,
    grade2Input.value,
    grade3Input.value,
    attendanceInput.value,
    studentCourseInput.value,
    editingStudent !== null ? editingStudent.id : generateStudentId()
);
if (editingStudent !== null) {
    const studentIndex = studentsList.indexOf(editingStudent);

    studentsList[studentIndex] = student;

    editingStudent = null;
} else {
    studentsList.push(student);
}
        saveStudents();
        displayStudents();
        if (wasEditing) {
    errorMessage.textContent = "Student updated successfully!";
} else {
    errorMessage.textContent = "Student added successfully!";
}

errorMessage.className = "text-success fw-bold";

        // Clear inputs after successful addition
        studentNameInput.value = "";
        grade1Input.value = "";
        studentCourseInput.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";

    } catch (error) {
        errorMessage.textContent = error.message;
    }
};

// Activate Mercy Committee
mercyBtn.onclick = function () {
    errorMessage.textContent = "";
    const wasEditing = editingStudent !== null;

    // Filter students with average between 40 and 49
    const strugglingStudents = studentsList.filter(student =>
        student.average >= 40 && student.average <= 49
    );

    // Check if there are students in the mercy committee
    if (strugglingStudents.length === 0) {
        mercyReport.innerHTML =
            "<p class='text-danger'>No students qualify for the Mercy Committee.</p>";
        return;
    }

    // Add 5 marks to each student's average
    const adjustedStudents = strugglingStudents.map(student => ({
        name: student.name,
        oldAverage: student.average,
        newAverage: student.average + 5
    }));

    // Calculate the overall average after mercy marks
    const totalAverage = adjustedStudents.reduce(
        (sum, student) => sum + student.newAverage,
        0
    );

    const overallAverage = totalAverage / adjustedStudents.length;

    // Display final report
  const studentNames = adjustedStudents.map(student =>
    `<li class="report-student-card">
        <span class="student-report-name">${student.name}</span>
        <span class="student-report-grade">${student.newAverage.toFixed(2)}%</span>
    </li>`
).join("");
    const reportDate = new Date().toLocaleDateString("en-GB");

mercyReport.innerHTML = `
    <div class="report-header">
        <h2>StudentHub</h2>
        <h4>Final Mercy Committee Report</h4>
        <p>Report Date: ${reportDate}</p>
    </div>

    <div class="report-summary">
        <p>Eligible Students: ${adjustedStudents.length}</p>
        <p>Overall Average After Mercy:
        <strong>${overallAverage.toFixed(2)}%</strong></p>
    </div>

    <h5>Students Details</h5>

    <ul>${studentNames}</ul>

    <p class="report-footer">
        Generated by StudentHub Student Management System
    </p>
`;
};
// Load saved students when the page opens
loadStudents();
// Add 27 Demo Students Only Once


searchStudentInput.addEventListener("input", function () {
    currentPage = 1;
    displayStudents();
});
resultFilter.addEventListener("change", function () {
    currentPage = 1;
    displayStudents();
});
courseFilter.addEventListener("change", function () {
    currentPage = 1;
    displayStudents();
});
cancelEditBtn.onclick = function () {
    editingStudent = null;

    studentNameInput.value = "";
    grade1Input.value = "";
    studentCourseInput.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";

    errorMessage.textContent = "";
};printReportBtn.onclick = function () {
    window.print();
};
