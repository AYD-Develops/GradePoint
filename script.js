
// =================================
// GRADEPOINT NAVIGATION
// =================================

const navLinks = document.querySelectorAll("[data-page]");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("page-title");

function showPage(pageId) {

    // Hide all pages
    pages.forEach(page => {
        page.classList.remove("active");
    });

    // Show selected page
    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    // Update navigation
    navLinks.forEach(link => {

        link.classList.remove("active");

        if (link.dataset.page === pageId) {
            link.classList.add("active");
        }

    });

    // Update heading
    const titles = {
        dashboard: "Dashboard",
        calculator: "GPA Calculator",
        tracker: "CGPA Tracker",
        history: "Semester History"
    };

    pageTitle.textContent = titles[pageId];

    // Update URL
    history.replaceState(null, "", `#${pageId}`);

    // Start each page at the top
    window.scrollTo(0, 0);
}


// Sidebar and mobile navigation
navLinks.forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        showPage(this.dataset.page);

    });

});


// Quick action buttons
document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", function() {

        showPage(this.dataset.go);

    });

});


// Restore page after refresh
const initialPage = location.hash.replace("#", "");

const validPages = [
    "dashboard",
    "calculator",
    "tracker",
    "history"
];

showPage(
    validPages.includes(initialPage)
        ? initialPage
        : "dashboard"
);


console.log("GradePoint is running!");


// =================================
// GPA CALCULATOR FUNCTIONALITY
// =================================

// Nigerian 5-point grading scale

const gradePoints = {
    A: 5,
    B: 4,
    C: 3,
    D: 2,
    E: 1,
    F: 0
};

const courseList = document.getElementById("course-list");
const addCourseBtn = document.getElementById("add-course");
const resetBtn = document.getElementById("reset-calculator");


// Create a new course row

function addCourse() {

    const row = document.createElement("div");
    row.className = "course-row";

    // Course code
    const codeInput = document.createElement("input");
    codeInput.type = "text";
    codeInput.placeholder = "CSC 101";
    codeInput.setAttribute("aria-label", "Course code");

    // Course title
    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.placeholder = "Course title";
    titleInput.setAttribute("aria-label", "Course title");

    // Credit units
    const unitSelect = document.createElement("select");
    unitSelect.setAttribute("aria-label", "Credit units");

    unitSelect.innerHTML = `
        <option value="3" selected>3 Units</option>
        <option value="1">1 Unit</option>
        <option value="2">2 Units</option>
        <option value="4">4 Units</option>
        <option value="5">5 Units</option>
        <option value="6">6 Units</option>
    `;

    // Grade
    const gradeSelect = document.createElement("select");
    gradeSelect.setAttribute("aria-label", "Course grade");

    gradeSelect.innerHTML = `
        <option value="">Grade</option>
        <option value="A">A</option>
        <option value="B">B</option>
        <option value="C">C</option>
        <option value="D">D</option>
        <option value="E">E</option>
        <option value="F">F</option>
    `;

    // Remove button
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-course";
    removeBtn.textContent = "×";
    removeBtn.setAttribute("aria-label", "Remove course");

    removeBtn.addEventListener("click", function() {
        row.remove();
        calculateGPA();
    });

    // Add everything to the row
    row.append(
        codeInput,
        titleInput,
        unitSelect,
        gradeSelect,
        removeBtn
    );

    courseList.appendChild(row);

    calculateGPA();
}


// Calculate semester GPA

