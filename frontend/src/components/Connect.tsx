import { Mail } from "lucide-react";
import { useState } from "react";
export const links = {
  LinkedIn: "https://www.linkedin.com/company/siliconvalley-corporation",
  Instagram: "https://www.instagram.com/siliconvalley_corporation/",
  Website: "/",
  Email: "siliconvalleylimited@gmail.com",
};
export function Connect() {
  const [note, set] = useState("");
  return (
    <div className="connect">
      <strong>Contact us</strong>
      <div>
        {Object.entries(links).map(([name, url], i) => {
          const icon = [
            <svg viewBox="0 0 24 24" fill="#0a66c2">
              <rect width="24" height="24" rx="4" />
              <circle cx="5.6" cy="5.7" r="1.9" fill="white" />
              <path
                fill="white"
                d="M4 9h3.3v11H4zm5.4 0h3.2v1.5C14 8 20 7.5 20 13.4V20h-3.3v-5.9c0-3.2-4-3.1-4 0V20H9.4Z"
              />
            </svg>,
            <svg viewBox="0 0 24 24" fill="none" stroke="white" className="ig">
              <rect x="4" y="4" width="16" height="16" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17" cy="7.5" r=".55" />
            </svg>,
            <img alt="" src="/logo.png" />,
            <Mail />,
          ][i];
          return url ? (
            <a
              key={name}
              aria-label={name}
              title={name}
              href={i === 3 ? "mailto:" + url : url}
              target={i === 3 ? "_self" : "_blank"}
              rel="noopener noreferrer"
            >
              {icon}
            </a>
          ) : (
            <button
              key={name}
              aria-label={name}
              title={name}
              onClick={() =>
                set(name + " is not listed yet. Please contact us on LinkedIn.")
              }
            >
              {icon}
            </button>
          );
        })}
      </div>
      {note && <small role="status">{note}</small>}
    </div>
  );
}
