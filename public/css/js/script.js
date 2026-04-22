// Bootstrap custom validation
window.addEventListener("load", function () {

  'use strict';

  const forms = document.querySelectorAll('.needs-validation');

  Array.from(forms).forEach(function (form) {

    form.addEventListener('submit', function (event) {

      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }

      form.classList.add('was-validated');

    }, false);

  });

});


// document.addEventListener("DOMContentLoaded", function () {
//   console.log("JS Loaded");

//   const form = document.querySelector(".needs-validation");

//   console.log("Form Found:", form);

//   if (form) {
//     form.addEventListener("submit", function (event) {
//       console.log("Submit Triggered");

//       if (!form.checkValidity()) {
//         console.log("Form Invalid - Preventing");
//         event.preventDefault();
//         event.stopPropagation();
//       }

//       form.classList.add("was-validated");
//     });
//   }
// });
