(() => {
  'use strict'

  // Fetch all the forms we want to apply custom Bootstrap validation styles to
  const forms = document.querySelectorAll('.needs-validation')

  // Loop over them and prevent submission
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault()
        event.stopPropagation()
      }

      form.classList.add('was-validated')
    }, false)
  })
})()

document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
        const alerts = document.querySelectorAll(".flash-msg");

        alerts.forEach((alert) => {
            const bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
            bsAlert.close();
        });
    }, 3000);
});

const cards = document.querySelectorAll(".category-card");
const categoryInput = document.querySelector("#categoryInput");

if (cards.length && categoryInput) {

    // Highlight saved category when page loads
    cards.forEach((card) => {
        if (card.dataset.category === categoryInput.value) {
            card.classList.add("active");
        }
    });

    // Change category on click
    cards.forEach((card) => {
        card.addEventListener("click", () => {

            cards.forEach((c) => c.classList.remove("active"));

            card.classList.add("active");

            categoryInput.value = card.dataset.category;
        });
    });

}