
var swiper = new Swiper(".mySwiper", {
  effect: "coverflow",
  grabCursor: true,
  centeredSlides: true,
  slidesPerView: 4,
  loop: true,
  

  coverflowEffect: {
    rotate: 50,
    stretch: 0,
    depth: 120,
    modifier: 1,
    slideShadows: true,
  },

  autoplay: {
    delay: 2000,
    disableOnInteraction: false,
  }
});
