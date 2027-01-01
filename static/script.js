const form = document.getElementById("predict-form");
const input = document.getElementById("hours");
const button = document.getElementById("predict-button");
const errorBox = document.getElementById("error");
const resultBox = document.getElementById("result");
const marksText = document.getElementById("marks");

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading
  errorBox.textContent = "";
  resultBox.hidden = true;

  // Check the input before sending it
  const value = input.value.trim();
  const hours = Number(value);

  if (value === "" || Number.isNaN(hours) || hours < 0 || hours > 10) {
    errorBox.textContent = "Please enter a number from 0 to 10.";
    return;
  }

  button.disabled = true;
  button.textContent = "Predicting...";

  try {
    const response = await fetch("predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hours: hours })
    });
    const data = await response.json();

    if (!response.ok) {
      errorBox.textContent = data.error || "Something went wrong.";
      return;
    }

    marksText.textContent = data.predicted_marks + " / 100";
    resultBox.hidden = false;
  } catch (error) {
    errorBox.textContent = "Cannot reach the server. Please try again.";
  } finally {
    button.disabled = false;
    button.textContent = "Predict Marks";
  }
});