function calculateGPA() {

    const rows = document.querySelectorAll(".course-row");

    let totalUnits = 0;
    let totalPoints = 0;
    let completedCourses = 0;

    rows.forEach(row => {

        const inputs = row.querySelectorAll("input");
        const selects = row.querySelectorAll("select");

        const code = inputs[0].value.trim();
        const title = inputs[1].value.trim();

        const units = Number(selects[0].value);
        const grade = selects[1].value;

        // Ignore incomplete courses
        if (!code || !title || !grade || !units) {
            return;
        }

        const points = gradePoints[grade];

        totalUnits += units;
        totalPoints += points * units;
        completedCourses++;

    });

    // Calculate GPA
    const gpa = totalUnits > 0
        ? totalPoints / totalUnits
        : 0;

    // Update summary
    document.getElementById("total-courses").textContent =
        completedCourses;

    document.getElementById("total-units").textContent =
        totalUnits;

    document.getElementById("total-points").textContent =
        totalPoints;

    document.getElementById("calculated-gpa").textContent =
        gpa.toFixed(2);

    // Update performance status
    const status = document.getElementById("gpa-status");

    if (completedCourses === 0) {
        status.textContent = "Add courses to get started";
    } else if (gpa >= 4.5) {
        status.textContent = "Excellent performance!";
    } else if (gpa >= 3.5) {
        status.textContent = "Very good performance!";
    } else if (gpa >= 2.5) {
        status.textContent = "Good performance!";
    } else if (gpa >= 1.5) {
        status.textContent = "Keep improving!";
    } else {
        status.textContent = "Keep working hard!";
    }

}


// Listen for course changes
courseList.addEventListener("input", calculateGPA);
courseList.addEventListener("change", calculateGPA);


// Add course button
addCourseBtn.addEventListener("click", addCourse);


// Reset calculator
resetBtn.addEventListener("click", function() {

    const confirmed = confirm(
        "Are you sure you want to reset the calculator? All entered courses will be cleared."
    );

    if (!confirmed) return;

    courseList.innerHTML = "";

    document.getElementById("semester-name").value =
        "First Semester";

    addCourse();

    calculateGPA();

    saveMessage.textContent = "";
});


// Start with one empty course
addCourse();



// ==========================================
// GRADEPOINT - LOCAL STORAGE & SEMESTER DATA
// ==========================================

// Retrieve saved semesters from browser storage

let savedSemesters = JSON.parse(
    localStorage.getItem("gradePointSemesters") || "[]"
);


// Save data to browser storage

function storeSemesters() {

    localStorage.setItem(
        "gradePointSemesters",
        JSON.stringify(savedSemesters)
    );

}


// ==========================================
// SAVE SEMESTER
// ==========================================


const saveSemesterBtn = document.getElementById("save-semester");
const saveMessage = document.getElementById("save-message");

// Stores the ID of the semester currently being edited
let editingSemesterId = null;
const cancelEditBtn = document.getElementById("cancel-edit");

function cancelEditing() {
    editingSemesterId = null;

    document.getElementById("semester-name").value =
        "First Semester";

    courseList.innerHTML = "";
    addCourse();

    saveSemesterBtn.textContent = "Save Semester Results";
    cancelEditBtn.hidden = true;

    saveMessage.textContent = "";
    calculateGPA();
}

cancelEditBtn.addEventListener("click", cancelEditing);

