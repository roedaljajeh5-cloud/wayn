import React from "react";
import {MapPin,Phone,Clock,ArrowUpLeft,ArrowUpRight} from "lucide-react";
import {categories} from "../data";

export default function ShopCard({shop,onSelect,t,distance}) {
  const cat = categories.find(c => c.id === shop.category);

  return (
    <article className="shop-card">
      <div className="shop-card-top">
        <div className="shop-avatar">{(shop.name || "Q").slice(0,1)}</div>
        <span className="category-pill">
          {cat?.[t.lang === "ar" ? "name" : "en"] || t.category}
        </span>
      </div>

      <h3>{shop.name}</h3>
      <p className="shop-description">{shop.description || t.verified}</p>

      <div className="shop-meta">
        <MapPin size={16}/>
        <span>{shop.address}</span>
      </div>

      {distance != null && (
        <div className="shop-meta">
          <MapPin size={16}/>
          <span>
            {t.lang === "ar" ? "يبعد عنك " : "Distance: "}
            {distance < 1
              ? `${Math.round(distance * 1000)} ${t.lang === "ar" ? "متر" : "m"}`
              : `${distance.toFixed(1)} ${t.lang === "ar" ? "كم" : "km"}`}
          </span>
        </div>
      )}

      <div className="shop-meta">
        <Clock size={16}/>
        <span>{shop.hours || t.notAvailable}</span>
      </div>

      <div className="shop-card-actions">
        {shop.phone
          ? <a className="call-button" href={`tel:${shop.phone}`}><Phone size={16}/>{t.call}</a>
          : <span className="muted-small">{t.notAvailable}</span>
        }

        <button className="details-button" onClick={() => onSelect(shop)}>
          {t.details} {t.lang === "ar" ? <ArrowUpLeft size={16}/> : <ArrowUpRight size={16}/>}
        </button>
      </div>
    </article>
  );
}