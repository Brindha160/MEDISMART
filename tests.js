/**
 * Automated Test Suite for Smart Hospital App
 * Execute by typing `runTests()` in the browser console.
 */

window.runTests = async function () {
    console.clear();
    console.log("%c🧪 Starting Automated Test Suite...", "font-weight: bold; font-size: 1.2em; color: #38bdf8;");

    let passed = 0;
    let failed = 0;

    const assert = (desc, condition) => {
        if (condition) {
            console.log(`%c✅ [PASS] ${desc}`, "color: #22c55e");
            passed++;
        } else {
            console.error(`%c❌ [FAIL] ${desc}`, "font-weight: bold");
            failed++;
        }
    };

    // --- TEST GROUP 1: Authentication ---
    console.group("1. Authentication Tests");

    // T1: Patient Login
    app.logout(); // Reset
    app.login('patient');
    assert("User role should be 'patient'", app.currentUser.role === 'patient');
    assert("Patient Dashboard should be visible", document.querySelector('.card-grid') !== null);

    // T2: Doctor Login
    app.logout();
    app.login('doctor');
    assert("User role should be 'doctor'", app.currentUser.role === 'doctor');
    assert("Waiting Room should be visible", document.body.innerText.includes("Waiting Room"));

    console.groupEnd();

    // --- TEST GROUP 2: RAG System ---
    console.group("2. RAG AI Tests");

    // Setup - Go back to patient view for chat
    app.logout();
    app.login('patient');

    // T4: Policy Retrieval
    const q1 = "What are the visiting hours?";
    const r1 = await window.ragSystem.query(q1);
    assert(`Query '${q1}' should return visiting hours`, r1.answer.includes("10:00 AM") && r1.answer.includes("8:00 PM"));
    assert("Response should have context", r1.context !== null);

    // T5: Symptom Check
    const q2 = "flu symptoms";
    const r2 = await window.ragSystem.query(q2);
    assert(`Query '${q2}' should return flu info`, r2.answer.toLowerCase().includes("fever"));

    // T6: Unknown Query
    const q3 = "What is the price of Bitcoin?";
    const r3 = await window.ragSystem.query(q3);
    assert("Unknown query should handle gracefully", r3.answer.includes("couldn't find specific information"));
    assert("Context should be null for unknown query", r3.context === null);

    console.groupEnd();

    // --- SUMMARY ---
    console.log(`\n%c🏁 Test Run Complete: ${passed} Passed, ${failed} Failed`,
        failed === 0 ? "color: #22c55e; font-size: 1.1em; font-weight: bold;" : "color: #ef4444; font-size: 1.1em; font-weight: bold;");

    // Restore state
    app.logout();
};

// Auto-announce
console.log("%c💡 Test Suite Loaded. Type runTests() to execute.", "background: #222; color: #bada55; padding: 4px; border-radius: 4px;");
