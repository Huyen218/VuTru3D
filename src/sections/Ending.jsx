export default function Ending() {
  return (
    <section id="ending" className="section ending-section">
      <div className="ending-nebula" aria-hidden="true" />
      <div className="ending-content">
        <h2 data-reveal>Vũ trụ là của bạn.</h2>

        <p className="ending-lead" data-reveal data-reveal-delay="0.12">
          Hành trình có thể khép lại, nhưng sự tò mò thì không.
        </p>

        <div className="ending-actions" data-reveal data-reveal-delay="0.24">
          <a href="#home" className="primary-button ending-primary">
            Bay lại từ đầu
          </a>
          <a href="#explorer" className="ending-secondary">
            Xem lại các hành tinh
          </a>
        </div>

        <footer data-reveal data-reveal-delay="0.36">
          Cảm ơn bạn đã bay cùng. © 2026 Cosmos 3D
        </footer>
      </div>
    </section>
  );
}