saveSemesterBtn.addEventListener("click", function() {
    const wasEditing = Boolean(editingSemesterId);

    const rows = document.querySelectorAll(".course-row");

    const semesterName = document
        .getElementById("semester-name")
        .value.trim();

    if (!semesterName) {
        saveMessage.textContent = "Please enter a semester name.";
        return;
    }

    if (rows.length === 0) {
        saveMessage.textContent = "Please add at least one course.";
        return;
    }

    const courses = [];
    const courseCodes = new Set();
    let totalUnits = 0;
    let totalPoints = 0;

    for (const row of rows) {

        const inputs = row.querySelectorAll("input");
        const selects = row.querySelectorAll("select");

        const code = inputs[0].value.trim();
        const title = inputs[1].value.trim();
        const units = Number(selects[0].value);
        const grade = selects[1].value;

  if (!code || !title || !grade || !units) {
    saveMessage.textContent =
        "Complete every course before saving.";
    return;
}

// Check for duplicate course codes
const normalizedCode = code.toUpperCase();

if (courseCodes.has(normalizedCode)) {
    saveMessage.textContent =
        `Duplicate course code: ${code}`;
    return;
}

courseCodes.add(normalizedCode);

// Validate grade
if (!(grade in gradePoints)) {
    saveMessage.textContent = "Please select a valid grade.";
    return;
}
         

        const points = gradePoints[grade];

        courses.push({ code, title, units, grade, points });

        totalUnits += units;
        totalPoints += units * points;
    }

    const gpa = totalPoints / totalUnits;

    if (editingSemesterId) {

        // UPDATE EXISTING SEMESTER

        const semester = savedSemesters.find(
            item => item.id === editingSemesterId
        );

        if (!semester) return;

        semester.name = semesterName;
        semester.courses = courses;
        semester.totalUnits = totalUnits;
        semester.totalPoints = totalPoints;
        semester.gpa = gpa;

        editingSemesterId = null;

        cancelEditBtn.hidden = true;

        saveSemesterBtn.textContent = "Save Semester Results";

        saveMessage.textContent =
            "✓ Semester updated successfully!";

    } else {

        // CREATE NEW SEMESTER

        const duplicate = savedSemesters.find(
    item =>
        item.name.trim().toLowerCase() ===
        semesterName.trim().toLowerCase()
);

if (duplicate) {
    const confirmed = confirm(
        "A semester with this name already exists. Save another one anyway?"
    );

    if (!confirmed) return;
}

        const semester = {
            id: Date.now().toString(),
            name: semesterName,
            courses,
            totalUnits,
            totalPoints,
            gpa,
            date: new Date().toISOString()
        };

        savedSemesters.push(semester);

        saveMessage.textContent =
            "✓ Semester results saved successfully!";
    }

    storeSemesters();

    updateDashboard();
    renderSemesterHistory();
    updateCGPATracker();

    saveMessage.style.color = "#16a34a";
    if (!wasEditing) {
    document.getElementById("semester-name").value = "First Semester";
    courseList.innerHTML = "";
    addCourse();
    calculateGPA();
}

});



// ==========================================
// CALCULATE CUMULATIVE PERFORMANCE
// ==========================================

function updateDashboard() {
    updateSemesterOptions();

    let totalUnits = 0;
    let totalPoints = 0;

    savedSemesters.forEach(semester => {

        totalUnits += semester.totalUnits;
        totalPoints += semester.totalPoints;

    });

    const cgpa = totalUnits > 0
        ? totalPoints / totalUnits
        : 0;

    const latestSemester =
        savedSemesters[savedSemesters.length - 1];

    // Update dashboard statistics

    document.getElementById("cgpa").textContent =
        cgpa.toFixed(2);

    document.getElementById("gpa").textContent =
        latestSemester
            ? latestSemester.gpa.toFixed(2)
            : "0.00";

    document.getElementById("units").textContent =
        totalUnits;

    // Update latest semesters

    renderRecentSemesters();

        updateAcademicInsights();
            const percentage = (cgpa / 5) * 100;

    document.getElementById("cgpa-percentage").textContent =
        `${percentage.toFixed(1)}%`;

    document.getElementById("cgpa-progress-fill").style.width =
        `${percentage}%`;

}


// ==========================================
// CREATE SEMESTER CARD
// ==========================================

