// Test Logic for ForexRisk Pro Calculator

function testCalculator(balance, riskPct, sl, pipValue) {
    console.log(`Testing: Balance $${balance}, Risk ${riskPct}%, SL ${sl} pips, PipValue $${pipValue}`);

    const riskMoney = balance * (riskPct / 100);
    const lots = riskMoney / (sl * pipValue);

    console.log(`Expected Risk Amount: $${(balance * riskPct / 100).toFixed(2)}`);
    console.log(`Calculated Risk Amount: $${riskMoney.toFixed(2)}`);

    console.log(`Calculated Lots: ${lots.toFixed(2)}`);

    return { riskMoney, lots };
}

console.log("--- TEST CASE 1: Standard (10k, 1%, 10sl) ---");
const t1 = testCalculator(10000, 1, 10, 10);
if (t1.lots === 1.0) console.log("✅ PASS: Correct Lot Size (1.00)");
else console.log("❌ FAIL");

console.log("\n--- TEST CASE 2: High Risk (5k, 2%, 20sl) ---");
// Risk = 100. SL*Pip = 20*10 = 200. Lots = 100/200 = 0.5
const t2 = testCalculator(5000, 2, 20, 10);
if (t2.lots === 0.5) console.log("✅ PASS: Correct Lot Size (0.50)");
else console.log("❌ FAIL");

console.log("\n--- TEST CASE 3: Micro Account (1000, 1%, 50sl) ---");
// Risk = 10. SL*Pip = 50*10 = 500. Lots = 10/500 = 0.02
const t3 = testCalculator(1000, 1, 50, 10);
if (Math.abs(t3.lots - 0.02) < 0.001) console.log("✅ PASS: Correct Lot Size (0.02)");
else console.log("❌ FAIL: " + t3.lots);
