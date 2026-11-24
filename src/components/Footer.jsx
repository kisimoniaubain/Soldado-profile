const socialLinks = [
  {
    name: "Facebook",
    url: "https://www.facebook.com/Soldado.KA",
    icon: "https://api.iconify.design/entypo-social/facebook.svg?color=%2300f5ff",
  },
  {
    name: "YouTube",
    url: "https://www.youtube.com/channel/UCRcYCjqKtF4y_7q-C1EuWVA",
    icon: "https://api.iconify.design/entypo-social/youtube.svg?color=%2300f5ff",
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/soldado0012/?hl=en",
    icon: "https://api.iconify.design/entypo-social/instagram.svg?color=%2300f5ff",
  },
  {
    name: "Twitter / X",
    url: "https://x.com/soldado7q",
    icon: "https://api.iconify.design/entypo-social/twitter.svg?color=%2300f5ff",
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/kisimoni-aubain-569053320/",
    icon: "https://api.iconify.design/entypo-social/linkedin.svg?color=%2300f5ff",
  },
  {
    name: "GitHub",
    url: "https://github.com/kisimoniaubain",
    icon: "https://api.iconify.design/entypo-social/github.svg?color=%2300f5ff",
  },
  {
    name: "TikTok",
    url: "https://www.tiktok.com/@soldado_439",
    icon: "https://api.iconify.design/simple-icons/tiktok.svg?color=%2300f5ff",
  },
];

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-main">
          <div className="footer-brand-block">
            <a className="footer-brand" href="#home">
              <span className="footer-status-dot" aria-hidden="true" />
              <span className="footer-brand-copy">
                <strong>KISIMONI AUBAIN</strong>
                <span>CREATIVE ENGINEERING &amp; DIGITAL DESIGN</span>
              </span>
            </a>
            <p className="footer-description">
              Building thoughtful digital experiences through code and visual
              design.
            </p>
          </div>

          <nav className="socials" aria-label="Social profiles">
            {socialLinks.map(({ name, url, icon }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} profile`}
                title={name}
              >
                <img src={icon} alt="" aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} KISIMONI AUBAIN. All rights reserved.</p>
          <a href="mailto:kisimoniaubain@gmail.com">
            kisimoniaubain@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;