function createSemesterCard(semester, showDelete = false) {

    const card = document.createElement("div");
    card.className = "semester-card";

    const details = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = semester.name;

    const description = document.createElement("p");
    description.textContent =
        `${semester.courses.length} courses · ${semester.totalUnits} credit units`;

    details.append(title, description);

    const result = document.createElement("div");

    const gpa = document.createElement("div");
    gpa.className = "semester-gpa";
    gpa.textContent = semester.gpa.toFixed(2);

    const label = document.createElement("p");
    label.textContent = "Semester GPA";

    result.append(gpa, label);

    
 if (showDelete) {

    // EDIT BUTTON

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit Semester";
    editBtn.className = "edit-semester-btn";

    editBtn.addEventListener("click", function() {

        // Remember which semester is being edited
        editingSemesterId = semester.id;

        // Load semester name
        document.getElementById("semester-name").value =
            semester.name;

        // Clear current course rows
        courseList.innerHTML = "";

        // Restore saved courses
        semester.courses.forEach(course => {

            addCourse();

            const rows = document.querySelectorAll(".course-row");
            const row = rows[rows.length - 1];

            const inputs = row.querySelectorAll("input");
            const selects = row.querySelectorAll("select");

            inputs[0].value = course.code;
            inputs[1].value = course.title;

            selects[0].value = String(course.units);
            selects[1].value = course.grade;

        });

        // Update calculator display
        calculateGPA();

        // Change button text
        saveSemesterBtn.textContent = "Update Semester";
        cancelEditBtn.hidden = false;

        saveMessage.textContent =
            `Editing ${semester.name}`;

        saveMessage.style.color = "#2563eb";

        // Open calculator page
        showPage("calculator");

    });

    // DELETE BUTTON

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete Semester";
    deleteBtn.className = "delete-semester-btn";

    deleteBtn.addEventListener("click", function() {

        const confirmed = confirm(
            `Delete ${semester.name}? This cannot be undone.`
        );

        if (!confirmed) return;

        savedSemesters = savedSemesters.filter(
            item => item.id !== semester.id
        );

        storeSemesters();
        updateDashboard();
        renderSemesterHistory();
        updateCGPATracker();

    });

    const actions = document.createElement("div");
    actions.className = "semester-actions";

    actions.append(editBtn, deleteBtn);
    details.appendChild(actions);
 }

    card.append(details, result);

    return card;

}


// ==========================================
// RECENT SEMESTERS ON DASHBOARD
// ==========================================

function renderRecentSemesters() {

    const container = document.getElementById("recent-semesters");

    container.innerHTML = "";

    if (savedSemesters.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <div>📚</div>
                <h3>No semesters yet</h3>
                <p>Your academic records will appear here.</p>
            </div>
        `;

        return;

    }

    const recent = savedSemesters.slice(-3).reverse();

    recent.forEach(semester => {

        container.appendChild(
            createSemesterCard(semester)
        );

    });

}


// ==========================================
// SEMESTER HISTORY PAGE
// ==========================================

function renderSemesterHistory() {

    const container = document.getElementById("semester-history");

    container.innerHTML = "";

    if (savedSemesters.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <div>📚</div>
                <h3>No history available</h3>
                <p>Your saved semesters will appear here.</p>
            </div>
        `;

        return;

    }

    savedSemesters.slice().reverse().forEach(semester => {

        container.appendChild(
            createSemesterCard(semester, true)
        );

    });

}


// ==========================================
// LOAD SAVED DATA ON STARTUP
// ==========================================

updateDashboard();
renderSemesterHistory();


// ==========================================
// CGPA TRACKER
// ==========================================

function updateCGPATracker() {
    const totalUnits = savedSemesters.reduce(
        (sum, semester) => sum + semester.totalUnits, 0
    );

    const totalPoints = savedSemesters.reduce(
        (sum, semester) => sum + semester.totalPoints, 0
    );

    const cgpa = totalUnits > 0 ? totalPoints / totalUnits : 0;

    document.getElementById("tracker-cgpa").textContent =
        cgpa.toFixed(2);

    document.getElementById("tracker-semesters").textContent =
        savedSemesters.length;

    document.getElementById("tracker-units").textContent =
        totalUnits;

    renderTrackerBreakdown();
    renderTrackerChart();
}

// SEMESTER BREAKDOWN

