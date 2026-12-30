document.addEventListener('DOMContentLoaded', () => {

  // --- 1. Logica pentru Playerul Audio Multitrack (Trupă Rock) ---
  const audioPlayer = document.getElementById('audioPlayer');
  const playButtons = document.querySelectorAll('.play-track-btn');
  const statusText = document.getElementById('status');
  
  let currentPlayingBtn = null;

  if (audioPlayer && playButtons.length > 0) {
    playButtons.forEach(button => {
      button.addEventListener('click', () => {
        const audioSrc = button.getAttribute('data-src');

        // Dacă apăsăm pe aceeași piesă care rulează deja, punem pauză
        if (currentPlayingBtn === button && !audioPlayer.paused) {
          audioPlayer.pause();
          button.textContent = "Ascultă";
          button.classList.remove('btn-outline');
          button.classList.add('btn-primary');
          statusText.textContent = "Pauză";
          statusText.style.color = "#aaa";
          return;
        }

        // Resetăm toate butoanele la starea "Ascultă"
        playButtons.forEach(btn => {
          btn.textContent = "Ascultă";
          btn.classList.remove('btn-outline');
          btn.classList.add('btn-primary');
        });

        // Setăm noua sursă din folder și pornim redarea
        if (audioPlayer.getAttribute('src') !== audioSrc) audioPlayer.src = audioSrc;
        audioPlayer.play().then(() => {
          currentPlayingBtn = button;
          button.textContent = "Pauză";
          button.classList.remove('btn-primary');
          button.classList.add('btn-outline');
          statusText.textContent = "Se redă acum";
          statusText.style.color = "#e60000";
        }).catch(error => {
          console.error("Eroare la redarea audio:", error);
          statusText.textContent = "Piesa nu a putut fi încărcată. Încearcă din nou.";
          statusText.style.color = "#ff4444";
        });
      });
    });

    // Când piesa se termină natural
    audioPlayer.addEventListener('ended', () => {
      if (currentPlayingBtn) {
        currentPlayingBtn.textContent = "Ascultă";
        currentPlayingBtn.classList.remove('btn-outline');
        currentPlayingBtn.classList.add('btn-primary');
        currentPlayingBtn = null;
      }
      statusText.textContent = "Piesa s-a terminat";
      statusText.style.color = "#aaa";
    });
  }

  // --- 2. Logica pentru Fereastra Pop-up 1 (Profesor Online) ---
  const modal = document.getElementById('infoModal');
  const openBtn = document.getElementById('openModalBtn');
  const closeBtn = document.getElementById('closeModalBtn');

  if (modal && openBtn && closeBtn) {
    openBtn.addEventListener('click', () => {
      modal.style.display = 'flex';
    });

    closeBtn.addEventListener('click', () => {
      modal.style.display = 'none';
    });
  }

  // --- 3. Logica pentru Fereastra Pop-up 2 (Romania Simulator) ---
  const gameModal = document.getElementById('gameModal');
  const openGameBtn = document.getElementById('openGameModalBtn');
  const closeGameBtn = document.getElementById('closeGameModalBtn');

  if (gameModal && openGameBtn && closeGameBtn) {
    openGameBtn.addEventListener('click', () => {
      gameModal.style.display = 'flex';
      setTimeout(updateSlidePosition, 50);
    });

    closeGameBtn.addEventListener('click', () => {
      gameModal.style.display = 'none';
    });
  }

  // --- 4. Logica pentru Fereastra Pop-up PDF (CV & Experiență) ---
  const pdfModal = document.getElementById('pdfModal');
  const closePdfModalBtn = document.getElementById('closePdfModalBtn');
  const pdfViewer = document.getElementById('pdfViewer');
  const openPdfButtons = document.querySelectorAll('.open-pdf-btn');

  if (pdfModal && pdfViewer && openPdfButtons.length > 0) {
    openPdfButtons.forEach(button => {
      button.addEventListener('click', (event) => {
        // Pe telefon, PDF-ul se deschide direct în browser
        if (window.innerWidth <= 768 || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        const pdfPath = button.getAttribute('href');
        pdfViewer.src = pdfPath;
        document.getElementById('pdfOpenLink').href = pdfPath;
        pdfModal.style.display = 'flex';
      });
    });

    if (closePdfModalBtn) {
      closePdfModalBtn.addEventListener('click', () => {
        pdfModal.style.display = 'none';
        pdfViewer.src = "";
      });
    }
  }

  // --- 5. Închidere generală la click în afara oricărui modal ---
  window.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.style.display = 'none';
    }
    if (event.target === gameModal) {
      gameModal.style.display = 'none';
    }
    if (event.target === pdfModal) {
      pdfModal.style.display = 'none';
      if (pdfViewer) pdfViewer.src = "";
    }
  });

  // Închidere cu tasta Escape
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    [modal, gameModal, pdfModal].forEach(m => { if (m) m.style.display = 'none'; });
    if (pdfViewer) pdfViewer.src = "";
  });

  // --- 6. Logica pentru Caruselul din Pop-up-ul Romania Simulator ---
  const track = document.getElementById('galleryTrack');
  const slides = track ? Array.from(track.children) : [];
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('prevBtn');
  let currentIndex = 0;

  function updateSlidePosition() {
    if (track && slides.length > 0) {
      const slideWidth = slides[0].getBoundingClientRect().width;
      track.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
    }
  }

  if (nextBtn && prevBtn && track) {
    nextBtn.addEventListener('click', () => {
      currentIndex++;
      if (currentIndex >= slides.length) {
        currentIndex = 0;
      }
      updateSlidePosition();
    });

    prevBtn.addEventListener('click', () => {
      currentIndex--;
      if (currentIndex < 0) {
        currentIndex = slides.length - 1;
      }
      updateSlidePosition();
    });
  }

  // --- 9. Formularul de contact (trimis prin Netlify Forms) ---
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const formStatus = document.getElementById('formStatus');
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    const showStatus = (text, type) => {
      formStatus.textContent = text;
      formStatus.className = 'form-status ' + (type || '');
    };

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      submitBtn.disabled = true;
      showStatus('Se trimite...', '');

      try {
        const response = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(new FormData(contactForm)).toString()
        });

        if (response.ok) {
          contactForm.reset();
          showStatus('Mulțumesc! Mesajul a fost trimis, îți răspund cât de curând.', 'success');
        } else {
          showStatus('Mesajul nu a putut fi trimis. Încearcă din nou sau scrie-mi direct pe email.', 'error');
        }
      } catch (error) {
        showStatus('Nu am putut trimite mesajul. Verifică conexiunea la internet și încearcă din nou.', 'error');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  // Recalculăm pozițiile la redimensionarea ferestrei browser-ului
  window.addEventListener('resize', () => {
    updateSlidePosition();
  });

});
