export default function EnquiryForm() {
  return (
    <>
<form id="enquiry" className="reveal" noValidate data-form="enquiry">
  <label>Your name<input name="name" autoComplete="name" maxLength={80} required /></label>
  <div className="pair">
    <label>Phone or WhatsApp<input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="98765 43210" /></label>
    <label>Email<input name="email" type="email" autoComplete="email" maxLength={120} placeholder="you@business.com" /></label>
  </div>
  <p className="hint">Give a phone number or an email, so we can reply.</p>
  <label>What do you need?
    <select name="need">
      <option>A website or digital marketing</option>
      <option>A booking or appointment system</option>
      <option>Software for my business</option>
      <option>AI or workflow automation</option>
      <option>A customer retention system</option>
      <option>A new product or app</option>
      <option>Not sure yet</option>
    </select>
  </label>
  <label>Your problem or idea<textarea name="message" maxLength={1200} required placeholder="For example: we run a turf and lose bookings on WhatsApp. We want customers to book and pay online."></textarea></label>
  <label>Your budget <span className="opt">(optional)</span>
    <select name="budget">
      <option value="">Not decided yet</option>
      <option>Under ₹25,000</option>
      <option>₹25,000 – ₹75,000</option>
      <option>₹75,000 – ₹2,00,000</option>
      <option>Above ₹2,00,000</option>
    </select>
  </label>
  <p className="hint">Tell us your problem and your budget. We plan the solution to fit it.</p>
  <label className="check"><input type="checkbox" name="privacy" required /> <span>I have read the <a href="/privacy">privacy policy</a> and <a href="/terms">terms</a>, including that a free preview may not be used or shared until I hire and pay Viyaan, and I agree that Viyaan may save these details to reply to me and keep a record of our conversation.</span></label>
  <p className="sr" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></p>
  <label className="check"><input type="checkbox" name="updates" /> <span>Send me occasional tips and offers. I can stop them at any time. (Optional)</span></label>
  <div className="send">
    <button className="btn" type="submit" value="whatsapp"><span>Send on WhatsApp</span><i aria-hidden="true">→</i></button>
    <button className="linkbtn" type="submit" value="email">or send by email</button>
    <a className="linkbtn" href="tel:+917339129828">or call us</a>
  </div>
  <p className="note" role="status" data-note=""></p>
</form>

    </>
  );
}
