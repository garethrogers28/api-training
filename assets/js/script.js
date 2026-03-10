// API key used to authenticate requests to the CI JSHint API
const API_KEY = "4lvaKJYqFNwLu-XA-TucbtHRiSk";

// Base URL of the API endpoint that will receive requests
const API_URL = "https://ci-jshint.herokuapp.com/api";

// Create a Bootstrap modal instance that will be used to display results
// The modal element must exist in the HTML with id="resultsModal"
const resultsModal = new bootstrap.Modal(
  document.getElementById("resultsModal"),
);

// Add a click event listener to the "status" button
// When clicked it calls the getStatus() function
document
  .getElementById("status")
  .addEventListener("click", (e) => getStatus(e));

// Add a click event listener to the "submit" button
// When clicked it calls the postForm() function
document.getElementById("submit").addEventListener("click", (e) => postForm(e));

// This function processes form options before sending them to the API
function processOptions(form) {
  // Array to temporarily store selected option values
  let optArray = [];

  // Loop through every key/value pair in the FormData object
  // form.entries() returns each field name and its value
  for (let e of form.entries()) {
    // If the field name is "options"
    // (multiple checkboxes share this same name)
    if (e[0] === "options") {
      // Add the option value into the array
      optArray.push(e[1]);
    }
  }

  // Remove all existing "options" fields from the FormData object
  form.delete("options");

  // Re-add a single "options" field containing all selected options
  // joined together into a comma-separated string
  form.append("options", optArray.join());

  // Return the modified FormData object
  return form;
}

// Sends the form data to the API for analysis
async function postForm(e) {
  // Create FormData from the form with id "checksform"
  // Then process checkbox options into a single string
  const form = processOptions(
    new FormData(document.getElementById("checksform")),
  );

  // Send a POST request to the API
  const response = await fetch(API_URL, {
    // HTTP method POST is used to submit code for checking
    method: "POST",

    // Authorization header containing the API key
    headers: {
      Authorization: API_KEY,
    },

    // The form data is sent as the request body
    body: form,
  });

  // Convert the API response into JSON format
  const data = await response.json();

  // If the request was successful (status 200–299)
  if (response.ok) {
    // Display the linting errors returned by JSHint
    displayErrors(data);
  } else {
    // If the API returned an error, display exception details
    displayException(data);

    // Throw a JavaScript error for debugging
    throw new Error(data.error);
  }
}

// Retrieves the API key status from the server
async function getStatus(e) {
  // Construct the request URL including the API key as a query parameter
  const queryString = `${API_URL}?api_key=${API_KEY}`;

  // Send a GET request to check API key validity
  const response = await fetch(queryString);

  // Convert the response to JSON
  const data = await response.json();

  // If the request was successful
  if (response.ok) {
    // Display the API key status information
    displayStatus(data);
  } else {
    // If there was an API error, display the exception
    displayException(data);

    // Throw an error for debugging
    throw new Error(data.error);
  }
}

// Displays API exceptions (errors returned by the API)
function displayException(data) {
  // Title shown in the modal
  let heading = "An Exception Occurred";

  // Build HTML content describing the error returned by the API
  results = `<div>The API returned status code ${data.status_code}</div>`;
  results += `<div>Error number: <strong>${data.error_no}</strong></div>`;
  results += `<div>Error text: <strong>${data.error}</strong></div>`;

  // Set the modal title
  document.getElementById("resultsModalTitle").innerText = heading;

  // Insert the generated HTML into the modal body
  document.getElementById("results-content").innerHTML = results;

  // Display the modal window
  resultsModal.show();
}

// Displays the results returned from JSHint analysis
function displayErrors(data) {
  // String used to build the HTML output
  let results = "";

  // Heading showing the file name that was checked
  let heading = `JSHint Results for ${data.file}`;

  // If no errors were found
  if (data.total_errors === 0) {
    // Display success message
    results = `<div class="no_errors">No errors reported!</div>`;
  } else {
    // Display the total number of errors
    results = `<div>Total Errors: <span class="error_count">${data.total_errors}</span></div>`;

    // Loop through each error returned by the API
    for (let error of data.error_list) {
      // Show the line and column where the error occurs
      results += `<div>At line <span class="line">${error.line}</span>, `;
      results += `column <span class="column">${error.col}:</span></div>`;

      // Show the actual error message from JSHint
      results += `<div class="error">${error.error}</div>`;
    }
  }

  // Update modal title
  document.getElementById("resultsModalTitle").innerText = heading;

  // Insert generated HTML into the modal body
  document.getElementById("results-content").innerHTML = results;

  // Display the modal window
  resultsModal.show();
}

// Displays API key validity information
function displayStatus(data) {
  // Modal title
  let heading = "API Key Status";

  // Inform the user when their API key expires
  let results = `<div>Your key is valid until</div>`;
  results += `<div class="key-status">${data.expiry}</div>`;

  // Set modal title
  document.getElementById("resultsModalTitle").innerText = heading;

  // Insert results into modal body
  document.getElementById("results-content").innerHTML = results;

  // Show the modal
  resultsModal.show();
}