function renderTrackerBreakdown() {
    const container = document.getElementById("tracker-breakdown");
    container.innerHTML = "";

    if (savedSemesters.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Your semester records will appear here.</p>
            </div>
        `;
        return;
    }

    savedSemesters.forEach((semester, index) => {
        const card = document.createElement("div");
        card.className = "semester-card";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = semester.name;

        const description = document.createElement("p");
        description.textContent =
            `${semester.courses.length} courses · ${semester.totalUnits} credit units`;

        details.append(title, description);

        const result = document.createElement("div");

        const gpa = document.createElement("div");
        gpa.className = "semester-gpa";
        gpa.textContent = semester.gpa.toFixed(2);

        const label = document.createElement("p");
        label.textContent = "Semester GPA";

        result.append(gpa, label);
        card.append(details, result);

        container.appendChild(card);
    });
}

// CGPA PROGRESS CHART

function renderTrackerChart() {
    const container = document.getElementById("tracker-chart");
    container.innerHTML = "";

    if (savedSemesters.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div>📈</div>
                <h3>No progress to display</h3>
                <p>Save a semester to see your chart.</p>
            </div>
        `;
        return;
    }

    const chart = document.createElement("div");
    chart.className = "progress-bars";

    let runningUnits = 0;
    let runningPoints = 0;

    savedSemesters.forEach(semester => {
        runningUnits += semester.totalUnits;
        runningPoints += semester.totalPoints;

        const cumulativeCGPA = runningPoints / runningUnits;

        const item = document.createElement("div");
        item.className = "progress-item";

        const value = document.createElement("span");
        value.textContent = cumulativeCGPA.toFixed(2);

        const barTrack = document.createElement("div");
        barTrack.className = "progress-track";

        const bar = document.createElement("div");
        bar.className = "progress-fill";
        bar.style.width = `${(cumulativeCGPA / 5) * 100}%`;

        const label = document.createElement("span");
        label.className = "progress-label";
        label.textContent = semester.name;

        barTrack.appendChild(bar);
        item.append(value, barTrack, label);
        chart.appendChild(item);
    });

    container.appendChild(chart);
}

// INITIALISE TRACKER
updateCGPATracker();

const exportBtn = document.getElementById("export-data");

