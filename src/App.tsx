import { useEffect, useState } from "react";

type Rates = {
  [key: string]: number;
};

type ApiResponse = {
  date: string;
  usd: Rates;
};

function App() {
  const [amount, setAmount] = useState<string>("");
  const [rates, setRates] = useState<Rates | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("");
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [conversionDate, setConversionDate] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchRates = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(
          "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json"
        );
        if (!response.ok) {
          throw new Error("Failed to fetch currency rates");
        }
        const data: ApiResponse = await response.json();
        setRates(data.usd);
        setConversionDate(data.date);
      } catch (err) {
        setError("Unable to load currency rates. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
  }, []);

  const handleConvert = () => {
    if (!rates || !selectedCurrency) return;
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount < 0) {
      setError("Please enter a valid non-negative amount.");
      setConvertedAmount(null);
      return;
    }
    setError("");
    const rate = rates[selectedCurrency.toLowerCase()];
    const result = numericAmount * rate;
    setConvertedAmount(result);
  };

  const currencyOptions = rates ? Object.keys(rates).sort() : [];

  const isConvertDisabled =
    !amount || !selectedCurrency || !rates || loading;

  return (
    <div className="app-root">
      <div className="card">
        <h1 className="title">USD Currency Converter</h1>
        <p className="subtitle">
          Convert an amount from USD to any available currency using live rates.
        </p>

        <div className="form">
          <div className="form-group">
            <label htmlFor="amount" className="label">
              Amount in USD
            </label>
            <input
              id="amount"
              type="number"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input"
              placeholder="Enter amount in USD"
            />
          </div>

          <div className="form-group">
            <label htmlFor="currency" className="label">
              Target Currency
            </label>
            <select
              id="currency"
              className="select"
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              disabled={!rates || loading}
            >
              <option value="">Select currency</option>
              {currencyOptions.map((code) => (
                <option key={code} value={code.toUpperCase()}>
                  {code.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleConvert}
            className={`button ${isConvertDisabled ? "button-disabled" : ""}`}
            disabled={isConvertDisabled}
          >
            {loading ? "Loading rates..." : "Convert"}
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {convertedAmount !== null && !error && (
          <div className="result">
            <h2 className="result-title">Converted Amount</h2>
            <p className="result-value">
              {amount} USD ={" "}
              <span className="result-highlight">
                {convertedAmount.toFixed(2)} {selectedCurrency}
              </span>
            </p>
          </div>
        )}

        {conversionDate && (
          <p className="date-text">
            Conversion rates as of: <span>{conversionDate}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
