import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import "./mailList.css";

const MailList = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    setSubscribed(true);
    setEmail("");
    showToast(`Subscribed ${trimmed} to Sefar seasonal deals!`, "success");
  };

  return (
    <section className="mail">
      <div className="mailInner">
        <h2 className="mailTitle">Get Ethiopian Travel &amp; Stay Deals</h2>
        <p className="mailDesc">
          Sign up for Timket, Meskel, and seasonal retreat discounts across Addis
          Ababa, Bahir Dar, Hawassa, and Lalibela.
        </p>
        {subscribed ? (
          <div className="mailConfirmed">
            Subscribed! Watch your inbox for curated Sefar offers.
          </div>
        ) : (
          <form className="mailInputContainer" onSubmit={handleSubscribe}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
            />
            <button type="submit">Subscribe</button>
          </form>
        )}
      </div>
    </section>
  );
};

export default MailList;
