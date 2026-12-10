import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaFaucet, FaPaintRoller, FaHammer, FaPlug, FaHardHat } from "react-icons/fa";
import { GiDrill } from "react-icons/gi";
import API from "../api";
import "./CompleteYourToolkit.css";

// Each tile matches the first category whose name contains one of its keywords
const ITEMS = [
  { label: "Power Tools", icon: GiDrill, keywords: ["power tool", "power", "drill"] },
  { label: "Hand Tools", icon: FaHammer, keywords: ["hand tool", "hand", "tool"] },
  { label: "Plumbing", icon: FaFaucet, keywords: ["plumb", "pipe", "bathroom"] },
  { label: "Electrical", icon: FaPlug, keywords: ["electric", "lighting", "wire"] },
  { label: "Paints", icon: FaPaintRoller, keywords: ["paint", "coating"] },
  { label: "Safety Gear", icon: FaHardHat, keywords: ["safety", "protect"] },
];

const CompleteYourToolkit = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;
    API.get("/categories")
      .catch(() => API.get("/categories/primary"))
      .then((res) => {
        const data = res?.data?.data || res?.data?.categories || res?.data;
        if (active && Array.isArray(data)) setCategories(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const findCategory = (keywords) => {
    for (const kw of keywords) {
      const match = categories.find((c) => (c.name || "").toLowerCase().includes(kw));
      if (match) return match;
    }
    return null;
  };

  const handleClick = (item) => {
    const cat = findCategory(item.keywords);
    if (cat) {
      navigate(`/category/${cat.slug || cat.category_id}/products`, {
        state: { cat_id: cat.category_id, name: cat.name },
      });
    } else {
      navigate("/products");
    }
  };

  return (
    <section className="toolkit">
      <div className="toolkit__inner">
        <div className="toolkit__text">
          <h2 className="toolkit__title">Complete Your Toolkit</h2>
          <p className="toolkit__subtitle">
            Explore power tools, hand tools, plumbing, electrical supplies and more.
          </p>
        </div>

        <div className="toolkit__divider" aria-hidden="true" />

        <div className="toolkit__items">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                className="toolkit__item"
                onClick={() => handleClick(item)}
              >
                <Icon className="toolkit__icon" aria-hidden="true" />
                <span className="toolkit__label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CompleteYourToolkit;