exportBtn.addEventListener("click", function() {
    if (savedSemesters.length === 0) {
        alert("There are no academic records to export.");
        return;
    }

    const data = JSON.stringify(savedSemesters, null, 2);

    const blob = new Blob([data], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "GradePoint-Backup.json";

    link.click();

    URL.revokeObjectURL(url);
});

const importBtn = document.getElementById("import-trigger");
const importFile = document.getElementById("import-file");

importBtn.addEventListener("click", function() {
    importFile.click();
});

importFile.addEventListener("change", function() {
    const file = importFile.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(event) {
        try {
            const importedData = JSON.parse(event.target.result);

            if (!Array.isArray(importedData)) {
                throw new Error("Invalid backup format");
            }

            const validData = importedData.every(semester =>
                semester &&
                typeof semester.id === "string" &&
                typeof semester.name === "string" &&
                Array.isArray(semester.courses) &&
                Number.isFinite(semester.totalUnits) &&
                Number.isFinite(semester.totalPoints) &&
                Number.isFinite(semester.gpa) &&
                semester.courses.every(course =>
                    course &&
                    typeof course.code === "string" &&
                    typeof course.title === "string" &&
                    Number.isFinite(course.units) &&
                    gradePoints[course.grade] !== undefined
                )
            );

            if (!validData) {
                throw new Error("Invalid semester data");
            }

            const confirmed = confirm(
                "Importing will replace your current academic records. Continue?"
            );

            if (!confirmed) return;

            savedSemesters = importedData;

            storeSemesters();
            updateDashboard();
            renderSemesterHistory();
            updateCGPATracker();

            alert("Academic records imported successfully!");

        } catch (error) {
            alert("Unable to import this file. Please select a valid GradePoint backup.");
        }

        importFile.value = "";
    };

    reader.readAsText(file);
});

const calculateGoalBtn = document.getElementById("calculate-goal");

calculateGoalBtn.addEventListener("click", function() {
    const target = Number(document.getElementById("target-cgpa").value);
    const remainingUnits = Number(document.getElementById("remaining-units").value);

    const result = document.getElementById("goal-result");

    if (!Number.isFinite(target) || target <= 0 || target > 5) {
        result.textContent = "Enter a target CGPA between 0.01 and 5.00.";
        return;
    }

    if (!Number.isInteger(remainingUnits) || remainingUnits <= 0) {
        result.textContent = "Enter a valid number of remaining credit units.";
        return;
    }

    const completedUnits = savedSemesters.reduce(
        (sum, semester) => sum + semester.totalUnits, 0
    );

    const completedPoints = savedSemesters.reduce(
        (sum, semester) => sum + semester.totalPoints, 0
    );

    const requiredGPA = (
        target * (completedUnits + remainingUnits) - completedPoints
    ) / remainingUnits;

    if (requiredGPA <= 0) {
        result.textContent = "You've already secured your target CGPA!";
    } else if (requiredGPA > 5) {
        result.textContent = "This target isn't mathematically reachable with the remaining units.";
    } else {
        result.textContent =
            `You need an average GPA of ${requiredGPA.toFixed(2)} across your remaining units to reach ${target.toFixed(2)}.`;
    }
});

function updateAcademicInsights() {

    const bestSemesterElement = document.getElementById("best-semester");
    const bestGPAElement = document.getElementById("best-semester-gpa");
    const totalCoursesElement = document.getElementById("total-courses-insight");
    const standingElement = document.getElementById("academic-standing");

    if (savedSemesters.length === 0) {
        bestSemesterElement.textContent = "--";
        bestGPAElement.textContent = "No records yet";
        totalCoursesElement.textContent = "0";
        standingElement.textContent = "--";
        return;
    }

    const bestSemester = savedSemesters.reduce((best, current) =>
        current.gpa > best.gpa ? current : best
    );

    const totalCourses = savedSemesters.reduce(
        (sum, semester) => sum + semester.courses.length, 0
    );

    const totalUnits = savedSemesters.reduce(
        (sum, semester) => sum + semester.totalUnits, 0
    );

    const totalPoints = savedSemesters.reduce(
        (sum, semester) => sum + semester.totalPoints, 0
    );

    const cgpa = totalUnits > 0 ? totalPoints / totalUnits : 0;

    bestSemesterElement.textContent = bestSemester.name;
    bestGPAElement.textContent = `GPA: ${bestSemester.gpa.toFixed(2)}`;

    totalCoursesElement.textContent = totalCourses;

    let standing = "Keep improving";

    if (cgpa >= 4.5) {
        standing = "Excellent";
    } else if (cgpa >= 3.5) {
        standing = "Very Good";
    } else if (cgpa >= 2.5) {
        standing = "Good";
    } else if (cgpa >= 1.5) {
        standing = "Fair";
    }

    standingElement.textContent = standing;
}

const courseSearch = document.getElementById("course-search");
const courseSearchResults = document.getElementById("course-search-results");

courseSearch.addEventListener("input", function() {
    const query = this.value.trim().toLowerCase();

    courseSearchResults.innerHTML = "";

    if (!query) return;

    let matches = [];

    savedSemesters.forEach(semester => {
        semester.courses.forEach(course => {
            if (
                course.code.toLowerCase().includes(query) ||
                course.title.toLowerCase().includes(query)
            ) {
                matches.push({
                    ...course,
                    semester: semester.name
                });
            }
        });
    });

    if (matches.length === 0) {
        courseSearchResults.textContent = "No matching courses found.";
        return;
    }

    matches.forEach(course => {
        const card = document.createElement("div");
        card.className = "course-result-card";

        const title = document.createElement("h3");
        title.textContent = `${course.code} - ${course.title}`;

        const semester = document.createElement("p");
        semester.textContent = `Semester: ${course.semester}`;

        const details = document.createElement("p");
        details.textContent = `Grade: ${course.grade} · ${course.units} Credit Units`;

        card.append(title, semester, details);
        courseSearchResults.appendChild(card);
    });

});

function updateSemesterOptions() {
    const semesterOne = document.getElementById("semester-one");
    const semesterTwo = document.getElementById("semester-two");

    semesterOne.innerHTML = '<option value="">Select a semester</option>';
    semesterTwo.innerHTML = '<option value="">Select a semester</option>';

    savedSemesters.forEach(semester => {
        const optionOne = document.createElement("option");
        optionOne.value = semester.id;
        optionOne.textContent = semester.name;

        const optionTwo = optionOne.cloneNode(true);

        semesterOne.appendChild(optionOne);
        semesterTwo.appendChild(optionTwo);
    });
}

updateSemesterOptions();
const compareBtn = document.getElementById("compare-semesters");

compareBtn.addEventListener("click", function() {
    const firstId = document.getElementById("semester-one").value;
    const secondId = document.getElementById("semester-two").value;

    const result = document.getElementById("comparison-result");

    if (!firstId || !secondId) {
        result.textContent = "Please select both semesters.";
        return;
    }

    if (firstId === secondId) {
        result.textContent = "Please select two different semesters.";
        return;
    }

    const first = savedSemesters.find(item => item.id === firstId);
    const second = savedSemesters.find(item => item.id === secondId);

    if (!first || !second) return;

    const difference = second.gpa - first.gpa;

    let message;

    if (difference > 0) {
        message = `Your GPA improved by ${difference.toFixed(2)} points!`;
    } else if (difference < 0) {
        message = `Your GPA decreased by ${Math.abs(difference).toFixed(2)} points.`;
    } else {
        message = "Your GPA remained the same.";
    }

    result.textContent =
        `${first.name}: ${first.gpa.toFixed(2)} | ${second.name}: ${second.gpa.toFixed(2)}. ${message}`;
    const chart = document.getElementById("comparison-chart");

chart.innerHTML = "";

const chartData = [
    { name: first.name, gpa: first.gpa },
    { name: second.name, gpa: second.gpa }
];

chartData.forEach(item => {
    const row = document.createElement("div");
    row.className = "comparison-bar-item";

    const label = document.createElement("div");
    label.className = "comparison-bar-label";
    label.textContent = `${item.name}: ${item.gpa.toFixed(2)}`;

    const track = document.createElement("div");
    track.className = "comparison-bar-track";

    const fill = document.createElement("div");
    fill.className = "comparison-bar-fill";
    fill.style.width = `${(item.gpa / 5) * 100}%`;

    track.appendChild(fill);
    row.append(label, track);
    chart.appendChild(row);
});
});

// REGISTER SERVICE WORKER

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => {
                console.log("GradePoint is ready for offline use!");
            })
            .catch((error) => {
                console.error("Service Worker registration failed:", error);
            });
    });
}

