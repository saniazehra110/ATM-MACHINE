const DEFAULT_BALANCE = 5000;
const PIN = "12345";
const BALANCE_KEY = "balance";
const HISTORY_KEY = "transactions";
const MAX_TRANSACTIONS = 20;

function readBalance() {
    const storedValue = localStorage.getItem(BALANCE_KEY);
    if (storedValue === null) {
        return DEFAULT_BALANCE * 100;
    }

    const storedBalance = Number(storedValue);
    const balanceCents = Math.round(storedBalance * 100);
    if (!Number.isFinite(storedBalance) || storedBalance < 0 ||
        !Number.isSafeInteger(balanceCents)) {
        console.warn("Saved ATM balance is invalid; using the initial balance.");
        return DEFAULT_BALANCE * 100;
    }

    return balanceCents;
}

function readTransactions() {
    const storedTransactions = localStorage.getItem(HISTORY_KEY);
    if (!storedTransactions) {
        return [];
    }

    try {
        const transactions = JSON.parse(storedTransactions);
        if (!Array.isArray(transactions)) {
            console.warn("Saved ATM transaction history is not a list; ignoring it.");
            return [];
        }

        return transactions.filter((transaction) =>
            transaction &&
            typeof transaction.type === "string" &&
            Number.isFinite(transaction.amount) &&
            typeof transaction.date === "string"
        ).slice(0, MAX_TRANSACTIONS);
    } catch (error) {
        console.warn("Saved ATM transaction history could not be read.", error);
        return [];
    }
}

let balanceCents = readBalance();
let transactions = readTransactions();
let activeOperation = "";
let loggedIn = false;

const loginBox = document.getElementById("loginBox");
const loginForm = document.getElementById("loginForm");
const pinInput = document.getElementById("pin");
const atmFeatures = document.getElementById("atmFeatures");
const operationBox = document.getElementById("operationBox");
const transactionForm = document.getElementById("transactionForm");
const amountInput = document.getElementById("amount");
const historyBox = document.getElementById("historyBox");
const transactionList = document.getElementById("transactionList");
const balanceDisplay = document.getElementById("balanceDisplay");
const message = document.getElementById("msg");

function formatMoney(cents) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(cents / 100);
}

function showMessage(text, type) {
    message.textContent = text;
    message.className = "message " + (type || "");
}

function saveBalance() {
    localStorage.setItem(BALANCE_KEY, (balanceCents / 100).toFixed(2));
}

function saveTransactions() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(transactions));
}

function setScreen(screen) {
    loginBox.hidden = screen !== "login";
    atmFeatures.hidden = screen !== "menu";
    operationBox.hidden = screen !== "operation";
    historyBox.hidden = screen !== "history";
}

function showMenu() {
    activeOperation = "";
    transactionForm.reset();
    setScreen("menu");
}

function openOperation(operation) {
    activeOperation = operation;
    transactionForm.reset();
    document.getElementById("operationTitle").textContent =
        operation === "deposit" ? "Deposit cash" :
        operation === "withdraw" ? "Withdraw cash" : "Transfer cash";
    document.getElementById("operationHint").textContent =
        operation === "withdraw"
            ? "Enter the amount to withdraw from your account."
            : operation === "transfer"
                ? "Enter the amount to transfer from your account."
                : "Enter the amount to add to your account.";
    amountInput.setAttribute("aria-label", operation + " amount in dollars");
    setScreen("operation");
    amountInput.focus();
}

function updateHistory() {
    transactionList.replaceChildren();

    if (transactions.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-history";
        emptyItem.textContent = "No transactions yet.";
        transactionList.appendChild(emptyItem);
        return;
    }

    transactions.forEach((transaction) => {
        const item = document.createElement("li");
        const details = document.createElement("span");
        const type = document.createElement("strong");
        const date = document.createElement("small");
        const amount = document.createElement("span");

        type.textContent = transaction.type;
        date.textContent = new Date(transaction.date).toLocaleString();
        details.append(type, date);
        amount.className = transaction.type === "Deposit" ? "credit" : "debit";
        amount.textContent = (transaction.type === "Deposit" ? "+" : "-") +
            formatMoney(transaction.amount);
        item.append(details, amount);
        transactionList.appendChild(item);
    });
}

function recordTransaction(type, cents) {
    transactions.unshift({
        type: type,
        amount: cents / 100,
        date: new Date().toISOString()
    });
    transactions = transactions.slice(0, MAX_TRANSACTIONS);
    saveTransactions();
}

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (pinInput.value !== PIN) {
        showMessage("Incorrect PIN. Please try again.", "error");
        pinInput.select();
        return;
    }

    loggedIn = true;
    pinInput.value = "";
    balanceDisplay.textContent = "Your account is ready";
    setScreen("menu");
    showMessage("Login successful.", "success");
});

atmFeatures.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button || !loggedIn) {
        return;
    }

    const action = button.dataset.action;
    if (action === "balance") {
        balanceDisplay.textContent = "Available balance: " + formatMoney(balanceCents);
        showMessage("Balance checked.", "success");
    } else if (action === "history") {
        updateHistory();
        setScreen("history");
        showMessage("", "");
    } else {
        openOperation(action);
        showMessage("", "");
    }
});

transactionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!loggedIn || !activeOperation) {
        showMessage("Please log in before making a transaction.", "error");
        return;
    }

    const amount = Number(amountInput.value);
    const amountInCents = Math.round(amount * 100);
    if (
        amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !Number.isSafeInteger(amountInCents) ||
        Math.abs(amount * 100 - amountInCents) > 0.000001
    ) {
        showMessage("Enter a valid amount greater than zero with up to 2 decimal places.", "error");
        amountInput.focus();
        return;
    }

    if (activeOperation !== "deposit" && amountInCents > balanceCents) {
        showMessage("Insufficient balance. Your available balance is " +
            formatMoney(balanceCents) + ".", "error");
        amountInput.focus();
        return;
    }

    if (activeOperation === "deposit" &&
        !Number.isSafeInteger(balanceCents + amountInCents)) {
        showMessage("This deposit is larger than the account can safely process.", "error");
        amountInput.focus();
        return;
    }

    if (activeOperation === "deposit") {
        balanceCents += amountInCents;
        recordTransaction("Deposit", amountInCents);
    } else if (activeOperation === "withdraw") {
        balanceCents -= amountInCents;
        recordTransaction("Withdrawal", amountInCents);
    } else {
        balanceCents -= amountInCents;
        recordTransaction("Transfer", amountInCents);
    }

    saveBalance();
    balanceDisplay.textContent = "Available balance: " + formatMoney(balanceCents);
    const confirmation = activeOperation === "deposit"
        ? "Deposit successful."
        : activeOperation === "withdraw"
            ? "Withdrawal successful."
            : "Transfer successful.";
    showMessage(confirmation + " New balance: " + formatMoney(balanceCents), "success");
    showMenu();
});

document.getElementById("cancelButton").addEventListener("click", () => {
    showMenu();
    showMessage("Transaction cancelled.", "");
});

document.getElementById("historyBackButton").addEventListener("click", () => {
    showMenu();
    showMessage("", "");
});

document.getElementById("logoutButton").addEventListener("click", () => {
    loggedIn = false;
    activeOperation = "";
    transactionForm.reset();
    setScreen("login");
    showMessage("You have been logged out.", "success");
    pinInput.focus();
});
