const apiUrl = "https://api.exchangerate-api.com/v4/latest/USD";

const fromCurrency = document.getElementById("from-currency");
const toCurrency = document.getElementById("to-currency");
const amount = document.getElementById("amount");
const result = document.getElementById("result");
const ratesTable = document.getElementById("rates-table").querySelector("tbody");
const convertBtn = document.getElementById("convert-btn");
const swapBtn = document.querySelector('.swap-icon');
const buttonLoader = document.querySelector('.button-loader');

async function fetchRates() {
  try {
    const res = await fetch(apiUrl);
    const data = await res.json();

    const currencies = ["USD", "EUR", "XAF", "GBP", "JPY", "CNY", "CAD", "AUD", "CHF", "INR"];
    fromCurrency.innerHTML = "";
    toCurrency.innerHTML = "";

    currencies.forEach(curr => {
      const option1 = document.createElement("option");
      const option2 = document.createElement("option");
      option1.value = option2.value = curr;
      option1.textContent = option2.textContent = curr;
      fromCurrency.appendChild(option1);
      toCurrency.appendChild(option2);
    });

    fromCurrency.value = "XAF";
    toCurrency.value = "USD";

    ratesTable.innerHTML = "";
    currencies.forEach(curr => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${curr}</td>
        <td>${getSymbol(curr)}</td>
        <td>${data.rates[curr] ? data.rates[curr].toFixed(3) : "—"}</td>
      `;
      ratesTable.appendChild(row);
    });

    convertBtn.addEventListener("click", convertCurrency);
    swapBtn.addEventListener("click", swapCurrencies);
    amount.addEventListener("keypress", (e) => {
      if (e.key === 'Enter') convertCurrency();
    });

  } catch (error) {
    result.innerHTML = `<div class="error">Erreur lors du chargement des taux...</div>`;
  }
}

function convertCurrency() {
  const amountValue = parseFloat(amount.value);
  if (isNaN(amountValue) || amountValue <= 0) {
    result.innerHTML = `<div class="error">Veuillez entrer un montant valide</div>`;
    return;
  }

  // Show loading
  convertBtn.querySelector('span').style.opacity = '0';
  buttonLoader.style.display = 'block';
  convertBtn.disabled = true;

  setTimeout(() => {
    fetch(apiUrl)
      .then(res => res.json())
      .then(data => {
        const fromRate = data.rates[fromCurrency.value];
        const toRate = data.rates[toCurrency.value];
        const converted = (amountValue / fromRate) * toRate;
        
        result.innerHTML = `
          <div class="fade-in">
            ${amountValue} ${fromCurrency.value} = 
            <span style="color: var(--success); font-size: 1.4em;">${converted.toFixed(2)}</span> 
            ${toCurrency.value}
          </div>
        `;
      })
      .catch(error => {
        result.innerHTML = `<div class="error">Erreur lors de la conversion</div>`;
      })
      .finally(() => {
        // Hide loading
        convertBtn.querySelector('span').style.opacity = '1';
        buttonLoader.style.display = 'none';
        convertBtn.disabled = false;
      });
  }, 500);
}

function swapCurrencies() {
  const temp = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = temp;
  if (amount.value) convertCurrency();
}

function getSymbol(curr) {
  const symbols = {
    USD: "$", EUR: "€", XAF: "FCFA", GBP: "£", JPY: "¥",
    CNY: "¥", CAD: "$", AUD: "$", CHF: "Fr", INR: "₹"
  };
  return symbols[curr] || "";
}

// Initial load
fetchRates();