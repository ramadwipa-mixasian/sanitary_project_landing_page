const siteFooter = document.querySelector('[data-site-footer]');

siteFooter.innerHTML = `
  <div class="wrap footer-columns">
    <div class="footer-brand">
      <a class="brand" href="index.html" aria-label="H&amp;C Home"><img src="assets/brand/hc-logo-hd.png" alt=""></a>
      <p>Explore our catalogue of linen and textile products for hotels, restaurants, and businesses.</p>
      <div class="footer-socials">
        <a class="icon-button footer-social-icon" href="mailto:sales@hnctowel.co.id" aria-label="Email H&amp;C Towel">
          <img src="assets/brand/social-email.svg" width="20" height="20" alt="">
        </a>
        <span class="footer-social-icon footer-whatsapp">
          <img src="assets/brand/whatsapp.svg" width="22" height="22" alt="WhatsApp">
        </span>
        <span class="footer-social-icon">
          <img src="assets/brand/social-facebook.svg" width="20" height="20" alt="Facebook">
        </span>
      </div>
    </div>
    <div>
      <h2>Products</h2>
      <ul>
        <li><a href="products.html">All Products</a></li>
        <li><a href="products.html?category=F%26B%20%2F%20Table%20Linen#all-products">F&amp;B / Table Linen</a></li>
        <li><a href="products.html?category=Other%20Accessories#all-products">Other Accessories</a></li>
        <li><a href="products.html?category=Room%20Linen#all-products">Room Linen</a></li>
        <li><a href="products.html?category=Towel%20Linen#all-products">Towel Linen</a></li>
        <li><a href="index.html#all-categories">All Categories</a></li>
        <li><a href="rooms.html">Rooms</a></li>
      </ul>
    </div>
    <div>
      <h2>About</h2>
      <ul>
        <li><a href="index.html">Home</a></li>
        <li><a href="about.html">About Us</a></li>
        <li><a href="clients.html">Clients</a></li>
        <li><a href="about.html#materials">Our Materials</a></li>
        <li><a href="inspiration.html">Inspiration</a></li>
      </ul>
    </div>
    <div class="footer-care">
      <h2>Customer Care</h2>
      <ul>
        <li><a href="contact.html">Contact Us</a></li>
      </ul>
      <div class="footer-offices">
        <address>
          <strong>Head Office — Denpasar</strong>
          <span>Jl. Buana Raya 20A, Denpasar, Bali, Indonesia</span>
          <a href="tel:+62361412505">+62 361 412505</a>
          <a href="mailto:sales@hnctowel.co.id">sales@hnctowel.co.id</a>
        </address>
        <address>
          <strong>Jakarta Office</strong>
          <span>Jl. Raya Pasar Minggu KM 18 No. 72, Jakarta, Indonesia</span>
          <a href="tel:+62217942179">+62 21 7942179</a>
          <a href="mailto:g2mandiri@yahoo.co.id">g2mandiri@yahoo.co.id</a>
        </address>
      </div>
    </div>
  </div>
  <div class="footer-bottom"><div class="wrap"><span>© H&amp;C. All rights reserved.</span><span>Weaving quality into textiles.</span></div></div>
`;
