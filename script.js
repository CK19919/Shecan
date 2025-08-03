document.addEventListener("DOMContentLoaded", () => {
  const slider = document.querySelector(".welcome-intern-slider");
  const images = [
    "images/sli1.jpg",
    "images/sli2.webp",
    "images/sli3.jpg",
    "images/sli4.webp"
  ];

  let current = 0;

  function changeBackground() {
    slider.style.backgroundImage = `url("${images[current]}")`;
    current = (current + 1) % images.length;
  }

  changeBackground();
  setInterval(changeBackground, 4000); // 4 seconds

  // Fetch logged-in user
  fetch('/api/user')
    .then(res => res.json())
    .then(data => {
      const welcomeMessage = document.getElementById('welcome-message');
      welcomeMessage.textContent = `${data.username}, welcome to She Can Foundation`;
    })
    .catch(() => {
      document.getElementById('welcome-message').textContent = 'Welcome to She Can Foundation';
    });

  // Fetch donation count
  fetch('/donation-count')
    .then(response => response.json())
    .then(data => {
      document.getElementById('donation-count').textContent = `₹${data.count}`;
    })
    .catch(error => {
      console.error('❌ Error fetching donation count:', error);
      document.getElementById('donation-count').textContent = 'Error';
    });
});

document.addEventListener('DOMContentLoaded', () => {
    fetch('/leaderboard')
        .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(data => {
            const tableBody = document.querySelector('#leaderboard-body'); // ✅ Correct ID here

            if (!tableBody) {
                console.error('Leaderboard body not found in DOM');
                return;
            }

            tableBody.innerHTML = ''; // Clear existing rows

            if (data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="3">No donors found.</td></tr>';
                return;
            }

            data.forEach((donor, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${donor.user_email}</td>
                    <td>₹${donor.total_donation}</td>
                `;
                tableBody.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error fetching leaderboard:', error);
            const tableBody = document.querySelector('#leaderboard-body');
            if (tableBody) {
                tableBody.innerHTML = '<tr><td colspan="3">Something went wrong.</td></tr>';
            }
        });
});
