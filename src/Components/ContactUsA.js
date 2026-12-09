import React from 'react';
import styles from './ContactUsA.module.css';
import { FaMapMarkerAlt, FaEnvelope, FaPhoneAlt, FaClock, FaDirections, FaWhatsapp } from 'react-icons/fa';
import { Helmet } from 'react-helmet';

export default function ContactUs() {
  return (
    <>
      <Helmet>
        <title>Contact Us | New Liyanage Hardware</title>
        <meta name="description" content="Reach out to New Liyanage Hardware for inquiries, quotes, or support." />
        <link rel="canonical" href="https://newliyanagehardware.lk/contact-us" />
      </Helmet>

      <div className={styles.contactPage}>
        <section className={styles.heroSection}>
          <div className={styles.heroInner}>
            <span className={styles.heroBadge}>We’re Here to Help</span>
            <h1 className={styles.pageTitle}>Contact Us</h1>
            <p className={styles.heroSubtitle}>
              Have a question about tools, building materials, bulk pricing, or delivery?
              Reach out to our team at Galwana Junction, Angoda.
            </p>
          </div>
        </section>

        <main className={styles.contactContainer}>
          <section className={styles.contactInfo} aria-label="Contact options">
            <div className={styles.infoCard}>
              <div className={styles.iconWrap}>
                <FaMapMarkerAlt className={styles.infoIcon} />
              </div>
              <h2 className={styles.cardTitle}>Visit Us</h2>
              <p className={styles.cardText}>
                New Liyanage Hardware Ltd
                <br />
                Galwana Junction, Angoda.
              </p>
              <a
                href="https://maps.google.com/?q=New+Liyanage+Hardware+Angoda"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cardLink}
              >
                <FaDirections /> Get Directions
              </a>
            </div>

            <div className={styles.infoCard}>
              <div className={styles.iconWrap}>
                <FaEnvelope className={styles.infoIcon} />
              </div>
              <h2 className={styles.cardTitle}>Email Us</h2>
              <p className={styles.cardText}>
                For quotations, bulk inquiries, and customer support:
              </p>
              <a href="mailto:newliyanage@gmail.com" className={styles.cardLink}>
                newliyanage@gmail.com
              </a>
            </div>

            <div className={styles.infoCard}>
              <div className={styles.iconWrap}>
                <FaPhoneAlt className={styles.infoIcon} />
              </div>
              <h2 className={styles.cardTitle}>Call Us</h2>
              <div className={styles.phoneList}>
                <a href="tel:072211324" className={styles.phoneLink}>072 211 324</a>
                <span className={styles.phoneSep}>/</span>
                <a href="tel:0754232212" className={styles.phoneLink}>075 423 2212</a>
              </div>
              <p className={styles.hoursText}>
                <FaClock /> Mon – Fri, 8:00 AM – 5:00 PM
              </p>
            </div>
          </section>

          <section className={styles.mapCard} aria-label="Store location map">
            <div className={styles.mapDetails}>
              <span className={styles.sectionEyebrow}>Find Our Store</span>
              <h2 className={styles.mapHeading}>New Liyanage Hardware</h2>
              <p className={styles.mapCopy}>
                Stop by our showroom for power tools, construction supplies, paints, plumbing,
                and expert advice from our staff.
              </p>

              <ul className={styles.detailList}>
                <li>
                  <FaMapMarkerAlt />
                  <span>Galwana Junction, Angoda, Sri Lanka</span>
                </li>
                <li>
                  <FaClock />
                  <span>Monday – Friday: 8:00 AM – 5:00 PM</span>
                </li>
                <li>
                  <FaPhoneAlt />
                  <span>072 211 324 / 075 423 2212</span>
                </li>
              </ul>

              <div className={styles.ctaRow}>
                <a href="tel:0754232212" className={styles.primaryBtn}>
                  <FaPhoneAlt /> Call Now
                </a>
                <a
                  href="https://wa.me/94754232212"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.secondaryBtn}
                >
                  <FaWhatsapp /> WhatsApp
                </a>
              </div>
            </div>

            <div className={styles.mapFrameWrap}>
              <iframe
                className={styles.mapIframe}
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d131803.4918072042!2d79.74031033425226!3d6.935884427392453!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae25770dd3147db%3A0xfa648fb21f073810!2sNew%20Liyanage%20Hardware!5e1!3m2!1sen!2slk!4v1751210645818!5m2!1sen!2slk"
                allowFullScreen
                loading="lazy"
                title="New Liyanage Hardware Location"
              />
            </div>
          </section>
        </main>
      </div>
    </>
  );
}