// GRADEPOINT STUDENT NAME SETUP

window.addEventListener("DOMContentLoaded", () => {
    const welcomeScreen = document.getElementById("welcome-screen");
    const studentNameInput = document.getElementById("student-name");
    const getStartedBtn = document.getElementById("get-started");

    const profileName = document.getElementById("profile-name");
    const profileAvatar = document.getElementById("profile-avatar");

    function updateProfile(name) {
        profileName.textContent = name;
        profileAvatar.textContent = name.charAt(0).toUpperCase();
    }

    const savedName = localStorage.getItem("gradePointStudentName");

    if (savedName) {
        updateProfile(savedName);
        welcomeScreen.style.display = "none";
    }

    getStartedBtn.addEventListener("click", () => {
        const studentName = studentNameInput.value.trim();

        if (studentName === "") {
            alert("Please enter your name first.");
            return;
        }

        localStorage.setItem("gradePointStudentName", studentName);

        updateProfile(studentName);
        welcomeScreen.style.display = "none";
    });
});

// GRADEPOINT SETTINGS

window.addEventListener("DOMContentLoaded", () => {
    const settingsName = document.getElementById("settings-name");
    const updateNameBtn = document.getElementById("update-name");
    const settingsMessage = document.getElementById("settings-message");

    const savedName = localStorage.getItem("gradePointStudentName");

    if (savedName) {
        settingsName.value = savedName;
    }

    updateNameBtn.addEventListener("click", () => {
        const newName = settingsName.value.trim();

        if (newName === "") {
            settingsMessage.textContent = "Please enter your name.";
            return;
        }

        localStorage.setItem("gradePointStudentName", newName);

        document.getElementById("profile-name").textContent = newName;
        document.getElementById("profile-avatar").textContent =
            newName.charAt(0).toUpperCase();

        settingsMessage.textContent = "Your name has been updated successfully!";
    });
});