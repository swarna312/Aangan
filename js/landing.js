/**
 * AANGAN - Landing Page Interactivity & Lightbox
 * "A Better Place to Call Home."
 */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Navigation scroll state
    const header = document.querySelector(".site-header");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    });

    // 2. Mobile Menu Toggle
    const mobileBtn = document.querySelector(".mobile-toggle");
    const navMenu = document.querySelector(".nav-menu");
    if (mobileBtn && navMenu) {
        mobileBtn.addEventListener("click", () => {
            navMenu.classList.toggle("open");
        });
        navMenu.querySelectorAll(".nav-link").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
            });
        });
    }

    // 3. Gallery Lightbox Functionality
    const galleryItems = document.querySelectorAll(".gallery-item");
    const lightboxModal = document.getElementById("galleryLightbox");
    const lightboxImg = document.getElementById("lightboxImage");
    const lightboxTitle = document.getElementById("lightboxTitle");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxClose = document.querySelector(".lightbox-close");

    if (galleryItems.length > 0 && lightboxModal) {
        galleryItems.forEach(item => {
            item.addEventListener("click", () => {
                const img = item.querySelector("img");
                const title = item.getAttribute("data-title") || item.querySelector(".gallery-item-title")?.textContent || "AANGAN Gallery";
                const caption = item.getAttribute("data-caption") || item.querySelector(".gallery-item-cat")?.textContent || "";
                
                lightboxImg.src = img.src;
                lightboxTitle.textContent = title;
                lightboxCaption.textContent = caption;
                lightboxModal.classList.add("active");
            });
        });

        const closeLightbox = () => lightboxModal.classList.remove("active");
        if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
        lightboxModal.addEventListener("click", (e) => {
            if (e.target === lightboxModal) closeLightbox();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && lightboxModal.classList.contains("active")) closeLightbox();
        });
    }

    // 4. Contact Form Handler (Simulated with elegant feedback)
    const contactForm = document.getElementById("landingContactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector("button[type='submit']");
            const originalText = btn.textContent;
            btn.textContent = "Sending Inquiry...";
            btn.disabled = true;

            setTimeout(() => {
                btn.textContent = "Message Sent Successfully!";
                btn.style.backgroundColor = "var(--status-green)";
                alert("Thank you for reaching out to AANGAN! Our hostel administration office will contact you shortly.");
                contactForm.reset();
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.backgroundColor = "";
                    btn.disabled = false;
                }, 3000);
            }, 800);
        });
    }
});
